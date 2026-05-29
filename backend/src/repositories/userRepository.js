import { query } from '../config/database.js';
import {
  mapUserRow,
  parseJsonField,
  stringifyJsonField,
} from './serializers.js';

const userSelect = 'SELECT * FROM users';

const loadUserRowById = async (userId) => {
  const rows = await query(`${userSelect} WHERE id = ? LIMIT 1`, [userId]);
  return rows[0] || null;
};

export const findUserById = async (userId, options = {}) => {
  const row = await loadUserRowById(userId);
  return mapUserRow(row, options);
};

export const findUserByEmail = async (email, options = {}) => {
  const rows = await query(`${userSelect} WHERE email = ? LIMIT 1`, [email.toLowerCase()]);
  return mapUserRow(rows[0], options);
};

export const createUser = async ({ firstName, lastName, email, password, phone }) => {
  const result = await query(
    `
      INSERT INTO users (
        first_name,
        last_name,
        email,
        password,
        phone,
        experiences,
        skills,
        cvs,
        job_preferences,
        automation_settings
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      firstName,
      lastName,
      email.toLowerCase(),
      password,
      phone || null,
      stringifyJsonField([], []),
      stringifyJsonField([], []),
      stringifyJsonField([], []),
      stringifyJsonField(null, null),
      stringifyJsonField(
        {
          autoApply: false,
          maxApplicationsPerDay: 10,
          keywordFilters: [],
          excludeKeywords: [],
        },
        {}
      ),
    ]
  );

  return findUserById(result.insertId);
};

export const updateUserProfile = async (userId, updates) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentUser = mapUserRow(currentRow, { includePassword: true });
  const nextLocation = updates.location !== undefined ? updates.location : currentUser.location;
  const nextExperiences =
    updates.experiences !== undefined ? updates.experiences : currentUser.experiences;
  const nextSkills = updates.skills !== undefined ? updates.skills : currentUser.skills;

  await query(
    `
      UPDATE users
      SET
        first_name = ?,
        last_name = ?,
        phone = ?,
        location = ?,
        bio = ?,
        website = ?,
        linkedin_profile = ?,
        experiences = ?,
        skills = ?
      WHERE id = ?
    `,
    [
      updates.firstName ?? currentUser.firstName,
      updates.lastName ?? currentUser.lastName,
      updates.phone ?? currentUser.phone ?? null,
      stringifyJsonField(nextLocation, null),
      updates.bio ?? currentUser.bio ?? null,
      updates.website ?? currentUser.website ?? null,
      updates.linkedInProfile ?? currentUser.linkedInProfile ?? null,
      stringifyJsonField(nextExperiences, []),
      stringifyJsonField(nextSkills, []),
      userId,
    ]
  );

  return findUserById(userId);
};

export const updateUserPhoto = async (userId, photoUrl) => {
  await query('UPDATE users SET photo_url = ? WHERE id = ?', [photoUrl, userId]);
  return findUserById(userId);
};

export const appendUserCv = async (userId, cv) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentCvs = parseJsonField(currentRow.cvs, []);
  const nextCvs = [...currentCvs, cv];

  await query('UPDATE users SET cvs = ? WHERE id = ?', [stringifyJsonField(nextCvs, []), userId]);
  return findUserById(userId);
};

export const deleteUserCvAtIndex = async (userId, cvIndex) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentCvs = parseJsonField(currentRow.cvs, []);
  if (cvIndex < 0 || cvIndex >= currentCvs.length) {
    return false;
  }

  const nextCvs = currentCvs.filter((_, index) => index !== cvIndex);

  await query('UPDATE users SET cvs = ? WHERE id = ?', [stringifyJsonField(nextCvs, []), userId]);
  return findUserById(userId);
};

export const setUserJobPreferences = async (userId, preferences) => {
  await query('UPDATE users SET job_preferences = ? WHERE id = ?', [stringifyJsonField(preferences, null), userId]);
  return findUserById(userId);
};

export const setUserAutomationSettings = async (userId, automationSettings) => {
  await query('UPDATE users SET automation_settings = ? WHERE id = ?', [
    stringifyJsonField(automationSettings, {}),
    userId,
  ]);
  return findUserById(userId);
};

export const appendUserSkill = async (userId, skill) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentSkills = parseJsonField(currentRow.skills, []);
  const nextSkills = [...currentSkills, skill];

  await query('UPDATE users SET skills = ? WHERE id = ?', [stringifyJsonField(nextSkills, []), userId]);
  return findUserById(userId);
};

export const updateUserSkillAtIndex = async (userId, skillIndex, skill) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentSkills = parseJsonField(currentRow.skills, []);
  if (skillIndex < 0 || skillIndex >= currentSkills.length) {
    return false;
  }

  const nextSkills = currentSkills.map((currentSkill, index) =>
    index === skillIndex ? { ...currentSkill, ...skill } : currentSkill
  );

  await query('UPDATE users SET skills = ? WHERE id = ?', [stringifyJsonField(nextSkills, []), userId]);
  return findUserById(userId);
};

export const deleteUserSkillAtIndex = async (userId, skillIndex) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentSkills = parseJsonField(currentRow.skills, []);
  if (skillIndex < 0 || skillIndex >= currentSkills.length) {
    return false;
  }

  const nextSkills = currentSkills.filter((_, index) => index !== skillIndex);

  await query('UPDATE users SET skills = ? WHERE id = ?', [stringifyJsonField(nextSkills, []), userId]);
  return findUserById(userId);
};

export const appendUserExperience = async (userId, experience) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentExperiences = parseJsonField(currentRow.experiences, []);
  const nextExperiences = [...currentExperiences, experience];

  await query('UPDATE users SET experiences = ? WHERE id = ?', [stringifyJsonField(nextExperiences, []), userId]);
  return findUserById(userId);
};

export const updateUserExperienceAtIndex = async (userId, experienceIndex, experience) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentExperiences = parseJsonField(currentRow.experiences, []);
  if (experienceIndex < 0 || experienceIndex >= currentExperiences.length) {
    return false;
  }

  const nextExperiences = currentExperiences.map((currentExperience, index) =>
    index === experienceIndex ? { ...currentExperience, ...experience } : currentExperience
  );

  await query('UPDATE users SET experiences = ? WHERE id = ?', [
    stringifyJsonField(nextExperiences, []),
    userId,
  ]);
  return findUserById(userId);
};

export const deleteUserExperienceAtIndex = async (userId, experienceIndex) => {
  const currentRow = await loadUserRowById(userId);
  if (!currentRow) {
    return null;
  }

  const currentExperiences = parseJsonField(currentRow.experiences, []);
  if (experienceIndex < 0 || experienceIndex >= currentExperiences.length) {
    return false;
  }

  const nextExperiences = currentExperiences.filter((_, index) => index !== experienceIndex);

  await query('UPDATE users SET experiences = ? WHERE id = ?', [
    stringifyJsonField(nextExperiences, []),
    userId,
  ]);
  return findUserById(userId);
};
