/**
 * Job Scraping Service
 * Handles scraping of job listings from various sources
 */

import { load } from 'cheerio';
import { upsertExternalJob } from '../repositories/jobRepository.js';

const NAUKRI_BASE_URL = 'https://www.naukri.com';
const NAUKRI_SEARCH_ENDPOINT = `${NAUKRI_BASE_URL}/jobapi/v2/search`;
const NAUKRI_DETAIL_ENDPOINT = (jobId) => `${NAUKRI_BASE_URL}/jobapi/v2/job/${jobId}`;
const SEARCH_PAGE_SIZE = 20;

const toList = (value) => {
  if (value === undefined || value === null || value === '') {
    return [];
  }

  return (Array.isArray(value) ? value : [value])
    .flatMap((entry) =>
      String(entry)
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    )
    .filter((entry, index, array) => array.indexOf(entry) === index);
};

const normalizeWhitespace = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parsePositiveNumber = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
};

const parseNonNegativeNumber = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : null;
};

const toCurrencyCode = (value) => {
  const normalized = String(value || '').toLowerCase();

  if (normalized.includes('rupee')) {
    return 'INR';
  }

  if (normalized.includes('usd') || normalized.includes('dollar')) {
    return 'USD';
  }

  return normalized ? normalized.toUpperCase() : null;
};

const stripHtml = (html) => {
  if (!html) {
    return '';
  }

  const $ = load(`<div>${html}</div>`);
  $('script, style').remove();
  return normalizeWhitespace($.text());
};

const splitBulletSections = (html) => {
  if (!html) {
    return {
      responsibilities: [],
      qualifications: [],
    };
  }

  const $ = load(`<div>${html}</div>`);
  $('script, style').remove();

  const responsibilities = [];
  const qualifications = [];

  $('li').each((_, element) => {
    const item = normalizeWhitespace($(element).text());
    if (!item) {
      return;
    }

    if (
      /experience|skill|knowledge|understanding|qualification|required|must have|proficien|expertise/i.test(
        item
      )
    ) {
      qualifications.push(item);
      return;
    }

    responsibilities.push(item);
  });

  return {
    responsibilities: responsibilities.slice(0, 8),
    qualifications: qualifications.slice(0, 8),
  };
};

const extractSkills = (value) =>
  toList(value)
    .map((skill) => normalizeWhitespace(skill))
    .filter(Boolean);

const inferWorkMode = (job = {}, fallbackLocations = []) => {
  const cityField = normalizeWhitespace(job.cityfield);
  const candidateLocations = fallbackLocations.join(' ');

  if (/remote/i.test(cityField) || /remote/i.test(candidateLocations)) {
    return 'Remote';
  }

  if (/hybrid/i.test(cityField) || job.wfhType === '2') {
    return 'Hybrid';
  }

  return null;
};

const extractLocationCandidates = (cityField = '') => {
  const normalizedField = normalizeWhitespace(cityField);

  if (!normalizedField) {
    return [];
  }

  if (/^remote$/i.test(normalizedField) || /\bremote\b/i.test(normalizedField)) {
    return ['Remote'];
  }

  const displayMatch = normalizedField.match(
    /\b(?:southindia|northindia|westindia|eastindia)\b\s+(.+)$/i
  );
  const displayText = displayMatch?.[1]
    ? displayMatch[1]
    : normalizedField.split(/Metropolitan Cities|Top Anywhere in India|Popular Locations|Preferred Jobseeker/i)[0];

  return displayText
    .split(',')
    .map((segment) => normalizeWhitespace(segment.replace(/^[a-z\s]+-\s*/i, '')))
    .filter(Boolean)
    .filter((segment, index, array) => array.indexOf(segment) === index);
};

const buildLevel = (job = {}) => {
  const minExperience = parseNonNegativeNumber(job.minExp);
  const maxExperience = parseNonNegativeNumber(job.maxExp);

  if (minExperience !== null && maxExperience !== null) {
    return `${minExperience}-${maxExperience} years`;
  }

  if (minExperience !== null) {
    return `${minExperience}+ years`;
  }

  return null;
};

