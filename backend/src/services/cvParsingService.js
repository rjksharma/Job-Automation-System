import fs from 'fs/promises';
import path from 'path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import WordExtractor from 'word-extractor';

const wordExtractor = new WordExtractor();

const SECTION_ALIASES = {
  summary: [
    'summary',
    'professional summary',
    'profile summary',
    'career summary',
    'about me',
    'profile',
    'objective',
    'career objective',
  ],
  experience: [
    'experience',
    'work experience',
    'professional experience',
    'employment history',
    'work history',
    'career history',
    'internship',
    'internships',
  ],
  skills: [
    'skills',
    'technical skills',
    'core skills',
    'key skills',
    'tech stack',
    'technologies',
    'tools',
    'competencies',
    'core competencies',
  ],
  education: ['education', 'academic background', 'qualifications'],
  projects: ['projects', 'personal projects', 'academic projects'],
  certifications: ['certifications', 'licenses', 'awards'],
  contact: ['contact', 'contact details', 'personal details'],
  languages: ['languages'],
  achievements: ['achievements', 'accomplishments'],
};

const COUNTRY_HINTS = new Set([
  'india',
  'united states',
  'usa',
  'u.s.a',
  'uk',
  'u.k',
  'united kingdom',
  'canada',
  'australia',
  'singapore',
  'germany',
  'france',
  'netherlands',
  'uae',
  'ireland',
  'japan',
]);

const UPPERCASE_TOKENS = new Set(['AI', 'ML', 'UI', 'UX', 'QA', 'UK', 'USA', 'UAE']);

const ROLE_HINT_PATTERN =
  /\b(engineer|developer|designer|manager|lead|architect|analyst|consultant|specialist|intern|administrator|tester|director|executive|coordinator|associate)\b/i;
const COMPANY_HINT_PATTERN =
  /\b(inc|llc|ltd|limited|corp|corporation|technologies|technology|solutions|software|systems|services|labs|company|pvt|private)\b/i;

const DATE_RANGE_PATTERN =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,/-]*\d{4}|\d{1,2}[/-]\d{4}|\d{4})\s*(?:-|to|until|through|\u2013|\u2014)\s*(present|current|now|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,/-]*\d{4}|\d{1,2}[/-]\d{4}|\d{4})/i;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>()]+/gi;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/g;

