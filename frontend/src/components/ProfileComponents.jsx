import React, { useEffect, useId, useState } from 'react';
import { Button, Card, Input, Spinner } from './common/UI';

/**
 * Profile Form Component
 */
export const ProfileForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    firstName: initialData.firstName || '',
    lastName: initialData.lastName || '',
    email: initialData.email || '',
    phone: initialData.phone || '',
    bio: initialData.bio || '',
    website: initialData.website || '',
    linkedInProfile: initialData.linkedInProfile || '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData({
      firstName: initialData.firstName || '',
      lastName: initialData.lastName || '',
      email: initialData.email || '',
      phone: initialData.phone || '',
      bio: initialData.bio || '',
      website: initialData.website || '',
      linkedInProfile: initialData.linkedInProfile || '',
    });
  }, [
    initialData.bio,
    initialData.email,
    initialData.firstName,
    initialData.lastName,
    initialData.linkedInProfile,
    initialData.phone,
    initialData.website,
  ]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSubmit(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6">Personal Information</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            error={errors.firstName}
            required
          />
          <Input
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            error={errors.lastName}
            required
          />
        </div>

        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <Input
          label="Phone"
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          error={errors.phone}
          required
        />

        <Input
          label="Bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about yourself"
        />

        <Input
          label="Website"
          type="url"
          name="website"
          value={formData.website}
          onChange={handleChange}
          placeholder="https://yourwebsite.com"
        />

        <Input
          label="LinkedIn Profile"
          type="url"
          name="linkedInProfile"
          value={formData.linkedInProfile}
          onChange={handleChange}
          placeholder="https://linkedin.com/in/yourprofile"
        />

        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Saving...' : 'Save Profile'}
        </Button>
      </form>
    </Card>
  );
};

/**
 * File Upload Component
 */
export const FileUpload = ({
  label,
  accept,
  onFileSelect,
  loading = false,
  description = 'Files upload automatically after you choose them.',
}) => {
  const [fileName, setFileName] = useState('');
  const inputId = useId();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file);
    }
  };

  return (
    <Card>
      <h3 className="text-lg font-bold mb-4">{label}</h3>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          id={inputId}
        />
        <label htmlFor={inputId} className="cursor-pointer">
          <div className="text-gray-600">
            <p className="mb-2">Choose a file to upload</p>
            <p className="text-sm text-gray-500">{fileName || 'No file selected'}</p>
            <p className="text-xs text-gray-400 mt-2">{description}</p>
          </div>
        </label>
        {loading && (
          <div className="mt-4 flex justify-center">
            <Spinner size="sm" />
          </div>
        )}
      </div>
    </Card>
  );
};

/**
 * Skills List Component
 */
export const SkillsList = ({ skills = [], onAdd, onRemove, loading = false }) => {
  const [newSkill, setNewSkill] = useState({
    skillName: '',
    proficiency: 'Intermediate',
    yearsOfExperience: 0,
  });
  const [showForm, setShowForm] = useState(false);

  const handleAddSkill = () => {
    if (newSkill.skillName.trim()) {
      onAdd(newSkill);
      setNewSkill({ skillName: '', proficiency: 'Intermediate', yearsOfExperience: 0 });
      setShowForm(false);
    }
  };

  return (
    <Card>
      <h3 className="text-lg font-bold mb-4">Technical Skills</h3>

      <div className="space-y-2 mb-4">
        {skills.map((skill, index) => (
          <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
            <div>
              <p className="font-semibold">{skill.skillName}</p>
              <p className="text-sm text-gray-600">
                {skill.proficiency} • {skill.yearsOfExperience} years
              </p>
            </div>
            {onRemove && (
              <button
                onClick={() => onRemove(index)}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      {showForm && (
        <div className="space-y-3 mb-4 border-t pt-4">
          <Input
            label="Skill Name"
            value={newSkill.skillName}
            onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })}
            placeholder="e.g., React, JavaScript"
          />
          <div>
            <label className="block font-semibold text-gray-700 mb-2">Proficiency Level</label>
            <select
              value={newSkill.proficiency}
              onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>Expert</option>
            </select>
          </div>
          <Input
            label="Years of Experience"
            type="number"
            value={newSkill.yearsOfExperience}
            onChange={(e) => setNewSkill({ ...newSkill, yearsOfExperience: Number(e.target.value) })}
            min="0"
          />
          <div className="flex gap-2">
            <Button variant="success" size="sm" onClick={handleAddSkill} disabled={loading}>
              Add Skill
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {!showForm && (
        <Button variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-full">
          + Add Skill
        </Button>
      )}
    </Card>
  );
};
