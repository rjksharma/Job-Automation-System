import { query } from '../config/database.js';
import { mapJobRow } from './serializers.js';

export const searchJobs = async (filters = {}) => {
  const { title, company, location, jobType, minSalary, maxSalary } = filters;
  const clauses = ['1 = 1'];
  const params = [];

  if (title) {
    clauses.push('title LIKE ?');
    params.push(`%${title}%`);
  }

  if (company) {
    clauses.push('company LIKE ?');
    params.push(`%${company}%`);
  }

  if (location) {
    clauses.push('(location_city LIKE ? OR location_state LIKE ? OR location_country LIKE ?)');
    params.push(`%${location}%`, `%${location}%`, `%${location}%`);
  }

  if (jobType) {
    clauses.push('job_type = ?');
    params.push(jobType);
  }

  if (minSalary) {
    clauses.push('salary_min >= ?');
    params.push(Number(minSalary));
  }

  if (maxSalary) {
    clauses.push('salary_max <= ?');
    params.push(Number(maxSalary));
  }

  const rows = await query(
    `
      SELECT *
      FROM jobs
      WHERE ${clauses.join(' AND ')}
      ORDER BY created_at DESC
      LIMIT 50
    `,
    params
  );

  return rows.map(mapJobRow);
};

export const findJobById = async (jobId) => {
  const rows = await query('SELECT * FROM jobs WHERE id = ? LIMIT 1', [jobId]);
  return mapJobRow(rows[0]);
};
