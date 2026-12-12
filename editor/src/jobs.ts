/** Trabajos largos en segundo plano (editar carpetas, Blender): se lanzan y se consulta su estado. */
import { randomUUID } from "node:crypto";

export type Content = { type: "text"; text: string } | { type: "image"; data: string; mimeType: string };

export interface Job {
  id: string;
  title: string;
  started: number;
  finished?: number;
  status: "en_curso" | "terminado" | "error";
  log: string[];
  result?: Content[];
  error?: string;
}

const jobs = new Map<string, Job>();

export function startJob(title: string, work: (log: (line: string) => void) => Promise<Content[]>): Job {
  const job: Job = { id: randomUUID().slice(0, 8), title, started: Date.now(), status: "en_curso", log: [] };
  jobs.set(job.id, job);
  const log = (l: string) => {
    job.log.push(l);
    if (job.log.length > 200) job.log.splice(0, job.log.length - 200);
  };
  void work(log)
    .then(r => {
      job.result = r;
      job.status = "terminado";
    })
    .catch(e => {
      job.error = (e as Error).message;
      job.status = "error";
    })
    .finally(() => {
      job.finished = Date.now();
    });
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function listJobs(): Job[] {
  return [...jobs.values()].sort((a, b) => b.started - a.started);
}

/** Espera hasta `ms` a que termine (para devolver el resultado directamente si es rápido). */
export async function waitJob(job: Job, ms: number): Promise<Job> {
  const end = Date.now() + ms;
  while (job.status === "en_curso" && Date.now() < end) await new Promise(r => setTimeout(r, 250));
  return job;
}