const buildNaukriReferer = ({ keyword = '', location = '' }) => {
  const keywordSlug = slugify(keyword);
  const locationSlug = slugify(location);
  const searchParams = new URLSearchParams();

  if (keyword) {
    searchParams.set('k', keyword);
  }

  if (location) {
    searchParams.set('l', location);
  }

  if (keywordSlug && locationSlug) {
    return `${NAUKRI_BASE_URL}/${keywordSlug}-jobs-in-${locationSlug}?${searchParams.toString()}`;
  }

  if (keywordSlug) {
    return `${NAUKRI_BASE_URL}/${keywordSlug}-jobs?${searchParams.toString()}`;
  }

  if (locationSlug) {
    return `${NAUKRI_BASE_URL}/jobs-in-${locationSlug}?${searchParams.toString()}`;
  }

  return `${NAUKRI_BASE_URL}/jobs`;
};

const buildNaukriHeaders = (searchContext = {}) => ({
  appid: '109',
  systemid: '109',
  clientid: 'd3skt0p',
  accept: 'application/json',
  'accept-language': 'en-US,en;q=0.9',
  referer: buildNaukriReferer(searchContext),
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
});

const buildSearchPlans = (criteria = {}) => {
  const roles = toList(criteria.title).slice(0, 3);
  const locations = toList(criteria.location).slice(0, 4);
  const searchRoles = roles.length > 0 ? roles : ['software developer'];
  const concreteLocations = locations.filter(
    (location) => !/remote|hybrid|anywhere/i.test(String(location || ''))
  );
  const prioritizedLocations = concreteLocations.length > 0 ? concreteLocations : locations;
  const plans = [];

  for (const role of searchRoles.slice(0, 2)) {
    for (const location of prioritizedLocations.slice(0, 2)) {
      plans.push({
        keyword: role,
        location,
      });
    }

    plans.push({
      keyword: role,
      location: '',
    });
  }

  if (locations.some((location) => /remote/i.test(String(location)))) {
    for (const role of searchRoles.slice(0, 2)) {
      plans.push({
        keyword: role,
        location: 'Remote',
      });
    }
  }

  return plans.filter(
    (plan, index, array) =>
      array.findIndex(
        (candidate) => candidate.keyword === plan.keyword && candidate.location === plan.location
      ) === index
  );
};

const buildNaukriJobPayload = (job = {}, detailJob = null, searchContext = {}) => {
  const sourceJob = detailJob || job;
  const fullDescription = stripHtml(sourceJob.jobDesc || job.jobDesc || job.tupleDesc);
  const { responsibilities, qualifications } = splitBulletSections(sourceJob.jobDesc || job.jobDesc);
  const derivedLocations = extractLocationCandidates(sourceJob.cityfield || job.cityfield);
  const fallbackLocations = toList(searchContext.location);
  const locationCandidates = derivedLocations.length > 0 ? derivedLocations : fallbackLocations;
  const locationCity = locationCandidates.find((location) => !/remote/i.test(location)) || null;
  const workMode = inferWorkMode(sourceJob, locationCandidates);

  return {
    title: normalizeWhitespace(sourceJob.post || job.post || 'Untitled role'),
    company: normalizeWhitespace(sourceJob.companyName || sourceJob.CONTCOM || job.companyName || 'Unknown company'),
    description: fullDescription,
    responsibilities,
    qualifications,
    locationCity,
    locationState: null,
    locationCountry: 'India',
    jobType: normalizeWhitespace(sourceJob.employmentType || job.employmentType || ''),
    workMode,
    salaryMin: parsePositiveNumber(sourceJob.minSal || job.minSal),
    salaryMax: parsePositiveNumber(sourceJob.maxSal || job.maxSal),
    salaryCurrency: toCurrencyCode(sourceJob.currencySal || job.currencySal),
    experienceMin: parseNonNegativeNumber(sourceJob.minExp || job.minExp),
    experienceMax: parseNonNegativeNumber(sourceJob.maxExp || job.maxExp),
    level: buildLevel(sourceJob),
    skills: extractSkills(sourceJob.keywords || job.keywords),
    companyWebsite: normalizeWhitespace(sourceJob.website || job.website || '') || null,
    officialEmail: null,
    hrEmail: null,
    contactPerson: null,
    postedDate: sourceJob.addDate ? new Date(sourceJob.addDate) : null,
    expiryDate: null,
    source: 'Naukri',
    sourceUrl:
      normalizeWhitespace(sourceJob.staticUrl || sourceJob.urlStr || job.staticUrl || job.urlStr || '') ||
      null,
    externalJobId: String(sourceJob.jobId || job.jobId || ''),
  };
};

