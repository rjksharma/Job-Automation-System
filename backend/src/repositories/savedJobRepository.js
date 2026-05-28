import { query } from '../config/database.js';
import { mapJobRow } from './serializers.js';

export const listSavedJobsByUser = async (userId) => {
  const rows = await query(
    `
      SELECT j.*
      FROM saved_jobs sj
      INNER JOIN jobs j ON j.id = sj.job_id
      WHERE sj.user_id = ?
      ORDER BY sj.created_at DESC
    `,
    [userId]
  );

  return rows.map(mapJobRow);
};

export const listSavedJobIdsByUser = async (userId) => {
  const rows = await query(
    `
      SELECT job_id
      FROM saved_jobs
      WHERE user_id = ?
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return rows.map((row) => row.job_id);
};

export const findSavedJobByUserAndJob = async (userId, jobId) => {
  const rows = await query(
    `
      SELECT *
      FROM saved_jobs
      WHERE user_id = ? AND job_id = ?
      LIMIT 1
    `,
    [userId, jobId]
  );

  return rows[0] || null;
};

export const createSavedJob = async (userId, jobId) => {
  const result = await query(
    `
      INSERT INTO saved_jobs (user_id, job_id)
      VALUES (?, ?)
    `,
    [userId, jobId]
  );

  return result.insertId;
};

export const deleteSavedJob = async (userId, jobId) => {
  const result = await query(
    `
      DELETE FROM saved_jobs
      WHERE user_id = ? AND job_id = ?
    `,
    [userId, jobId]
  );

  return result.affectedRows > 0;
};
