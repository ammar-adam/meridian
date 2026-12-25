/** Browser mirror of the batch job. Kept apart from batch-jobs.js, which pulls in the database driver. */
const LOCAL_KEY = 'meridian_batch_job'

export function saveLocalBatchJob(job) {
  if (typeof window === 'undefined') return
  localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...job, updatedAt: new Date().toISOString() }))
}

export function loadLocalBatchJob() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearLocalBatchJob() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(LOCAL_KEY)
}
