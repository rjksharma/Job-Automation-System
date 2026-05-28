import { query } from '../config/database.js';
import { mapApplicationRow, parseJsonField, stringifyJsonField } from './serializers.js';

export const listApplications = async ({ userId, status, page = 1, limit = 10 }) => {
  const clauses = ['user_id = ?'];
  const params = [userId];

  if (status) {
    clauses.push('status = ?');
    params.push(status);
  }

  const safeLimit = Number(limit);
  const safePage = Number(page);
  const offset = (safePage - 1) * safeLimit;

  const rows = await query(
    `
      SELECT *
      FROM applications
      WHERE ${clauses.join(' AND ')}
      ORDER BY applied_date DESC
      LIMIT ? OFFSET ?
    `,
    [...params, safeLimit, offset]
  );

  return rows.map((row) => mapApplicationRow(row));
};

export const countApplications = async ({ userId, status }) => {
  const clauses = ['user_id = ?'];
  const params = [userId];

  if (status) {
    clauses.push('status = ?');
    params.push(status);
  }

  const rows = await query(
    `SELECT COUNT(*) AS total FROM applications WHERE ${clauses.join(' AND ')}`,
    params
  );

  return rows[0]?.total || 0;
};

export const findApplicationById = async (applicationId) => {
  const rows = await query('SELECT * FROM applications WHERE id = ? LIMIT 1', [applicationId]);
  return mapApplicationRow(rows[0]);
};

export const findApplicationByUserAndJob = async (userId, jobId) => {
  const rows = await query(
    'SELECT * FROM applications WHERE user_id = ? AND job_id = ? LIMIT 1',
    [userId, jobId]
  );

  return mapApplicationRow(rows[0]);
};

export const createApplication = async ({
  userId,
  jobId,
  jobTitle,
  company,
  coverLetter = '',
  applicationMethod = 'Manual',
  status = 'Pending',
  emailSent = false,
  emailDetails = null,
  resumeUsed = null,
  notes = null,
}) => {
  const result = await query(
    `
      INSERT INTO applications (
        user_id,
        job_id,
        job_title,
        company,
        status,
        cover_letter,
        application_method,
        email_sent,
        email_details,
        resume_used,
        notes,
        last_status_update,
        follow_ups
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      userId,
      jobId,
      jobTitle || null,
      company || null,
      status,
      coverLetter || null,
      applicationMethod,
      Number(emailSent),
      stringifyJsonField(emailDetails, null),
      resumeUsed || null,
      notes || null,
      status === 'Pending' ? null : new Date(),
      stringifyJsonField([], []),
    ]
  );

  return findApplicationById(result.insertId);
};

export const updateApplicationStatus = async (applicationId, status) => {
  await query(
    `
      UPDATE applications
      SET status = ?, last_status_update = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [status, applicationId]
  );

  return findApplicationById(applicationId);
};

export const toggleApplicationBookmark = async (applicationId) => {
  const rows = await query('SELECT is_bookmarked FROM applications WHERE id = ? LIMIT 1', [applicationId]);
  if (!rows[0]) {
    return null;
  }

  const nextValue = rows[0].is_bookmarked ? 0 : 1;
  await query('UPDATE applications SET is_bookmarked = ? WHERE id = ?', [nextValue, applicationId]);
  return findApplicationById(applicationId);
};

export const countApplicationsByStatus = async (userId, status) => {
  const rows = await query(
    'SELECT COUNT(*) AS total FROM applications WHERE user_id = ? AND status = ?',
    [userId, status]
  );

  return rows[0]?.total || 0;
};

export const appendApplicationFollowUp = async (applicationId, followUp) => {
  const rows = await query('SELECT follow_ups FROM applications WHERE id = ? LIMIT 1', [applicationId]);
  if (!rows[0]) {
    return null;
  }

  const currentFollowUps = parseJsonField(rows[0].follow_ups, []);
  const nextFollowUps = [...currentFollowUps, followUp];

  await query('UPDATE applications SET follow_ups = ? WHERE id = ?', [
    stringifyJsonField(nextFollowUps, []),
    applicationId,
  ]);

  return findApplicationById(applicationId);
};
