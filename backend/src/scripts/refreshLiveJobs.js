import dotenv from 'dotenv';
import { closeDatabase, initializeDatabase, query } from '../config/database.js';
import { deleteAllJobs } from '../repositories/jobRepository.js';
import liveJobSyncService from '../services/liveJobSyncService.js';

dotenv.config();

const shouldClearOnly = process.argv.includes('--clear-only');

const getCounts = async () => {
  const [jobs] = await query('SELECT COUNT(*) AS total FROM jobs');
  const [applications] = await query('SELECT COUNT(*) AS total FROM applications');
  const [savedJobs] = await query('SELECT COUNT(*) AS total FROM saved_jobs');

  return {
    jobs: Number(jobs?.total || 0),
    applications: Number(applications?.total || 0),
    savedJobs: Number(savedJobs?.total || 0),
  };
};

try {
  await initializeDatabase();

  const before = await getCounts();
  const deletedJobs = await deleteAllJobs();

  let syncResult = null;
  if (!shouldClearOnly) {
    syncResult = await liveJobSyncService.syncLiveJobs({ force: true });
  }

  const after = await getCounts();

  console.log(
    JSON.stringify(
      {
        mode: shouldClearOnly ? 'clear-only' : 'clear-and-refresh',
        before,
        deletedJobs,
        after,
        syncResult,
      },
      null,
      2
    )
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
