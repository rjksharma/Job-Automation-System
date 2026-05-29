import { query } from '../config/database.js';
import { mapTrackedJobRow, stringifyJsonField } from './serializers.js';

const applicationTrackingStatuses = new Set([
  'Applied',
  'Viewed',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
]);

const trackedJobSelect = `
  SELECT
    utj.id AS tracked_id,
    utj.user_id AS tracked_user_id,
    utj.job_id AS tracked_job_id,
    utj.tracking_status,
    utj.is_saved AS tracked_is_saved,
    utj.is_queued AS tracked_is_queued,
    utj.match_score AS tracked_match_score,
    utj.matched_skills AS tracked_matched_skills,
    utj.matched_reasons AS tracked_matched_reasons,
    utj.search_filters AS tracked_search_filters,
    utj.first_seen_at AS tracked_first_seen_at,
    utj.last_seen_at AS tracked_last_seen_at,
    utj.last_action_at AS tracked_last_action_at,
    utj.created_at AS tracked_created_at,
    utj.updated_at AS tracked_updated_at,
    a.id AS application_id,
    a.status AS application_status,
    j.*
  FROM user_job_matches utj
  INNER JOIN jobs j ON j.id = utj.job_id
  LEFT JOIN applications a ON a.user_id = utj.user_id AND a.job_id = utj.job_id
`;

const deriveTrackingStatus = ({ existingStatus, explicitStatus, isSaved, isQueued }) => {
  if (explicitStatus) {
    return explicitStatus;
  }

  if (existingStatus && applicationTrackingStatuses.has(existingStatus)) {
    return existingStatus;
  }

  if (isQueued) {
    return 'Queued';
  }

  if (isSaved) {
    return 'Saved';
  }

  return 'Discovered';
};

const loadTrackedRow = async (userId, jobId) => {
  const rows = await query(
    `
      SELECT *
      FROM user_job_matches
      WHERE user_id = ? AND job_id = ?
      LIMIT 1
    `,
    [userId, jobId]
  );

  return rows[0] || null;
};

export const findTrackedJobByUserAndJob = async (userId, jobId) => {
  const rows = await query(
    `
      ${trackedJobSelect}
      WHERE utj.user_id = ? AND utj.job_id = ?
      LIMIT 1
    `,
    [userId, jobId]
  );

  return mapTrackedJobRow(rows[0]);
};

export const listTrackedJobsByUser = async (
  userId,
  { trackingStatus, onlyQueued = false, onlySaved = false, limit = 100 } = {}
) => {
  const clauses = ['utj.user_id = ?', 'j.is_active = 1'];
  const params = [userId];

  if (trackingStatus) {
    clauses.push('utj.tracking_status = ?');
    params.push(trackingStatus);
  }

  if (onlyQueued) {
    clauses.push('utj.is_queued = 1');
  }

  if (onlySaved) {
    clauses.push('utj.is_saved = 1');
  }

  const rows = await query(
    `
      ${trackedJobSelect}
      WHERE ${clauses.join(' AND ')}
      ORDER BY COALESCE(utj.last_action_at, utj.last_seen_at) DESC, utj.updated_at DESC
      LIMIT ?
    `,
    [...params, Number(limit)]
  );

  return rows.map(mapTrackedJobRow);
};

export const listTrackedJobsByJobIds = async (userId, jobIds = []) => {
  if (!Array.isArray(jobIds) || jobIds.length === 0) {
    return [];
  }

  const placeholders = jobIds.map(() => '?').join(', ');
  const rows = await query(
    `
      ${trackedJobSelect}
      WHERE utj.user_id = ? AND utj.job_id IN (${placeholders}) AND j.is_active = 1
      ORDER BY j.posted_date DESC, j.created_at DESC
    `,
    [userId, ...jobIds]
  );

  return rows.map(mapTrackedJobRow);
};

export const listQueuedJobIdsByUser = async (userId) => {
  const rows = await query(
    `
      SELECT job_id
      FROM user_job_matches
      WHERE user_id = ? AND is_queued = 1
      ORDER BY COALESCE(last_action_at, last_seen_at) DESC
    `,
    [userId]
  );

  return rows.map((row) => row.job_id);
};

export const listSavedTrackedJobIdsByUser = async (userId) => {
  const rows = await query(
    `
      SELECT job_id
      FROM user_job_matches
      WHERE user_id = ? AND is_saved = 1
      ORDER BY COALESCE(last_action_at, last_seen_at) DESC
    `,
    [userId]
  );

  return rows.map((row) => row.job_id);
};