const SKILL_DEFINITIONS = [
  { name: 'JavaScript', pattern: /\bjavascript\b|\bjs\b/i },
  { name: 'TypeScript', pattern: /\btypescript\b|\bts\b/i },
  { name: 'React', pattern: /\breact(?:\.js)?\b/i },
  { name: 'Next.js', pattern: /\bnext(?:\.js)?\b/i },
  { name: 'Redux', pattern: /\bredux\b/i },
  { name: 'Node.js', pattern: /\bnode(?:\.js)?\b/i },
  { name: 'Express.js', pattern: /\bexpress(?:\.js)?\b/i },
  { name: 'HTML', pattern: /\bhtml5?\b/i },
  { name: 'CSS', pattern: /\bcss3?\b/i },
  { name: 'Tailwind CSS', pattern: /\btailwind\b/i },
  { name: 'Bootstrap', pattern: /\bbootstrap\b/i },
  { name: 'Python', pattern: /\bpython\b/i },
  { name: 'Django', pattern: /\bdjango\b/i },
  { name: 'Flask', pattern: /\bflask\b/i },
  { name: 'FastAPI', pattern: /\bfastapi\b/i },
  { name: 'Java', pattern: /\bjava\b/i },
  { name: 'Spring Boot', pattern: /\bspring boot\b/i },
  { name: 'C#', pattern: /\bc#\b|c sharp/i },
  { name: '.NET', pattern: /\b\.net\b|dotnet/i },
  { name: 'PHP', pattern: /\bphp\b/i },
  { name: 'Laravel', pattern: /\blaravel\b/i },
  { name: 'SQL', pattern: /\bsql\b/i },
  { name: 'MySQL', pattern: /\bmysql\b/i },
  { name: 'PostgreSQL', pattern: /\bpostgres(?:ql)?\b/i },
  { name: 'MongoDB', pattern: /\bmongodb\b/i },
  { name: 'Redis', pattern: /\bredis\b/i },
  { name: 'AWS', pattern: /\baws\b|amazon web services/i },
  { name: 'Azure', pattern: /\bazure\b/i },
  { name: 'GCP', pattern: /\bgcp\b|google cloud/i },
  { name: 'Docker', pattern: /\bdocker\b/i },
  { name: 'Kubernetes', pattern: /\bkubernetes\b|\bk8s\b/i },
  { name: 'Git', pattern: /\bgit\b/i },
  { name: 'GitHub', pattern: /\bgithub\b/i },
  { name: 'GitLab', pattern: /\bgitlab\b/i },
  { name: 'REST API', pattern: /\brest(?:ful)? api\b|\brest api\b/i },
  { name: 'GraphQL', pattern: /\bgraphql\b/i },
  { name: 'Jest', pattern: /\bjest\b/i },
  { name: 'Cypress', pattern: /\bcypress\b/i },
  { name: 'Playwright', pattern: /\bplaywright\b/i },
  { name: 'Selenium', pattern: /\bselenium\b/i },
  { name: 'Figma', pattern: /\bfigma\b/i },
  { name: 'Linux', pattern: /\blinux\b/i },
  { name: 'CI/CD', pattern: /\bci\/cd\b|\bcontinuous integration\b/i },
  { name: 'Jenkins', pattern: /\bjenkins\b/i },
  { name: 'Pandas', pattern: /\bpandas\b/i },
  { name: 'NumPy', pattern: /\bnumpy\b/i },
  { name: 'TensorFlow', pattern: /\btensorflow\b/i },
  { name: 'PyTorch', pattern: /\bpytorch\b/i },
];

const monthMap = {
  jan: '01',
  january: '01',
  feb: '02',
  february: '02',
  mar: '03',
  march: '03',
  apr: '04',
  april: '04',
  may: '05',
  jun: '06',
  june: '06',
  jul: '07',
  july: '07',
  aug: '08',
  august: '08',
  sep: '09',
  sept: '09',
  september: '09',
  oct: '10',
  october: '10',
  nov: '11',
  november: '11',
  dec: '12',
  december: '12',
};

const normalizeHeading = (value = '') =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const toTitleCase = (value = '') =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (UPPERCASE_TOKENS.has(token.toUpperCase())) {
        return token;
      }

      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join(' ');

const normalizeResumeText = (value = '') =>
  value
    .replace(/\u0000/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u2022\u25cf\u25aa\u25e6]/g, '\n- ')
    .replace(/\t/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const isLikelySectionHeading = (line = '') => {
  const normalized = normalizeHeading(line.replace(/[:|-]+$/, ''));
  if (!normalized) {
    return false;
  }

  return Object.values(SECTION_ALIASES).some((aliases) => aliases.includes(normalized));
};

const detectSection = (line = '') => {
  const cleanedLine = line.trim();
  const normalized = normalizeHeading(cleanedLine.replace(/[:|-]+$/, ''));

  for (const [section, aliases] of Object.entries(SECTION_ALIASES)) {
    if (aliases.includes(normalized)) {
      return { section, inlineContent: '' };
    }

    const aliasWithContent = aliases.find((alias) => {
      const lowerLine = cleanedLine.toLowerCase();
      return lowerLine.startsWith(`${alias}:`) || lowerLine.startsWith(`${alias} -`);
    });

    if (aliasWithContent) {
      return {
        section,
        inlineContent: cleanedLine
          .slice(aliasWithContent.length)
          .replace(/^[: -]+/, '')
          .trim(),
      };
    }
  }

  return null;
};

const extractSectionText = (text, targetSection) => {
  const lines = text.split('\n');
  let isCollecting = false;
  const collectedLines = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const sectionMatch = detectSection(line);

    if (!isCollecting) {
      if (sectionMatch?.section === targetSection) {
        isCollecting = true;
        if (sectionMatch.inlineContent) {
          collectedLines.push(sectionMatch.inlineContent);
        }
      }
      continue;
    }

    if (sectionMatch) {
      break;
    }

    collectedLines.push(rawLine);
  }

  return normalizeResumeText(collectedLines.join('\n'));
};

