/**
 * Almacén de vídeos y estadísticas por usuario.
 * - MemoryStore: en memoria (uso local / pruebas; se borra al reiniciar).
 * - D1Store: base de datos D1 de Cloudflare (producción).
 * Cada consulta filtra por user_id: un usuario nunca ve los datos de otro.
 */

export const PLATFORMS_ALL = ["tiktok", "reels", "shorts", "youtube", "facebook", "otra"] as const;
export type AnyPlatform = (typeof PLATFORMS_ALL)[number];

export interface VideoInput {
  platform: AnyPlatform;
  title: string;
  url?: string;
  niche?: string;
  hook_text?: string;
  hook_type?: string;
  duration_s?: number;
  published_at?: string;
  experiment?: string;
  variant?: string;
  repost_of?: string;
  council_score?: number;
  notes?: string;
}

export interface StatsInput {
  measured_at?: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  follows?: number;
  clicks?: number;
  avg_watch_s?: number;
  completion_pct?: number;
  retention_3s_pct?: number;
}

export interface Video extends VideoInput {
  id: string;
  hour?: number;
  weekday?: number;
  created_at: string;
}

export interface StatsSnapshot extends StatsInput {
  measured_at: string;
}

export interface VideoWithStats extends Video {
  latest?: StatsSnapshot;
  snapshots: number;
}

export interface ListFilter {
  platform?: string;
  niche?: string;
  experiment?: string;
  limit?: number;
  offset?: number;
}

export interface Store {
  addVideo(userId: string, video: VideoInput): Promise<Video>;
  addStats(userId: string, videoId: string, stats: StatsInput): Promise<StatsSnapshot | null>;
  getVideo(userId: string, videoId: string): Promise<VideoWithStats | null>;
  listVideos(userId: string, filter: ListFilter): Promise<{ total: number; videos: VideoWithStats[] }>;
  deleteVideo(userId: string, videoId: string): Promise<boolean>;
  deleteAll(userId: string): Promise<number>;
}

export const STAT_KEYS = [
  "views", "likes", "comments", "shares", "saves", "follows", "clicks", "avg_watch_s", "completion_pct", "retention_3s_pct"
] as const;

/** Hora y día de la semana de publicación, leídos de la hora local escrita en la fecha (no se convierte a UTC). */
export function localHourWeekday(publishedAt?: string): { hour?: number; weekday?: number } {
  if (!publishedAt) return {};
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/u.exec(publishedAt);
  if (!m) return {};
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const weekday = (date.getUTCDay() + 6) % 7; // 0 = lunes
  return { weekday, ...(m[4] !== undefined ? { hour: Number(m[4]) } : {}) };
}

const newId = () => `v_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
const now = () => new Date().toISOString();

// ---------------------------------------------------------------- en memoria

export class MemoryStore implements Store {
  private videos = new Map<string, { userId: string; video: Video; stats: StatsSnapshot[] }>();

  async addVideo(userId: string, input: VideoInput): Promise<Video> {
    const video: Video = { ...input, ...localHourWeekday(input.published_at), id: newId(), created_at: now() };
    this.videos.set(video.id, { userId, video, stats: [] });
    return video;
  }

  async addStats(userId: string, videoId: string, stats: StatsInput): Promise<StatsSnapshot | null> {
    const row = this.videos.get(videoId);
    if (!row || row.userId !== userId) return null;
    const snap: StatsSnapshot = { ...stats, measured_at: stats.measured_at ?? now() };
    row.stats.push(snap);
    row.stats.sort((a, b) => a.measured_at.localeCompare(b.measured_at));
    return snap;
  }

  private withStats(row: { video: Video; stats: StatsSnapshot[] }): VideoWithStats {
    return { ...row.video, latest: row.stats.at(-1), snapshots: row.stats.length };
  }

  async getVideo(userId: string, videoId: string) {
    const row = this.videos.get(videoId);
    return row && row.userId === userId ? this.withStats(row) : null;
  }

  async listVideos(userId: string, f: ListFilter) {
    const all = [...this.videos.values()]
      .filter(r => r.userId === userId)
      .filter(r => (!f.platform || r.video.platform === f.platform) && (!f.niche || r.video.niche === f.niche) && (!f.experiment || r.video.experiment === f.experiment))
      .sort((a, b) => (b.video.published_at ?? b.video.created_at).localeCompare(a.video.published_at ?? a.video.created_at));
    const offset = f.offset ?? 0;
    const limit = f.limit ?? 1000;
    return { total: all.length, videos: all.slice(offset, offset + limit).map(r => this.withStats(r)) };
  }

  async deleteVideo(userId: string, videoId: string) {
    const row = this.videos.get(videoId);
    if (!row || row.userId !== userId) return false;
    this.videos.delete(videoId);
    return true;
  }

  async deleteAll(userId: string) {
    let n = 0;
    for (const [id, row] of this.videos) if (row.userId === userId) { this.videos.delete(id); n++; }
    return n;
  }
}

// ---------------------------------------------------------------- D1

/** Lo mínimo de la API de D1 que usa el almacén (evita depender de los tipos de Workers). */
export interface D1Like {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
      first<T = Record<string, unknown>>(): Promise<T | null>;
      run(): Promise<{ meta: { changes?: number } }>;
    };
  };
  batch(statements: unknown[]): Promise<unknown[]>;
  exec(sql: string): Promise<unknown>;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, platform TEXT NOT NULL, title TEXT NOT NULL, url TEXT, niche TEXT,
    hook_text TEXT, hook_type TEXT, duration_s REAL, published_at TEXT, hour INTEGER, weekday INTEGER,
    experiment TEXT, variant TEXT, repost_of TEXT, council_score REAL, notes TEXT, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_videos_user ON videos(user_id)`,
  `CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT, video_id TEXT NOT NULL, user_id TEXT NOT NULL, measured_at TEXT NOT NULL,
    views REAL, likes REAL, comments REAL, shares REAL, saves REAL, follows REAL, clicks REAL,
    avg_watch_s REAL, completion_pct REAL, retention_3s_pct REAL)`,
  `CREATE INDEX IF NOT EXISTS idx_stats_video ON stats(video_id, measured_at)`
];

