// Temporary release gate only. Do not remove job definitions, art, engine
// support, profile keys, backup data, training records, or existing checkpoints.
// Removing a key here restores its ordinary selection at the next release.
export const SUSPENDED_JOBS=Object.freeze(['lancer']);
export const isSuspendedJob=job=>SUSPENDED_JOBS.includes(job);
export const publicJobs=jobs=>jobs.filter(job=>!isSuspendedJob(job));