const getTopLines = (text, limit = 10) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, limit);

const looksLikeNameLine = (line = '') => {
  if (!line || isLikelySectionHeading(line) || EMAIL_PATTERN.test(line) || URL_PATTERN.test(line)) {
    return false;
  }

  if (/\d/.test(line) || line.includes('@')) {
    return false;
  }

  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 4) {
    return false;
  }

  return words.every((word) => /^[A-Za-z][A-Za-z'.-]*$/.test(word));
};

const extractName = (text) => {
  const candidate = getTopLines(text, 12).find(looksLikeNameLine);
  if (!candidate) {
    return {};
  }

  const words = candidate.split(/\s+/).filter(Boolean);
  return {
    firstName: toTitleCase(words[0]),
    lastName: toTitleCase(words.slice(1).join(' ')),
  };
};

const normalizePhone = (value = '') => {
  const cleaned = value.replace(/[^\d+]/g, '');
  const digitsOnly = cleaned.replace(/\D/g, '');

  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return null;
  }

  return cleaned.startsWith('+') ? `+${digitsOnly}` : digitsOnly;
};

const extractPhone = (text) => {
  const matches = text.match(PHONE_PATTERN) || [];

  for (const match of matches) {
    const phone = normalizePhone(match);
    if (phone) {
      return phone;
    }
  }

  return null;
};

const normalizeUrl = (value = '') => {
  const trimmed = value.replace(/[),.;]+$/, '').trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (/^www\./i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return null;
};

const extractUrls = (text) => {
  const matches = text.match(URL_PATTERN) || [];
  return [...new Set(matches.map(normalizeUrl).filter(Boolean))];
};

