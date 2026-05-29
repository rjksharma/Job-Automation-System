import { query } from '../config/database.js';
import { mapJobRow } from './serializers.js';
import { stringifyJsonField } from './serializers.js';

const toFilterList = (value) => {
  if (value === undefined || value === null || value === '') {
    return [];
  }

  const entries = Array.isArray(value) ? value : [value];

  return entries
    .flatMap((entry) =>
      String(entry)
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    )
    .filter((entry, index, array) => array.indexOf(entry) === index);
};

const buildLikeGroup = (columns, phrase) => {
  const terms = String(phrase)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (terms.length === 0) {
    return null;
  }

  return {
    clause: `(${terms
      .map(() => `(${columns.map((column) => `${column} LIKE ?`).join(' OR ')})`)
      .join(' AND ')})`,
    params: terms.flatMap((term) => columns.map(() => `%${term}%`)),
  };
};

const appendLikeFilter = (clauses, params, value, columns) => {
  const groups = toFilterList(value)
    .map((entry) => buildLikeGroup(columns, entry))
    .filter(Boolean);

  if (groups.length === 0) {
    return;
  }

  clauses.push(`(${groups.map((group) => group.clause).join(' OR ')})`);
  params.push(...groups.flatMap((group) => group.params));
};

const normalizeEnumValue = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '');

const hasNumericValue = (value) =>
  value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value));

const findExternalJob = async ({ source, externalJobId, sourceUrl }) => {
  if (externalJobId) {
    const rows = await query(
      'SELECT * FROM jobs WHERE source = ? AND external_job_id = ? LIMIT 1',
      [source, externalJobId]
    );
    return rows[0] || null;
  }

  if (sourceUrl) {
    const rows = await query(
      'SELECT * FROM jobs WHERE source = ? AND source_url = ? LIMIT 1',
      [source, sourceUrl]
    );
    return rows[0] || null;
  }

  return null;
};

export const searchJobs = async (filters = {}) => {
  const { title, company, location, jobType, minSalary, maxSalary, skills } = filters;
  const clauses = ['is_active = 1', '(expiry_date IS NULL OR expiry_date >= NOW())'];
  const params = [];

  appendLikeFilter(clauses, params, title, ['title', 'description', 'skills']);
  appendLikeFilter(clauses, params, company, ['company']);
  appendLikeFilter(clauses, params, location, ['location_city', 'location_state', 'location_country', 'work_mode']);
  appendLikeFilter(clauses, params, skills, ['skills', 'description', 'title']);

  const normalizedJobTypes = toFilterList(jobType).map(normalizeEnumValue).filter(Boolean);
  if (normalizedJobTypes.length > 0) {
    const normalizedJobTypeColumn =
      "REPLACE(REPLACE(REPLACE(REPLACE(LOWER(COALESCE(job_type, '')), '-', ''), ' ', ''), '/', ''), '_', '')";
    clauses.push(
      `(job_type IS NULL OR ${normalizedJobTypes.map(() => `${normalizedJobTypeColumn} = ?`).join(' OR ')})`
    );
    params.push(...normalizedJobTypes);
  }

  if (hasNumericValue(minSalary) && hasNumericValue(maxSalary)) {
    clauses.push(
      '((salary_min IS NULL AND salary_max IS NULL) OR (COALESCE(salary_min, salary_max) <= ? AND COALESCE(salary_max, salary_min) >= ?))'
    );
    params.push(Number(maxSalary), Number(minSalary));
  } else if (hasNumericValue(minSalary)) {
    clauses.push('((salary_min IS NULL AND salary_max IS NULL) OR COALESCE(salary_max, salary_min) >= ?)');
    params.push(Number(minSalary));
  } else if (hasNumericValue(maxSalary)) {
    clauses.push('((salary_min IS NULL AND salary_max IS NULL) OR COALESCE(salary_min, salary_max) <= ?)');
    params.push(Number(maxSalary));
  }

  const rows = await query(
    `
      SELECT *
      FROM jobs
      WHERE ${clauses.join(' AND ')}
      ORDER BY posted_date DESC, created_at DESC
      LIMIT 100
    `,
    params
  );

  return rows.map(mapJobRow);
};

export const countActiveJobs = async () => {
  const rows = await query('SELECT COUNT(*) AS total FROM jobs WHERE is_active = 1');
  return Number(rows[0]?.total || 0);
};