class JobScrapingService {
  async fetchJson(url, searchContext = {}) {
    const response = await fetch(url, {
      headers: buildNaukriHeaders(searchContext),
    });

    if (response.status === 406) {
      const payload = await response.json().catch(() => null);
      const reason = payload?.message || 'recaptcha required';
      const error = new Error(`Naukri blocked the live request: ${reason}`);
      error.status = response.status;
      throw error;
    }

    if (!response.ok) {
      throw new Error(`Naukri request failed with status ${response.status}`);
    }

    return response.json();
  }

  async fetchNaukriSearchPage(searchContext, pageNo = 1) {
    const searchUrl = new URL(NAUKRI_SEARCH_ENDPOINT);
    searchUrl.searchParams.set('noOfResults', String(SEARCH_PAGE_SIZE));
    searchUrl.searchParams.set('urlType', 'search_by_keyword');
    searchUrl.searchParams.set('searchType', 'adv');
    searchUrl.searchParams.set('keyword', searchContext.keyword || '');
    searchUrl.searchParams.set('xt', 'catsrch');
    searchUrl.searchParams.set('src', 'jobsearchDesk');
    searchUrl.searchParams.set('pageNo', String(pageNo));

    if (searchContext.location) {
      searchUrl.searchParams.set('location', searchContext.location);
    }

    return this.fetchJson(searchUrl, searchContext);
  }

  async fetchNaukriJobDetail(jobId, searchContext = {}) {
    return this.fetchJson(NAUKRI_DETAIL_ENDPOINT(jobId), searchContext);
  }

  /**
   * Scrape jobs from Naukri
   * @param {Object} criteria - Search criteria
   * @param {Object} options - Scrape options
   * @returns {Promise<Object>} Scrape result
   */
  async scrapeNaukri(criteria = {}, options = {}) {
    const maxResults = Number(options.maxResults || 40);
    const detailFetchCount = Number(options.detailFetchCount || 5);
    const maxPagesPerPlan = Number(options.maxPagesPerPlan || 2);
    const searchPlans = buildSearchPlans(criteria);
    const collectedJobs = [];
    const seenExternalIds = new Set();

    try {
      console.log('Scraping Naukri with criteria:', criteria);

      for (const plan of searchPlans) {
        for (let pageNo = 1; pageNo <= maxPagesPerPlan; pageNo += 1) {
          const payload = await this.fetchNaukriSearchPage(plan, pageNo);
          const items = Array.isArray(payload?.list) ? payload.list : [];

          if (items.length === 0) {
            break;
          }

          for (const item of items) {
            const externalJobId = String(item.jobId || '');
            if (!externalJobId || seenExternalIds.has(externalJobId)) {
              continue;
            }

            seenExternalIds.add(externalJobId);
            collectedJobs.push({
              item,
              plan,
            });

            if (collectedJobs.length >= maxResults) {
              break;
            }
          }

          if (collectedJobs.length >= maxResults) {
            break;
          }
        }

        if (collectedJobs.length >= maxResults) {
          break;
        }
      }

      const detailTargets = collectedJobs.slice(0, detailFetchCount);
      const detailResults = await Promise.allSettled(
        detailTargets.map(({ item, plan }) => this.fetchNaukriJobDetail(item.jobId, plan))
      );
      const detailByJobId = new Map();

      detailResults.forEach((result, index) => {
        if (result.status !== 'fulfilled') {
          return;
        }

        const jobId = String(detailTargets[index]?.item?.jobId || '');
        const detailJob = result.value?.job;
        if (jobId && detailJob) {
          detailByJobId.set(jobId, detailJob);
        }
      });

      const persistedJobs = [];
      for (const { item, plan } of collectedJobs) {
        const detailJob = detailByJobId.get(String(item.jobId)) || null;
        const payload = buildNaukriJobPayload(item, detailJob, plan);
        if (!payload.externalJobId || !payload.title || !payload.company) {
          continue;
        }

        persistedJobs.push(await upsertExternalJob(payload));
      }

      return {
        source: 'Naukri',
        jobs: persistedJobs,
        liveCount: persistedJobs.length,
        searchPlans,
        detailHydratedCount: detailByJobId.size,
      };
    } catch (error) {
      console.error('Naukri scraping error:', error);
      throw new Error(`Failed to fetch live Naukri jobs: ${error.message}`);
    }
  }