export const getJobTrackingSummary = async (userId) => {
  const applicationStatuses = [...applicationTrackingStatuses];
  const placeholders = applicationStatuses.map(() => '?').join(', ');
  const rows = await query(
    `
      SELECT
        COUNT(*) AS tracked_total,
        SUM(CASE WHEN is_saved = 1 THEN 1 ELSE 0 END) AS saved_total,
        SUM(CASE WHEN is_queued = 1 THEN 1 ELSE 0 END) AS queued_total,
        SUM(CASE WHEN tracking_status IN (${placeholders}) THEN 1 ELSE 0 END) AS applied_total
      FROM user_job_matches
      WHERE user_id = ?
    `,
    [...applicationStatuses, userId]
  );

  const summary = rows[0] || {};

  return {
    trackedTotal: Number(summary.tracked_total || 0),
    savedTotal: Number(summary.saved_total || 0),
    queuedTotal: Number(summary.queued_total || 0),
    appliedTotal: Number(summary.applied_total || 0),
  };
};

export const upsertTrackedJob = async (userId, jobId, updates = {}) => {
  const existing = await loadTrackedRow(userId, jobId);
  const now = new Date();

  const nextIsSaved =
    updates.isSaved !== undefined ? Number(Boolean(updates.isSaved)) : Number(existing?.is_saved || 0);
  const nextIsQueued =
    updates.isQueued !== undefined ? Number(Boolean(updates.isQueued)) : Number(existing?.is_queued || 0);
  const nextStatus = deriveTrackingStatus({
    existingStatus: existing?.tracking_status,
    explicitStatus: updates.trackingStatus,
    isSaved: Boolean(nextIsSaved),
    isQueued: Boolean(nextIsQueued),
  });

  const nextMatchScore =
    updates.matchScore !== undefined ? Number(updates.matchScore) : existing?.match_score ?? null;
  const nextMatchedSkills =
    updates.matchedSkills !== undefined
      ? stringifyJsonField(updates.matchedSkills, [])
      : existing?.matched_skills ?? stringifyJsonField([], []);
  const nextMatchedReasons =
    updates.matchedReasons !== undefined
      ? stringifyJsonField(updates.matchedReasons, [])
      : existing?.matched_reasons ?? stringifyJsonField([], []);
  const nextSearchFilters =
    updates.searchFilters !== undefined
      ? stringifyJsonField(updates.searchFilters, null)
      : existing?.search_filters ?? stringifyJsonField(null, null);
  const nextLastSeenAt = updates.touchSeen ? now : existing?.last_seen_at ?? now;
  const nextLastActionAt = updates.touchAction ? now : existing?.last_action_at ?? null;

  if (existing) {
    await query(
      `
        UPDATE user_job_matches
        SET
          tracking_status = ?,
          is_saved = ?,
          is_queued = ?,
          match_score = ?,
          matched_skills = ?,
          matched_reasons = ?,
          search_filters = ?,
          last_seen_at = ?,
          last_action_at = ?
        WHERE id = ?
      `,
      [
        nextStatus,
        nextIsSaved,
        nextIsQueued,
        nextMatchScore,
        nextMatchedSkills,
        nextMatchedReasons,
        nextSearchFilters,
        nextLastSeenAt,
        nextLastActionAt,
        existing.id,
      ]
    );
  } else {
    await query(
      `
        INSERT INTO user_job_matches (
          user_id,
          job_id,
          tracking_status,
          is_saved,
          is_queued,
          match_score,
          matched_skills,
          matched_reasons,
          search_filters,
          first_seen_at,
          last_seen_at,
          last_action_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        jobId,
        nextStatus,
        nextIsSaved,
        nextIsQueued,
        nextMatchScore,
        nextMatchedSkills,
        nextMatchedReasons,
        nextSearchFilters,
        now,
        nextLastSeenAt,
        nextLastActionAt,
      ]
    );
  }

  return findTrackedJobByUserAndJob(userId, jobId);
};

export const syncTrackedJobsForUser = async (userId, jobs = [], { searchFilters = null } = {}) => {
  const trackedJobs = [];

  for (const job of jobs) {
    trackedJobs.push(
      await upsertTrackedJob(userId, job.jobId, {
        matchScore: job.matchScore,
        matchedSkills: job.matchedSkills,
        matchedReasons: job.matchedReasons,
        searchFilters,
        touchSeen: true,
      })
    );
  }

  return trackedJobs;
};