export const findJobById = async (jobId) => {
  const rows = await query('SELECT * FROM jobs WHERE id = ? LIMIT 1', [jobId]);
  return mapJobRow(rows[0]);
};

export const upsertExternalJob = async (job) => {
  const existingRow = await findExternalJob({
    source: job.source,
    externalJobId: job.externalJobId,
    sourceUrl: job.sourceUrl,
  });

  const serializedResponsibilities = stringifyJsonField(job.responsibilities || [], []);
  const serializedQualifications = stringifyJsonField(job.qualifications || [], []);
  const serializedSkills = stringifyJsonField(job.skills || [], []);
  const serializedContactPerson = stringifyJsonField(job.contactPerson || null, null);

  if (existingRow) {
    await query(
      `
        UPDATE jobs
        SET
          title = ?,
          company = ?,
          description = ?,
          responsibilities = ?,
          qualifications = ?,
          location_city = ?,
          location_state = ?,
          location_country = ?,
          job_type = ?,
          work_mode = ?,
          salary_min = ?,
          salary_max = ?,
          salary_currency = ?,
          experience_min = ?,
          experience_max = ?,
          level = ?,
          skills = ?,
          company_website = ?,
          official_email = ?,
          hr_email = ?,
          contact_person = ?,
          posted_date = ?,
          expiry_date = ?,
          source_url = ?,
          external_job_id = ?,
          is_active = 1
        WHERE id = ?
      `,
      [
        job.title,
        job.company,
        job.description,
        serializedResponsibilities,
        serializedQualifications,
        job.locationCity,
        job.locationState,
        job.locationCountry,
        job.jobType,
        job.workMode,
        job.salaryMin,
        job.salaryMax,
        job.salaryCurrency,
        job.experienceMin,
        job.experienceMax,
        job.level,
        serializedSkills,
        job.companyWebsite,
        job.officialEmail,
        job.hrEmail,
        serializedContactPerson,
        job.postedDate,
        job.expiryDate,
        job.sourceUrl,
        job.externalJobId,
        existingRow.id,
      ]
    );

    return findJobById(existingRow.id);
  }

  const result = await query(
    `
      INSERT INTO jobs (
        title,
        company,
        description,
        responsibilities,
        qualifications,
        location_city,
        location_state,
        location_country,
        job_type,
        work_mode,
        salary_min,
        salary_max,
        salary_currency,
        experience_min,
        experience_max,
        level,
        skills,
        company_website,
        official_email,
        hr_email,
        contact_person,
        posted_date,
        expiry_date,
        source,
        source_url,
        external_job_id,
        is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `,
    [
      job.title,
      job.company,
      job.description,
      serializedResponsibilities,
      serializedQualifications,
      job.locationCity,
      job.locationState,
      job.locationCountry,
      job.jobType,
      job.workMode,
      job.salaryMin,
      job.salaryMax,
      job.salaryCurrency,
      job.experienceMin,
      job.experienceMax,
      job.level,
      serializedSkills,
      job.companyWebsite,
      job.officialEmail,
      job.hrEmail,
      serializedContactPerson,
      job.postedDate,
      job.expiryDate,
      job.source,
      job.sourceUrl,
      job.externalJobId,
    ]
  );

  return findJobById(result.insertId);
};

export const deactivateJobsBySource = async (source) => {
  await query('UPDATE jobs SET is_active = 0 WHERE source = ?', [source]);
};

export const deactivateJobsBySourcePrefix = async (sourcePrefix) => {
  await query('UPDATE jobs SET is_active = 0 WHERE source LIKE ?', [`${sourcePrefix}%`]);
};

export const deleteJobsNotInSources = async (sourceLabels = []) => {
  if (!Array.isArray(sourceLabels) || sourceLabels.length === 0) {
    return 0;
  }

  const placeholders = sourceLabels.map(() => '?').join(', ');
  const result = await query(`DELETE FROM jobs WHERE source NOT IN (${placeholders})`, sourceLabels);
  return Number(result?.affectedRows || 0);
};

export const deleteInactiveJobs = async () => {
  const result = await query('DELETE FROM jobs WHERE is_active = 0');
  return Number(result?.affectedRows || 0);
};

export const deleteAllJobs = async () => {
  const result = await query('DELETE FROM jobs');
  return Number(result?.affectedRows || 0);
};
