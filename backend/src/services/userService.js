/**
 * User Service
 * Handles user profile management and validation
 */

import bcrypt from 'bcryptjs';

class UserService {
  /**
   * Hash password
   * @param {String} password - Plain password
   * @returns {Promise<String>} Hashed password
   */
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Compare password with hash
   * @param {String} password - Plain password
   * @param {String} hash - Hashed password
   * @returns {Promise<Boolean>}
   */
  async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate user profile completion
   * @param {Object} user - User object
   * @returns {Object} Validation result
   */
  validateProfileCompletion(user) {
    const requiredFields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'location',
    ];

    const missingFields = requiredFields.filter(
      (field) => !user[field]
    );

    const completionPercentage = ((requiredFields.length - missingFields.length) / requiredFields.length) * 100;

    return {
      isComplete: missingFields.length === 0,
      completionPercentage: Math.round(completionPercentage),
      missingFields,
    };
  }

  /**
   * Validate job preferences
   * @param {Object} preferences - Job preferences
   * @returns {Boolean} Valid or not
   */
  validateJobPreferences(preferences) {
    const { preferredRoles, preferredLocations, minSalary, maxSalary } = preferences;

    if (!preferredRoles || preferredRoles.length === 0) {
      throw new Error('At least one preferred role is required');
    }

    if (!preferredLocations || preferredLocations.length === 0) {
      throw new Error('At least one preferred location is required');
    }

    if (minSalary && maxSalary && minSalary > maxSalary) {
      throw new Error('Minimum salary cannot be greater than maximum salary');
    }

    return true;
  }

  /**
   * Validate automation settings
   * @param {Object} settings - Automation settings
   * @returns {Boolean} Valid or not
   */
  validateAutomationSettings(settings) {
    const { maxApplicationsPerDay, keywordFilters, excludeKeywords } = settings;

    if (
      maxApplicationsPerDay !== undefined &&
      (!Number.isFinite(Number(maxApplicationsPerDay)) || Number(maxApplicationsPerDay) < 1)
    ) {
      throw new Error('Max applications per day must be at least 1');
    }

    if (keywordFilters && !Array.isArray(keywordFilters)) {
      throw new Error('Keyword filters must be an array');
    }

    if (excludeKeywords && !Array.isArray(excludeKeywords)) {
      throw new Error('Exclude keywords must be an array');
    }

    return true;
  }
}

export default new UserService();
