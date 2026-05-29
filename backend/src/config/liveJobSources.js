const defaultLiveJobSources = [
  {
    provider: 'greenhouse',
    boardToken: 'guidepoint',
    companyName: 'Guidepoint',
    companyWebsite: 'https://job-boards.greenhouse.io/guidepoint',
    sourceLabel: 'Greenhouse:Guidepoint',
  },
  {
    provider: 'greenhouse',
    boardToken: 'techholding',
    companyName: 'Tech Holding',
    companyWebsite: 'https://job-boards.greenhouse.io/techholding',
    sourceLabel: 'Greenhouse:Tech Holding',
  },
  {
    provider: 'greenhouse',
    boardToken: 'zetaglobal',
    companyName: 'Zeta Global',
    companyWebsite: 'https://job-boards.greenhouse.io/zetaglobal',
    sourceLabel: 'Greenhouse:Zeta Global',
  },
  {
    provider: 'greenhouse',
    boardToken: 'supplyhouse',
    companyName: 'SupplyHouse.com',
    companyWebsite: 'https://job-boards.greenhouse.io/supplyhouse',
    sourceLabel: 'Greenhouse:SupplyHouse.com',
  },
  {
    provider: 'greenhouse',
    boardToken: 'gatherai',
    companyName: 'Gather AI',
    companyWebsite: 'https://job-boards.greenhouse.io/gatherai',
    sourceLabel: 'Greenhouse:Gather AI',
  },
  {
    provider: 'greenhouse',
    boardToken: 'eudia',
    companyName: 'Eudia',
    companyWebsite: 'https://job-boards.greenhouse.io/eudia',
    sourceLabel: 'Greenhouse:Eudia',
  },
  {
    provider: 'greenhouse',
    boardToken: 'olivai',
    companyName: 'Oliv AI',
    companyWebsite: 'https://job-boards.greenhouse.io/olivai',
    sourceLabel: 'Greenhouse:Oliv AI',
  },
  {
    provider: 'greenhouse',
    boardToken: 'bitgo',
    companyName: 'BitGo',
    companyWebsite: 'https://job-boards.greenhouse.io/bitgo',
    sourceLabel: 'Greenhouse:BitGo',
  },
  {
    provider: 'greenhouse',
    boardToken: '6sense',
    companyName: '6sense',
    companyWebsite: 'https://job-boards.greenhouse.io/6sense',
    sourceLabel: 'Greenhouse:6sense',
  },
  {
    provider: 'greenhouse',
    boardToken: 'celonis',
    companyName: 'Celonis',
    companyWebsite: 'https://job-boards.greenhouse.io/celonis',
    sourceLabel: 'Greenhouse:Celonis',
  },
  {
    provider: 'lever',
    site: 'Onehouse',
    companyName: 'Onehouse',
    companyWebsite: 'https://jobs.lever.co/Onehouse',
    sourceLabel: 'Lever:Onehouse',
  },
  {
    provider: 'lever',
    site: 'dozee',
    companyName: 'Dozee',
    companyWebsite: 'https://jobs.lever.co/dozee',
    sourceLabel: 'Lever:Dozee',
  },
  {
    provider: 'lever',
    site: 'mistral',
    companyName: 'Mistral AI',
    companyWebsite: 'https://jobs.lever.co/mistral',
    sourceLabel: 'Lever:Mistral AI',
  },
];

const normalizeSourceConfig = (entry) => {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const provider = String(entry.provider || '').toLowerCase().trim();
  if (provider === 'greenhouse' && entry.boardToken) {
    return {
      provider,
      boardToken: String(entry.boardToken).trim(),
      companyName: entry.companyName ? String(entry.companyName).trim() : String(entry.boardToken).trim(),
      companyWebsite: entry.companyWebsite ? String(entry.companyWebsite).trim() : null,
      sourceLabel:
        entry.sourceLabel?.trim() || `Greenhouse:${entry.companyName || String(entry.boardToken).trim()}`,
    };
  }

  if (provider === 'lever' && entry.site) {
    return {
      provider,
      site: String(entry.site).trim(),
      companyName: entry.companyName ? String(entry.companyName).trim() : String(entry.site).trim(),
      companyWebsite: entry.companyWebsite ? String(entry.companyWebsite).trim() : null,
      sourceLabel:
        entry.sourceLabel?.trim() || `Lever:${entry.companyName || String(entry.site).trim()}`,
      region: entry.region === 'eu' ? 'eu' : 'global',
    };
  }

  return null;
};

export const getLiveJobSources = () => {
  if (!process.env.LIVE_JOB_SOURCES?.trim()) {
    return defaultLiveJobSources;
  }

  try {
    const parsed = JSON.parse(process.env.LIVE_JOB_SOURCES);
    if (!Array.isArray(parsed)) {
      return defaultLiveJobSources;
    }

    const normalized = parsed.map(normalizeSourceConfig).filter(Boolean);
    return normalized.length > 0 ? normalized : defaultLiveJobSources;
  } catch (error) {
    console.error('Failed to parse LIVE_JOB_SOURCES, using defaults:', error.message);
    return defaultLiveJobSources;
  }
};
