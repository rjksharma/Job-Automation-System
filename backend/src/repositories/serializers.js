const isPlainObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

export const parseJsonField = (value, fallback) => {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

export const stringifyJsonField = (value, fallback) =>
  JSON.stringify(value === undefined ? fallback : value ?? fallback);

export const normalizeBoolean = (value) => Boolean(Number(value));

export const normalizeObject = (value) => {
  if (!isPlainObject(value)) {
    return null;
  }

  const cleanedEntries = Object.entries(value).filter(([, entry]) => entry !== null && entry !== undefined && entry !== '');
  return cleanedEntries.length > 0 ? Object.fromEntries(cleanedEntries) : null;
};

export const mapUserRow = (row, { includePassword = false } = {}) => {
  if (!row) {
    return null;
  }

  const location = normalizeObject(parseJsonField(row.location, null));
  const experiences = parseJsonField(row.experiences, []);
  const skills = parseJsonField(row.skills, []);
  const cvs = parseJsonField(row.cvs, []);
  const jobPreferences = normalizeObject(parseJsonField(row.job_preferences, null));
  const automationSettings = parseJsonField(row.automation_settings, {
    autoApply: false,
    maxApplicationsPerDay: 10,
    keywordFilters: [],
    excludeKeywords: [],
  });

  const user = {
    _id: row.id,
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    photoUrl: row.photo_url,
    location,
    bio: row.bio,
    website: row.website,
    linkedInProfile: row.linkedin_profile,
    experiences,
    skills,
    cvs,
    jobPreferences,
    automationSettings,
    isVerified: normalizeBoolean(row.is_verified),
    isActive: normalizeBoolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (includePassword) {
    user.password = row.password;
  }

  return user;
};

export const mapJobRow = (row) => {
  if (!row) {
    return null;
  }

  const location = normalizeObject({
    city: row.location_city,
    state: row.location_state,
    country: row.location_country,
  });

  const salary =
    row.salary_min !== null || row.salary_max !== null || row.salary_currency
      ? {
          min: row.salary_min !== null ? Number(row.salary_min) : null,
          max: row.salary_max !== null ? Number(row.salary_max) : null,
          currency: row.salary_currency || null,
        }
      : null;

  const experienceRequired =
    row.experience_min !== null || row.experience_max !== null
      ? {
          min: row.experience_min,
          max: row.experience_max,
        }
      : null;

  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    company: row.company,
    description: row.description,
    responsibilities: parseJsonField(row.responsibilities, []),
    qualifications: parseJsonField(row.qualifications, []),
    location,
    jobType: row.job_type,
    workMode: row.work_mode,
    salary,
    experienceRequired,
    level: row.level,
    skills: parseJsonField(row.skills, []),
    companyWebsite: row.company_website,
    officialEmail: row.official_email,
    hrEmail: row.hr_email,
    contactPerson: normalizeObject(parseJsonField(row.contact_person, null)),
    postedDate: row.posted_date,
    expiryDate: row.expiry_date,
    source: row.source,
    sourceUrl: row.source_url,
    jobId: row.external_job_id,
    isActive: normalizeBoolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapTrackedJobRow = (row) => {
  if (!row) {
    return null;
  }

  const job = mapJobRow(row);

  return {
    ...job,
    tracking: {
      _id: row.tracked_id,
      id: row.tracked_id,
      userId: row.tracked_user_id,
      jobId: row.tracked_job_id ?? job?._id,
      status: row.tracking_status || 'Discovered',
      isSaved: normalizeBoolean(row.tracked_is_saved),
      isQueued: normalizeBoolean(row.tracked_is_queued),
      matchScore: row.tracked_match_score !== null && row.tracked_match_score !== undefined
        ? Number(row.tracked_match_score)
        : null,
      matchedSkills: parseJsonField(row.tracked_matched_skills, []),
      matchedReasons: parseJsonField(row.tracked_matched_reasons, []),
      searchFilters: normalizeObject(parseJsonField(row.tracked_search_filters, null)),
      applicationId: row.application_id || null,
      applicationStatus: row.application_status || null,
      firstSeenAt: row.tracked_first_seen_at,
      lastSeenAt: row.tracked_last_seen_at,
      lastActionAt: row.tracked_last_action_at,
      createdAt: row.tracked_created_at,
      updatedAt: row.tracked_updated_at,
    },
  };
};

export const mapApplicationRow = (row, job = null) => {
  if (!row) {
    return null;
  }

  const response = normalizeObject(parseJsonField(row.response, null));
  const emailDetails = normalizeObject(parseJsonField(row.email_details, null));

  return {
    _id: row.id,
    id: row.id,
    userId: row.user_id,
    jobId: row.job_id,
    jobTitle: row.job_title,
    company: row.company,
    appliedDate: row.applied_date,
    status: row.status,
    applicationMethod: row.application_method,
    emailSent: normalizeBoolean(row.email_sent),
    emailDetails,
    coverLetter: row.cover_letter,
    resumeUsed: row.resume_used,
    notes: row.notes,
    lastStatusUpdate: row.last_status_update,
    response,
    followUps: parseJsonField(row.follow_ups, []),
    salary: row.salary !== null ? Number(row.salary) : null,
    isBookmarked: normalizeBoolean(row.is_bookmarked),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(job ? { job } : {}),
  };
};