const parseLocationValue = (value = '') => {
  const cleaned = value
    .replace(/^(location|based in)\s*[:|-]\s*/i, '')
    .replace(/[|/]+/g, ',')
    .trim();

  if (!cleaned || EMAIL_PATTERN.test(cleaned) || URL_PATTERN.test(cleaned) || /\d{3,}/.test(cleaned)) {
    return null;
  }

  if (ROLE_HINT_PATTERN.test(cleaned)) {
    return null;
  }

  const parts = cleaned
    .split(',')
    .map((segment) => segment.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (parts.length === 0 || parts.some((segment) => segment.length > 40)) {
    return null;
  }

  if (parts.length === 1) {
    if (parts[0].split(/\s+/).length > 2) {
      return null;
    }

    return { city: toTitleCase(parts[0]) };
  }

  if (parts.length === 2) {
    const secondPart = parts[1].toLowerCase();
    if (COUNTRY_HINTS.has(secondPart)) {
      return {
        city: toTitleCase(parts[0]),
        country: toTitleCase(parts[1]),
      };
    }

    return {
      city: toTitleCase(parts[0]),
      state: toTitleCase(parts[1]),
    };
  }

  return {
    city: toTitleCase(parts[0]),
    state: toTitleCase(parts[1]),
    country: toTitleCase(parts[2]),
  };
};

const extractLocation = (text) => {
  const topLines = getTopLines(text, 12);

  for (const line of topLines) {
    if (looksLikeNameLine(line)) {
      continue;
    }

    const segments = line.split('|').map((segment) => segment.trim());
    for (const segment of segments) {
      const parsedLocation = parseLocationValue(segment);
      if (parsedLocation) {
        return parsedLocation;
      }
    }
  }

  const locationMatch = text.match(/(?:location|based in)\s*[:|-]\s*([^\n]+)/i);
  return locationMatch ? parseLocationValue(locationMatch[1]) : null;
};

const extractSummary = (text) => {
  const summaryText = extractSectionText(text, 'summary');
  if (!summaryText) {
    return '';
  }

  return summaryText.replace(/\n+/g, ' ').trim().slice(0, 600);
};

const normalizeSkillName = (token = '') => {
  const cleaned = token
    .replace(/^[\-:|]+/, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(?:skills?|tools?|frameworks?|languages?|databases?)\b\s*:/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length > 40) {
    return null;
  }

  const mappedSkill = SKILL_DEFINITIONS.find((skill) => skill.pattern.test(cleaned));
  if (mappedSkill) {
    return mappedSkill.name;
  }

  if (!/^[A-Za-z0-9+#./ -]+$/.test(cleaned)) {
    return null;
  }

  const words = cleaned.split(/\s+/);
  if (words.length > 4) {
    return null;
  }

  return cleaned
    .split(/\s+/)
    .map((word) => {
      if (/^[A-Z0-9.+#/-]{2,}$/.test(word)) {
        return word;
      }

      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
};

const extractSkillsFromSection = (sectionText) => {
  if (!sectionText) {
    return [];
  }

  const rawTokens = sectionText
    .split('\n')
    .flatMap((line) =>
      line
        .replace(/[|;]/g, ',')
        .replace(/\s\/\s/g, ',')
        .split(',')
    )
    .flatMap((token) => token.split(/\s{2,}/))
    .map((token) => token.trim())
    .filter(Boolean);

  const skills = [];

  for (const token of rawTokens) {
    const skillName = normalizeSkillName(token);
    if (!skillName) {
      continue;
    }

    skills.push({
      skillName,
      proficiency: 'Intermediate',
      yearsOfExperience: 0,
    });
  }

  return skills;
};

const extractSkillsByScan = (text) =>
  SKILL_DEFINITIONS.filter((skill) => skill.pattern.test(text)).map((skill) => ({
    skillName: skill.name,
    proficiency: 'Intermediate',
    yearsOfExperience: 0,
  }));

const dedupeSkills = (skills = []) => {
  const seenSkills = new Set();
  const normalizedSkills = [];

  for (const skill of skills) {
    const skillName = skill?.skillName?.trim();
    if (!skillName) {
      continue;
    }

    const key = skillName.toLowerCase();
    if (seenSkills.has(key)) {
      continue;
    }

    seenSkills.add(key);
    normalizedSkills.push({
      skillName,
      proficiency: skill.proficiency || 'Intermediate',
      yearsOfExperience: Number(skill.yearsOfExperience) || 0,
    });
  }

  return normalizedSkills.slice(0, 20);
};

const extractSkills = (text) => {
  const sectionSkills = extractSkillsFromSection(extractSectionText(text, 'skills'));
  const scannedSkills = extractSkillsByScan(text);
  return dedupeSkills([...sectionSkills, ...scannedSkills]);
};

const normalizeDateToken = (value = '', { isEndDate = false } = {}) => {
  const cleaned = value.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!cleaned) {
    return null;
  }

  if (/^(present|current|now)$/.test(cleaned)) {
    return null;
  }

  if (/^\d{4}$/.test(cleaned)) {
    return `${cleaned}-${isEndDate ? '12' : '01'}-01`;
  }

  const monthYearMatch = cleaned.match(
    /^(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{4})$/
  );
  if (monthYearMatch) {
    return `${monthYearMatch[2]}-${monthMap[monthYearMatch[1]]}-01`;
  }

  const numericMonthYearMatch = cleaned.match(/^(\d{1,2})[/-](\d{4})$/);
  if (numericMonthYearMatch) {
    const month = numericMonthYearMatch[1].padStart(2, '0');
    return `${numericMonthYearMatch[2]}-${month}-01`;
  }

  return null;
};

const extractDateRange = (value = '') => {
  const match = value.match(DATE_RANGE_PATTERN);
  if (!match) {
    return {
      startDate: null,
      endDate: null,
      currentlyWorking: false,
    };
  }

  const startToken = match[1];
  const endToken = match[2];
  const currentlyWorking = /present|current|now/i.test(endToken);

  return {
    startDate: normalizeDateToken(startToken),
    endDate: currentlyWorking ? null : normalizeDateToken(endToken, { isEndDate: true }),
    currentlyWorking,
  };
};

const looksLikeExperienceHeader = (line = '') => {
  if (!line || line.startsWith('-') || EMAIL_PATTERN.test(line) || URL_PATTERN.test(line)) {
    return false;
  }

  if (isLikelySectionHeading(line) || DATE_RANGE_PATTERN.test(line)) {
    return false;
  }

  const words = line.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 8) {
    return false;
  }

  if (/[.!?]$/.test(line) && words.length > 3) {
    return false;
  }

  if (words.length > 5 && !isCompanyLike(line) && !isRoleLike(line)) {
    return false;
  }

  return /[A-Za-z]/.test(line);
};

const isCompanyLike = (line = '') => COMPANY_HINT_PATTERN.test(line);
const isRoleLike = (line = '') => ROLE_HINT_PATTERN.test(line);

const parseRoleAndCompany = (headerLines = []) => {
  if (headerLines.length === 0) {
    return { role: '', company: '' };
  }

  for (const line of headerLines) {
    if (/\sat\s/i.test(line)) {
      const [role, company] = line.split(/\sat\s/i);
      return {
        role: role.trim(),
        company: company.trim(),
      };
    }

    if (line.includes('|') || line.includes(' - ')) {
      const parts = line.split(/\s+\|\s+|\s+-\s+/).map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 2) {
        const [firstPart, secondPart] = parts;
        if (isCompanyLike(firstPart) && isRoleLike(secondPart)) {
          return { role: secondPart, company: firstPart };
        }

        return { role: firstPart, company: secondPart };
      }
    }
  }

  if (headerLines.length === 1) {
    return {
      role: headerLines[0],
      company: '',
    };
  }

  if (isCompanyLike(headerLines[0]) && !isCompanyLike(headerLines[1])) {
    return {
      role: headerLines[1],
      company: headerLines[0],
    };
  }

  if (isRoleLike(headerLines[1]) && !isRoleLike(headerLines[0])) {
    return {
      role: headerLines[1],
      company: headerLines[0],
    };
  }

  return {
    role: headerLines[0],
    company: headerLines[1] || '',
  };
};

const extractExperienceBlocks = (sectionText) => {
  const lines = sectionText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks = [];
  let currentBlock = [];
  let currentBlockHasDate = false;

  for (const line of lines) {
    const hasDateRange = DATE_RANGE_PATTERN.test(line);
    const isPotentialHeader = looksLikeExperienceHeader(line);

    if (
      currentBlock.length > 0 &&
      currentBlockHasDate &&
      isPotentialHeader &&
      !hasDateRange &&
      !looksLikeExperienceHeader(currentBlock[currentBlock.length - 1])
    ) {
      blocks.push(currentBlock);
      currentBlock = [line];
      currentBlockHasDate = false;
      continue;
    }

    if (currentBlock.length > 0 && currentBlockHasDate && hasDateRange) {
      blocks.push(currentBlock);
      currentBlock = [line];
      currentBlockHasDate = true;
      continue;
    }

    currentBlock.push(line);
    if (hasDateRange) {
      currentBlockHasDate = true;
    }
  }

  if (currentBlock.length > 0) {
    blocks.push(currentBlock);
  }

  return blocks;
};

const parseExperienceBlock = (block = []) => {
  if (block.length === 0) {
    return null;
  }

  const dateLineIndex = block.findIndex((line) => DATE_RANGE_PATTERN.test(line));
  const headerLines =
    dateLineIndex >= 0
      ? block.slice(0, dateLineIndex)
      : block.slice(0, Math.min(block.length, 2));
  const descriptionLines =
    dateLineIndex >= 0 ? block.slice(dateLineIndex + 1) : block.slice(headerLines.length);
  const { role, company } = parseRoleAndCompany(headerLines);
  const dateRangeSource = dateLineIndex >= 0 ? block[dateLineIndex] : block.join(' ');
  const { startDate, endDate, currentlyWorking } = extractDateRange(dateRangeSource);
  const description = descriptionLines.join(' ').trim().slice(0, 800);

  if (!role && !company) {
    return null;
  }

  return {
    company: company || '',
    role: role || '',
    startDate,
    endDate,
    currentlyWorking,
    description,
  };
};

const dedupeExperiences = (experiences = []) => {
  const seenExperiences = new Set();
  const normalizedExperiences = [];

  for (const experience of experiences) {
    if (!experience || (!experience.role && !experience.company)) {
      continue;
    }

    const key = [experience.role, experience.company, experience.startDate]
      .map((value) => (value || '').trim().toLowerCase())
      .join('|');

    if (seenExperiences.has(key)) {
      continue;
    }

    seenExperiences.add(key);
    normalizedExperiences.push({
      company: experience.company || '',
      role: experience.role || '',
      startDate: experience.startDate || null,
      endDate: experience.endDate || null,
      currentlyWorking: Boolean(experience.currentlyWorking),
      description: experience.description || '',
    });
  }

  return normalizedExperiences.slice(0, 8);
};

const extractExperiences = (text) => {
  const experienceSection = extractSectionText(text, 'experience');
  if (!experienceSection) {
    return [];
  }

  const experienceBlocks = extractExperienceBlocks(experienceSection);
  const experiences = experienceBlocks.map((block) => parseExperienceBlock(block)).filter(Boolean);

  return dedupeExperiences(experiences);
};

const cleanLocation = (location) => {
  if (!location || typeof location !== 'object') {
    return null;
  }

  const normalizedLocation = {
    city: location.city?.trim() || '',
    state: location.state?.trim() || '',
    country: location.country?.trim() || '',
  };

  return Object.values(normalizedLocation).some(Boolean) ? normalizedLocation : null;
};

const mergeLocation = (currentLocation, parsedLocation) => {
  const current = cleanLocation(currentLocation) || {};
  const parsed = cleanLocation(parsedLocation) || {};
  const merged = {
    city: current.city || parsed.city || '',
    state: current.state || parsed.state || '',
    country: current.country || parsed.country || '',
  };

  return Object.values(merged).some(Boolean) ? merged : null;
};

export const mergeProfileFromCv = (currentUser, parsedProfile) => {
  const currentSkills = Array.isArray(currentUser?.skills) ? currentUser.skills : [];
  const currentExperiences = Array.isArray(currentUser?.experiences) ? currentUser.experiences : [];
  const parsedSkills = Array.isArray(parsedProfile?.skills) ? parsedProfile.skills : [];
  const parsedExperiences = Array.isArray(parsedProfile?.experiences) ? parsedProfile.experiences : [];

  return {
    ...currentUser,
    firstName: currentUser?.firstName || parsedProfile?.firstName || '',
    lastName: currentUser?.lastName || parsedProfile?.lastName || '',
    phone: currentUser?.phone || parsedProfile?.phone || null,
    bio: currentUser?.bio || parsedProfile?.bio || '',
    website: currentUser?.website || parsedProfile?.website || '',
    linkedInProfile: currentUser?.linkedInProfile || parsedProfile?.linkedInProfile || '',
    location: mergeLocation(currentUser?.location, parsedProfile?.location),
    skills: dedupeSkills([...currentSkills, ...parsedSkills]),
    experiences: dedupeExperiences([...currentExperiences, ...parsedExperiences]),
  };
};

export const summarizeAutofill = (currentUser, mergedUser) => {
  const fieldsUpdated = [];

  if ((currentUser?.phone || '') !== (mergedUser?.phone || '')) {
    fieldsUpdated.push('phone');
  }

  if ((currentUser?.bio || '') !== (mergedUser?.bio || '')) {
    fieldsUpdated.push('bio');
  }

  if ((currentUser?.website || '') !== (mergedUser?.website || '')) {
    fieldsUpdated.push('website');
  }

  if ((currentUser?.linkedInProfile || '') !== (mergedUser?.linkedInProfile || '')) {
    fieldsUpdated.push('LinkedIn');
  }

  if (JSON.stringify(cleanLocation(currentUser?.location)) !== JSON.stringify(cleanLocation(mergedUser?.location))) {
    fieldsUpdated.push('location');
  }

  const skillsAdded = Math.max(0, (mergedUser?.skills?.length || 0) - (currentUser?.skills?.length || 0));
  const experiencesAdded = Math.max(
    0,
    (mergedUser?.experiences?.length || 0) - (currentUser?.experiences?.length || 0)
  );

  return {
    applied: fieldsUpdated.length > 0 || skillsAdded > 0 || experiencesAdded > 0,
    fieldsUpdated,
    skillsAdded,
    experiencesAdded,
  };
};

export const buildAutofillMessage = (summary, supportedAutofill = true) => {
  if (!supportedAutofill) {
    return 'CV uploaded successfully. Automatic profile fill works best for PDF and Word resumes, and you can still edit everything manually.';
  }

  if (!summary.applied) {
    return 'CV uploaded successfully. We could not confidently auto-fill new profile details from this resume, but you can still edit everything manually.';
  }

  const detailParts = [];
  if (summary.fieldsUpdated.length > 0) {
    detailParts.push(`filled ${summary.fieldsUpdated.join(', ')}`);
  }
  if (summary.skillsAdded > 0) {
    detailParts.push(`added ${summary.skillsAdded} skill${summary.skillsAdded > 1 ? 's' : ''}`);
  }
  if (summary.experiencesAdded > 0) {
    detailParts.push(
      `added ${summary.experiencesAdded} experience entr${summary.experiencesAdded > 1 ? 'ies' : 'y'}`
    );
  }

  return `CV uploaded and profile auto-filled successfully. We ${detailParts.join(', ')}. You can edit any field anytime.`;
};

export const parseCvText = (text) => {
  const normalizedText = normalizeResumeText(text);
  const urls = extractUrls(normalizedText);
  const linkedInProfile = urls.find((url) => /linkedin\.com/i.test(url)) || '';
  const website = urls.find((url) => !/linkedin\.com/i.test(url)) || '';

  return {
    ...extractName(normalizedText),
    phone: extractPhone(normalizedText),
    bio: extractSummary(normalizedText),
    website,
    linkedInProfile,
    location: extractLocation(normalizedText),
    skills: extractSkills(normalizedText),
    experiences: extractExperiences(normalizedText),
  };
};

const extractPdfText = async (filePath) => {
  const fileBuffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: fileBuffer });

  try {
    const result = await parser.getText();
    return result?.text || '';
  } finally {
    await parser.destroy();
  }
};

const extractDocxText = async (filePath) => {
  const result = await mammoth.extractRawText({ path: filePath });
  return result?.value || '';
};

const extractDocText = async (filePath) => {
  const document = await wordExtractor.extract(filePath);
  return normalizeResumeText([document.getHeaders?.(), document.getBody?.(), document.getFooters?.()].filter(Boolean).join('\n\n'));
};

export const extractCvText = async ({ filePath, originalName }) => {
  const fileExtension = path.extname(originalName || filePath).toLowerCase();

  if (fileExtension === '.pdf') {
    return {
      text: await extractPdfText(filePath),
      supportedAutofill: true,
    };
  }

  if (fileExtension === '.docx') {
    return {
      text: await extractDocxText(filePath),
      supportedAutofill: true,
    };
  }

  if (fileExtension === '.doc') {
    return {
      text: await extractDocText(filePath),
      supportedAutofill: true,
    };
  }

  return {
    text: '',
    supportedAutofill: false,
  };
};

export const parseCvFile = async ({ filePath, originalName }) => {
  const extracted = await extractCvText({ filePath, originalName });
  return {
    ...extracted,
    parsedProfile: extracted.text ? parseCvText(extracted.text) : null,
  };
};