  async refreshNaukriJobDetails(job) {
    if (!job?.jobId) {
      return job;
    }

    try {
      const detailResponse = await this.fetchNaukriJobDetail(job.jobId, {
        keyword: job.title,
        location: job.location?.city || job.workMode || '',
      });
      const payload = buildNaukriJobPayload(
        {
          jobId: job.jobId,
          post: job.title,
          companyName: job.company,
          jobDesc: job.description,
          keywords: Array.isArray(job.skills) ? job.skills.join(', ') : '',
          cityfield: [job.location?.city, job.location?.state, job.location?.country].filter(Boolean).join(', '),
          employmentType: job.jobType,
          urlStr: job.sourceUrl,
          website: job.companyWebsite,
          minSal: job.salary?.min,
          maxSal: job.salary?.max,
          currencySal: job.salary?.currency,
          minExp: job.experienceRequired?.min,
          maxExp: job.experienceRequired?.max,
        },
        detailResponse?.job || null,
        {
          keyword: job.title,
          location: job.location?.city || job.workMode || '',
        }
      );

      return upsertExternalJob(payload);
    } catch (error) {
      console.error(`Naukri detail refresh failed for job ${job.jobId}:`, error.message);
      return job;
    }
  }

  /**
   * Scrape jobs from LinkedIn
   * @param {Object} criteria - Search criteria
   * @returns {Promise<Array>} Array of job listings
   */
  async scrapeLinkedIn(criteria) {
    try {
      console.log('Scraping LinkedIn with criteria:', criteria);
      return [];
    } catch (error) {
      console.error('LinkedIn scraping error:', error);
      throw new Error('Failed to scrape LinkedIn');
    }
  }

  /**
   * Scrape jobs from company websites
   * @param {Array} companyUrls - Array of company job portal URLs
   * @returns {Promise<Array>} Array of job listings
   */
  async scrapeCompanyWebsites(companyUrls) {
    try {
      console.log('Scraping company websites');
      return [];
    } catch (error) {
      console.error('Company website scraping error:', error);
      throw new Error('Failed to scrape company websites');
    }
  }

  /**
   * Start background job scraping
   * @param {String} userId - User ID
   * @param {Object} preferences - User job preferences
   */
  async startAutoScraping(userId, preferences) {
    try {
      console.log('Starting auto scraping for user:', userId);
      await this.scrapeNaukri(preferences || {}, {
        maxResults: 20,
        detailFetchCount: 3,
        maxPagesPerPlan: 1,
      });
    } catch (error) {
      console.error('Auto scraping error:', error);
      throw error;
    }
  }
}

export default new JobScrapingService();
