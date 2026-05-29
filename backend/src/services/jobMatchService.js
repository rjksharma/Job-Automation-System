const toList = (value) => {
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

const normalizeCompact = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

const normalizeSkillSignal = (value) => {
  const normalized = normalizeCompact(value);

  switch (normalized) {
    case 'reactjs':
    case 'reactjsx':
    case 'react':
      return 'react';
    case 'node':
    case 'nodejs':
      return 'nodejs';
    case 'express':
    case 'expressjs':
      return 'expressjs';
    case 'js':
    case 'javascript':
      return 'javascript';
    case 'ts':
    case 'typescript':
      return 'typescript';
    case 'html5':
    case 'html':
      return 'html';
    case 'css3':
    case 'css':
      return 'css';
    case 'mysql':
      return 'mysql';
    case 'sql':
      return 'sql';
    case 'php':
      return 'php';
    case 'laravel':
      return 'laravel';
    case 'django':
      return 'django';
    case 'java':
      return 'java';
    case 'spring':
    case 'springboot':
    case 'springtoolsuite':
      return 'spring';
    case 'powerbi':
      return 'powerbi';
    case 'liquid':
      return 'liquid';
    case 'git':
    case 'github':
    case 'gitlab':
      return 'git';
    case 'visualstudiocode':
    case 'vscode':
      return 'vscode';
    default:
      return normalized;
  }
};

const roleVariants = [
  ['developer', 'engineer'],
  ['engineer', 'developer'],
  ['frontend', 'front end'],
  ['front end', 'frontend'],
  ['backend', 'back end'],
  ['back end', 'backend'],
  ['fullstack', 'full stack'],
  ['full stack', 'fullstack'],
];

const locationAliases = {
  bengaluru: ['bangalore'],
  bangalore: ['bengaluru'],
  bombay: ['mumbai'],
  mumbai: ['bombay'],
};

const includesAllWords = (text, phrase) => {
  const normalizedText = String(text || '').toLowerCase();
  const words = String(phrase || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return words.length > 0 && words.every((word) => normalizedText.includes(word));
};

const normalizeJobType = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

const buildRoleAlternatives = (roleSignal = '') => {
  const normalizedRole = String(roleSignal || '').trim().toLowerCase();
  const alternatives = new Set([normalizedRole]);

  for (const [fromToken, toToken] of roleVariants) {
    if (normalizedRole.includes(fromToken)) {
      alternatives.add(normalizedRole.replace(fromToken, toToken));
    }
  }

  return [...alternatives].filter(Boolean);
};

const matchesRoleSignal = (job, roleSignal) => {
  const jobTitleText = String(job?.title || '').toLowerCase();
  const jobDescriptionText = `${job?.title || ''} ${job?.description || ''}`.toLowerCase();

  return buildRoleAlternatives(roleSignal).some(
    (alternative) =>
      includesAllWords(jobTitleText, alternative) || includesAllWords(jobDescriptionText, alternative)
  );
};

const buildLocationAlternatives = (locationSignal = '') => {
  const normalizedLocation = String(locationSignal || '').trim().toLowerCase();
  const alternatives = new Set([normalizedLocation]);

  for (const alias of locationAliases[normalizedLocation] || []) {
    alternatives.add(alias);
  }

  return [...alternatives].filter(Boolean);
};

const matchesLocationSignal = (job, locationSignal) => {
  const locationText = [
    job.location?.city,
    job.location?.state,
    job.location?.country,
    job.workMode,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return buildLocationAlternatives(locationSignal).some((alternative) =>
    includesAllWords(locationText, alternative)
  );
};

const matchesSalarySignal = (job, filters) => {
  const minSalary = Number(filters.minSalary || 0) || null;
  const maxSalary = Number(filters.maxSalary || 0) || null;

  if (!minSalary && !maxSalary) {
    return false;
  }

  if (!job.salary || (job.salary.min === null && job.salary.max === null)) {
    return false;
  }

  const low = job.salary.min ?? job.salary.max;
  const high = job.salary.max ?? job.salary.min;

  if (minSalary && maxSalary) {
    return low <= maxSalary && high >= minSalary;
  }

  if (minSalary) {
    return high >= minSalary;
  }

  return low <= maxSalary;
};

class JobMatchService {
  buildEffectiveFilters(query = {}, user = null) {
    const preferences = user?.jobPreferences || {};
    const profileSkills = (user?.skills || []).map((skill) => skill.skillName).filter(Boolean);

    return {
      title: query.title || preferences.preferredRoles || [],
      company: query.company || [],
      location:
        query.location ||
        [...(preferences.preferredLocations || []), ...(preferences.workModes || [])],
      jobType: query.jobType || preferences.jobTypes || [],
      skills: query.skills || profileSkills,
      minSalary: query.minSalary ?? preferences.minSalary ?? '',
      maxSalary: query.maxSalary ?? preferences.maxSalary ?? '',
    };
  }

  scoreJobForUser(job, user = null, filters = {}) {
    const preferences = user?.jobPreferences || {};
    const preferredRoles = toList(filters.title);
    const preferredLocations = toList(filters.location);
    const preferredJobTypes = toList(filters.jobType).map(normalizeJobType).filter(Boolean);
    const targetCompanies = toList(preferences.targetCompanies);
    const preferredSources = toList(preferences.preferredSources);
    const requiredSkills = (toList(filters.skills).length
      ? toList(filters.skills)
      : (user?.skills || []).map((skill) => skill.skillName).filter(Boolean)
    ).filter(Boolean);

    const jobTitleText = String(job.title || '').toLowerCase();
    const jobContentText = `${job.title || ''} ${job.description || ''}`.toLowerCase();
    const normalizedJobContentText = normalizeCompact(jobContentText);
    const jobSkillSet = new Set(
      (job.skills || []).map((skill) => normalizeSkillSignal(skill)).filter(Boolean)
    );

    const matchedRoles = preferredRoles.filter((role) => matchesRoleSignal(job, role));
    const matchedLocations = preferredLocations.filter((location) => matchesLocationSignal(job, location));
    const matchedTargetCompanies = targetCompanies.filter((company) =>
      includesAllWords(job.company, company)
    );
    const matchedPreferredSources = preferredSources.filter((source) =>
      includesAllWords(job.source, source)
    );
    const matchedSkills = [];

    for (const skill of requiredSkills) {
      const normalizedSkill = normalizeSkillSignal(skill);
      if (!normalizedSkill) {
        continue;
      }

      if (jobSkillSet.has(normalizedSkill) || normalizedJobContentText.includes(normalizedSkill)) {
        if (!matchedSkills.some((matchedSkill) => normalizeSkillSignal(matchedSkill) === normalizedSkill)) {
          matchedSkills.push(skill);
        }
      }
    }

    const matchedJobType =
      preferredJobTypes.length > 0 &&
      preferredJobTypes.includes(normalizeJobType(job.jobType || job.workMode || ''));
    const matchedSalary = matchesSalarySignal(job, filters);

    const reasons = [];
    let score = 20;

    if (matchedRoles.length > 0) {
      score += 30;
      reasons.push(`Role match: ${matchedRoles[0]}`);
    }

    if (matchedLocations.length > 0) {
      score += 15;
      reasons.push(`Location match: ${matchedLocations[0]}`);
    }

    if (matchedTargetCompanies.length > 0) {
      score += 8;
      reasons.push(`Target company: ${matchedTargetCompanies[0]}`);
    }

    if (matchedSkills.length > 0) {
      score += Math.min(25, matchedSkills.length * 8);
      reasons.push(`Skill overlap: ${matchedSkills.slice(0, 3).join(', ')}`);
    }

    if (matchedJobType) {
      score += 10;
      reasons.push(`Job type match: ${job.jobType || job.workMode}`);
    }

    if (matchedSalary) {
      score += 10;
      reasons.push('Salary range overlaps your target');
    }

    if (matchedPreferredSources.length > 0) {
      score += 5;
      reasons.push(`Preferred source: ${matchedPreferredSources[0]}`);
    }

    if (job.workMode && /remote|hybrid/i.test(job.workMode)) {
      score += 3;
    }

    return {
      matchScore: Math.min(score, 98),
      matchedSkills: matchedSkills.slice(0, 8),
      matchedReasons: reasons,
    };
  }
}

export default new JobMatchService();
