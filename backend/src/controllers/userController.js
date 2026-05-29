/**
 * User Controller
 * Handles user profile operations
 */

import {
  appendUserCv,
  appendUserExperience,
  appendUserSkill,
  deleteUserCvAtIndex,
  deleteUserExperienceAtIndex,
  deleteUserSkillAtIndex,
  findUserById,
  setUserAutomationSettings,
  setUserJobPreferences,
  updateUserExperienceAtIndex,
  updateUserPhoto,
  updateUserSkillAtIndex,
  updateUserProfile as persistUserProfile,
} from '../repositories/userRepository.js';
import {
  buildAutofillMessage,
  mergeProfileFromCv,
  parseCvFile,
  summarizeAutofill,
} from '../services/cvParsingService.js';
import userService from '../services/userService.js';

const enrichUserProfile = (user) => {
  if (!user) {
    return null;
  }

  const profileCompletion = userService.validateProfileCompletion(user);
  return {
    ...user,
    profileCompletion,
  };
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userWithProfileCompletion = enrichUserProfile(user);

    res.json({
      user: userWithProfileCompletion,
      profileCompletion: userWithProfileCompletion.profileCompletion,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, location, bio, website, linkedInProfile } = req.body;

    const user = await persistUserProfile(req.userId, {
      firstName,
      lastName,
      phone,
      location,
      bio,
      website,
      linkedInProfile,
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: enrichUserProfile(user),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const user = await updateUserPhoto(req.userId, `/api/uploads/${req.file.filename}`);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Photo uploaded successfully',
      photoUrl: user.photoUrl,
      user: enrichUserProfile(user),
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

export const uploadCV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const existingUser = await findUserById(req.userId);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const cv = {
      fileName: req.file.originalname,
      url: `/api/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
    };

    const userWithCv = await appendUserCv(req.userId, cv);
    const fileLooksSupported = /\.(pdf|docx?)$/i.test(req.file.originalname);
    let supportedAutofill = fileLooksSupported;
    let autofill = {
      applied: false,
      fieldsUpdated: [],
      skillsAdded: 0,
      experiencesAdded: 0,
    };
    let finalUser = userWithCv;

    try {
      const parsedCv = await parseCvFile({
        filePath: req.file.path,
        originalName: req.file.originalname,
      });

      supportedAutofill = parsedCv.supportedAutofill;

      if (parsedCv.parsedProfile && userWithCv) {
        const mergedProfile = mergeProfileFromCv(userWithCv, parsedCv.parsedProfile);
        autofill = summarizeAutofill(userWithCv, mergedProfile);

        if (autofill.applied) {
          finalUser = await persistUserProfile(req.userId, {
            firstName: mergedProfile.firstName,
            lastName: mergedProfile.lastName,
            phone: mergedProfile.phone,
            location: mergedProfile.location,
            bio: mergedProfile.bio,
            website: mergedProfile.website,
            linkedInProfile: mergedProfile.linkedInProfile,
            experiences: mergedProfile.experiences,
            skills: mergedProfile.skills,
          });
        }
      }
    } catch (parseError) {
      console.error('CV autofill parse error:', parseError);
    }

    const enrichedUser = enrichUserProfile(finalUser);

    res.json({
      message: buildAutofillMessage(autofill, supportedAutofill),
      cv,
      cvs: enrichedUser?.cvs || [cv],
      user: enrichedUser,
      autofill,
    });
  } catch (error) {
    console.error('Upload CV error:', error);
    res.status(500).json({ error: 'Failed to upload CV' });
  }
};

export const deleteCV = async (req, res) => {
  try {
    const cvIndex = Number(req.params.index);

    if (!Number.isInteger(cvIndex) || cvIndex < 0) {
      return res.status(400).json({ error: 'Invalid CV index' });
    }

    const user = await deleteUserCvAtIndex(req.userId, cvIndex);
    if (user === null) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user === false) {
      return res.status(404).json({ error: 'CV not found' });
    }

    res.json({
      message: 'CV deleted successfully',
      cvs: user.cvs,
      user: enrichUserProfile(user),
    });
  } catch (error) {
    console.error('Delete CV error:', error);
    res.status(500).json({ error: 'Failed to delete CV' });
  }
};

export const updateJobPreferences = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    userService.validateJobPreferences(req.body);

    const updatedUser = await setUserJobPreferences(req.userId, req.body);

    res.json({
      message: 'Job preferences updated successfully',
      preferences: updatedUser.jobPreferences,
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: error.message || 'Failed to update preferences' });
  }
};

export const updateAutomationSettings = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    userService.validateAutomationSettings(req.body);

    const nextAutomationSettings = {
      autoApply: Boolean(req.body.autoApply),
      maxApplicationsPerDay: Number(req.body.maxApplicationsPerDay || 10),
      keywordFilters: Array.isArray(req.body.keywordFilters) ? req.body.keywordFilters : [],
      excludeKeywords: Array.isArray(req.body.excludeKeywords) ? req.body.excludeKeywords : [],
    };

    const updatedUser = await setUserAutomationSettings(req.userId, nextAutomationSettings);

    res.json({
      message: 'Automation settings updated successfully',
      automationSettings: updatedUser.automationSettings,
    });
  } catch (error) {
    console.error('Update automation settings error:', error);
    res.status(500).json({ error: error.message || 'Failed to update automation settings' });
  }
};

export const addExperience = async (req, res) => {
  try {
    const experience = {
      company: req.body.company || '',
      role: req.body.role || '',
      startDate: req.body.startDate || null,
      endDate: req.body.endDate || null,
      currentlyWorking: Boolean(req.body.currentlyWorking),
      description: req.body.description || '',
    };

    const user = await appendUserExperience(req.userId, experience);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Experience added successfully',
      experiences: user.experiences,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add experience' });
  }
};

export const updateExperience = async (req, res) => {
  try {
    const experienceIndex = Number(req.params.index);

    if (!Number.isInteger(experienceIndex) || experienceIndex < 0) {
      return res.status(400).json({ error: 'Invalid experience index' });
    }

    const experience = {
      company: req.body.company || '',
      role: req.body.role || '',
      startDate: req.body.startDate || null,
      endDate: req.body.endDate || null,
      currentlyWorking: Boolean(req.body.currentlyWorking),
      description: req.body.description || '',
    };

    const user = await updateUserExperienceAtIndex(req.userId, experienceIndex, experience);
    if (user === null) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user === false) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    res.json({
      message: 'Experience updated successfully',
      experiences: user.experiences,
    });
  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({ error: 'Failed to update experience' });
  }
};

export const deleteExperience = async (req, res) => {
  try {
    const experienceIndex = Number(req.params.index);

    if (!Number.isInteger(experienceIndex) || experienceIndex < 0) {
      return res.status(400).json({ error: 'Invalid experience index' });
    }

    const user = await deleteUserExperienceAtIndex(req.userId, experienceIndex);
    if (user === null) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user === false) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    res.json({
      message: 'Experience deleted successfully',
      experiences: user.experiences,
    });
  } catch (error) {
    console.error('Delete experience error:', error);
    res.status(500).json({ error: 'Failed to delete experience' });
  }
};

export const addSkill = async (req, res) => {
  try {
    const { skillName, proficiency, yearsOfExperience } = req.body;

    const user = await appendUserSkill(req.userId, {
      skillName,
      proficiency,
      yearsOfExperience,
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Skill added successfully',
      skills: user.skills,
    });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({ error: 'Failed to add skill' });
  }
};

export const updateSkill = async (req, res) => {
  try {
    const skillIndex = Number(req.params.index);

    if (!Number.isInteger(skillIndex) || skillIndex < 0) {
      return res.status(400).json({ error: 'Invalid skill index' });
    }

    const { skillName, proficiency, yearsOfExperience } = req.body;

    const user = await updateUserSkillAtIndex(req.userId, skillIndex, {
      skillName,
      proficiency,
      yearsOfExperience,
    });

    if (user === null) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user === false) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    res.json({
      message: 'Skill updated successfully',
      skills: user.skills,
    });
  } catch (error) {
    console.error('Update skill error:', error);
    res.status(500).json({ error: 'Failed to update skill' });
  }
};

export const deleteSkill = async (req, res) => {
  try {
    const skillIndex = Number(req.params.index);

    if (!Number.isInteger(skillIndex) || skillIndex < 0) {
      return res.status(400).json({ error: 'Invalid skill index' });
    }

    const user = await deleteUserSkillAtIndex(req.userId, skillIndex);
    if (user === null) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user === false) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    res.json({
      message: 'Skill deleted successfully',
      skills: user.skills,
    });
  } catch (error) {
    console.error('Delete skill error:', error);
    res.status(500).json({ error: 'Failed to delete skill' });
  }
};