const VIDEO_COLS = [
  "platform", "title", "url", "niche", "hook_text", "hook_type", "duration_s", "published_at",
  "experiment", "variant", "repost_of", "council_score", "notes"
] as const;

function cleanRow<T extends object>(row: Record<string, unknown>): T {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== undefined)) as T;
}

export class D1Store implements Store {
  private static ready = new WeakSet<object>();
  constructor(private db: D1Like) {}

  private async init() {
    if (D1Store.ready.has(this.db)) return;
    for (const sql of SCHEMA) await this.db.prepare(sql).bind().run();
    D1Store.ready.add(this.db);
  }

  async addVideo(userId: string, input: VideoInput): Promise<Video> {
    await this.init();
    const video: Video = { ...input, ...localHourWeekday(input.published_at), id: newId(), created_at: now() };
    const cols = ["id", "user_id", ...VIDEO_COLS, "hour", "weekday", "created_at"];
    const values = [video.id, userId, ...VIDEO_COLS.map(c => video[c] ?? null), video.hour ?? null, video.weekday ?? null, video.created_at];
    await this.db.prepare(`INSERT INTO videos (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).bind(...values).run();
    return video;
  }

  async addStats(userId: string, videoId: string, stats: StatsInput): Promise<StatsSnapshot | null> {
    await this.init();
    const owner = await this.db.prepare("SELECT id FROM videos WHERE id = ? AND user_id = ?").bind(videoId, userId).first();
    if (!owner) return null;
    const snap: StatsSnapshot = { ...stats, measured_at: stats.measured_at ?? now() };
    const cols = ["video_id", "user_id", "measured_at", ...STAT_KEYS];
    const values = [videoId, userId, snap.measured_at, ...STAT_KEYS.map(k => snap[k] ?? null)];
    await this.db.prepare(`INSERT INTO stats (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).bind(...values).run();
    return snap;
  }

  private async attachStats(userId: string, rows: Record<string, unknown>[]): Promise<VideoWithStats[]> {
    if (rows.length === 0) return [];
    const ids = rows.map(r => String(r.id));
    const placeholders = ids.map(() => "?").join(",");
    const { results } = await this.db
      .prepare(`SELECT * FROM stats WHERE user_id = ? AND video_id IN (${placeholders}) ORDER BY measured_at`)
      .bind(userId, ...ids)
      .all<Record<string, unknown>>();
    const byVideo = new Map<string, StatsSnapshot[]>();
    for (const s of results) {
      const { id: _id, video_id, user_id: _u, ...rest } = s;
      const list = byVideo.get(String(video_id)) ?? [];
      list.push(cleanRow<StatsSnapshot>(rest));
      byVideo.set(String(video_id), list);
    }
    return rows.map(r => {
      const { user_id: _u, ...rest } = r;
      const snaps = byVideo.get(String(r.id)) ?? [];
      return { ...cleanRow<Video>(rest), latest: snaps.at(-1), snapshots: snaps.length };
    });
  }

  async getVideo(userId: string, videoId: string) {
    await this.init();
    const row = await this.db.prepare("SELECT * FROM videos WHERE id = ? AND user_id = ?").bind(videoId, userId).first<Record<string, unknown>>();
    return row ? (await this.attachStats(userId, [row]))[0] : null;
  }

  async listVideos(userId: string, f: ListFilter) {
    await this.init();
    const where = ["user_id = ?"];
    const args: unknown[] = [userId];
    if (f.platform) { where.push("platform = ?"); args.push(f.platform); }
    if (f.niche) { where.push("niche = ?"); args.push(f.niche); }
    if (f.experiment) { where.push("experiment = ?"); args.push(f.experiment); }
    const w = where.join(" AND ");
    const total = await this.db.prepare(`SELECT COUNT(*) AS n FROM videos WHERE ${w}`).bind(...args).first<{ n: number }>();
    const { results } = await this.db
      .prepare(`SELECT * FROM videos WHERE ${w} ORDER BY COALESCE(published_at, created_at) DESC LIMIT ? OFFSET ?`)
      .bind(...args, f.limit ?? 1000, f.offset ?? 0)
      .all<Record<string, unknown>>();
    return { total: Number(total?.n ?? 0), videos: await this.attachStats(userId, results) };
  }

  async deleteVideo(userId: string, videoId: string) {
    await this.init();
    const res = await this.db.prepare("DELETE FROM videos WHERE id = ? AND user_id = ?").bind(videoId, userId).run();
    if (!res.meta.changes) return false;
    await this.db.prepare("DELETE FROM stats WHERE video_id = ? AND user_id = ?").bind(videoId, userId).run();
    return true;
  }

  async deleteAll(userId: string) {
    await this.init();
    const res = await this.db.prepare("DELETE FROM videos WHERE user_id = ?").bind(userId).run();
    await this.db.prepare("DELETE FROM stats WHERE user_id = ?").bind(userId).run();
    return res.meta.changes ?? 0;
  }
}
