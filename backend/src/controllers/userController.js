/**
 * User Controller
 * Handles user profile operations
 */

import User from '../models/User.js';
import userService from '../services/userService.js';

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password').populate('experiences');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const profileCompletion = userService.validateProfileCompletion(user);

    res.json({
      user,
      profileCompletion,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, location, bio, website, linkedInProfile } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (location) user.location = location;
    if (bio) user.bio = bio;
    if (website) user.website = website;
    if (linkedInProfile) user.linkedInProfile = linkedInProfile;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user,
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

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // TODO: Save file to storage and get URL
    user.photoUrl = `/uploads/${req.file.filename}`;
    await user.save();

    res.json({
      message: 'Photo uploaded successfully',
      photoUrl: user.photoUrl,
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

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // TODO: Save file to storage
    const cv = {
      fileName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
    };

    user.cvs.push(cv);
    await user.save();

    res.json({
      message: 'CV uploaded successfully',
      cv,
    });
  } catch (error) {
    console.error('Upload CV error:', error);
    res.status(500).json({ error: 'Failed to upload CV' });
  }
};

export const updateJobPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validate preferences
    userService.validateJobPreferences(req.body);

    user.jobPreferences = req.body;
    await user.save();

    res.json({
      message: 'Job preferences updated successfully',
      preferences: user.jobPreferences,
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: error.message || 'Failed to update preferences' });
  }
};

export const addExperience = async (req, res) => {
  try {
    // TODO: Implement experience creation
    res.json({ message: 'Experience added' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add experience' });
  }
};

export const addSkill = async (req, res) => {
  try {
    const { skillName, proficiency, yearsOfExperience } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.skills.push({
      skillName,
      proficiency,
      yearsOfExperience,
    });

    await user.save();

    res.json({
      message: 'Skill added successfully',
      skills: user.skills,
    });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({ error: 'Failed to add skill' });
  }
};
