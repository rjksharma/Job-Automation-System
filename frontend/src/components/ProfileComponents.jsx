import React, { useEffect, useId, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Spinner,
  Textarea,
  Toggle,
} from './common/UI';
import { splitCommaSeparated } from '../utils/helpers.js';

const buildProfileFormData = (initialData = {}) => ({
  firstName: initialData.firstName || '',
  lastName: initialData.lastName || '',
  email: initialData.email || '',
  phone: initialData.phone || '',
  bio: initialData.bio || '',
  website: initialData.website || '',
  linkedInProfile: initialData.linkedInProfile || '',
  locationCity: initialData.location?.city || '',
  locationState: initialData.location?.state || '',
  locationCountry: initialData.location?.country || '',
});

const buildPreferenceFormData = (initialData = {}) => ({
  preferredRoles: (initialData.preferredRoles || []).join(', '),
  preferredLocations: (initialData.preferredLocations || []).join(', '),
  minSalary: initialData.minSalary || '',
  maxSalary: initialData.maxSalary || '',
  jobTypes: (initialData.jobTypes || []).join(', '),
  workModes: (initialData.workModes || []).join(', '),
  preferredSources: (initialData.preferredSources || []).join(', '),
  targetCompanies: (initialData.targetCompanies || []).join(', '),
});

const buildAutomationFormData = (initialData = {}) => ({
  autoApply: Boolean(initialData.autoApply),
  maxApplicationsPerDay: initialData.maxApplicationsPerDay || 10,
  keywordFilters: (initialData.keywordFilters || []).join(', '),
  excludeKeywords: (initialData.excludeKeywords || []).join(', '),
});

const buildSkillFormData = (initialData = {}) => ({
  skillName: initialData.skillName || '',
  proficiency: initialData.proficiency || 'Intermediate',
  yearsOfExperience: initialData.yearsOfExperience ?? 2,
});

const buildExperienceFormData = (initialData = {}) => ({
  company: initialData.company || '',
  role: initialData.role || '',
  startDate: initialData.startDate || '',
  endDate: initialData.endDate || '',
  currentlyWorking: Boolean(initialData.currentlyWorking),
  description: initialData.description || '',
});

const formatDateLabel = (value) => {
  if (!value) {
    return 'Present';
  }

  return new Date(value).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
};

export const ProfileForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState(buildProfileFormData(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(buildProfileFormData(initialData));
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!formData.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!formData.phone.trim()) nextErrors.phone = 'Phone is required';
    if (
      !formData.locationCity.trim() &&
      !formData.locationState.trim() &&
      !formData.locationCountry.trim()
    ) {
      nextErrors.locationCity = 'Add at least one location field';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const location = [formData.locationCity, formData.locationState, formData.locationCountry].some(Boolean)
      ? {
          city: formData.locationCity.trim(),
          state: formData.locationState.trim(),
          country: formData.locationCountry.trim(),
        }
      : null;

    onSubmit({
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      phone: formData.phone.trim(),
      bio: formData.bio.trim(),
      website: formData.website.trim(),
      linkedInProfile: formData.linkedInProfile.trim(),
      location,
    });
  };

  return (
    <Card
      title="Professional profile"
      subtitle="Keep your public details and application identity ready for every role."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="First name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            error={errors.firstName}
            required
          />
          <Input
            label="Last name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            error={errors.lastName}
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Primary email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled
            helper="Email comes from your account and stays locked here."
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
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Input
            label="City"
            name="locationCity"
            value={formData.locationCity}
            onChange={handleChange}
            error={errors.locationCity}
          />
          <Input
            label="State"
            name="locationState"
            value={formData.locationState}
            onChange={handleChange}
          />
          <Input
            label="Country"
            name="locationCountry"
            value={formData.locationCountry}
            onChange={handleChange}
          />
        </div>

        <Textarea
          label="About"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Summarize your background, impact, and the kind of role you want next."
          rows={4}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Portfolio or website"
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://yourportfolio.com"
          />
          <Input
            label="LinkedIn profile"
            type="url"
            name="linkedInProfile"
            value={formData.linkedInProfile}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/yourname"
          />
        </div>

        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving profile...' : 'Save profile'}
        </Button>
      </form>
    </Card>
  );
};

export const FileUpload = ({
  label,
  accept,
  onFileSelect,
  loading = false,
  description = 'Files upload right after you choose them.',
}) => {
  const [fileName, setFileName] = useState('');
  const inputId = useId();

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file);
    }
  };

  return (
    <Card>
      <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-[#0a66c2] hover:bg-[#0a66c2]/[0.04]">
        <h3 className="text-base font-semibold text-slate-900">{label}</h3>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <input id={inputId} type="file" accept={accept} onChange={handleFileChange} className="hidden" />
        <label htmlFor={inputId} className="mt-5 inline-flex cursor-pointer">
          <span className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
            Choose file
          </span>
        </label>
        <p className="mt-4 text-sm font-medium text-slate-700">{fileName || 'No file selected yet'}</p>
        {loading && <Spinner size="sm" className="mx-auto mt-4" />}
      </div>
    </Card>
  );
};

export const SkillsList = ({
  skills = [],
  onAdd,
  onUpdate,
  onDelete,
  loading = false,
}) => {
  const [skillForm, setSkillForm] = useState(buildSkillFormData());
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const resetSkillForm = () => {
    setSkillForm(buildSkillFormData());
    setShowForm(false);
    setEditingIndex(null);
  };

  const handleSaveSkill = () => {
    if (!skillForm.skillName.trim()) {
      return;
    }

    const payload = {
      skillName: skillForm.skillName.trim(),
      proficiency: skillForm.proficiency,
      yearsOfExperience: Number(skillForm.yearsOfExperience) || 0,
    };

    if (editingIndex !== null && onUpdate) {
      onUpdate(editingIndex, payload);
    } else {
      onAdd(payload);
    }

    resetSkillForm();
  };

  const handleEditSkill = (skill, index) => {
    setSkillForm(buildSkillFormData(skill));
    setEditingIndex(index);
    setShowForm(true);
  };

  return (
    <Card
      title="Technology stack"
      subtitle="Track the exact tools you want the system to use for matching and outreach."
      action={
        !showForm ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingIndex(null);
              setSkillForm(buildSkillFormData());
              setShowForm(true);
            }}
          >
            Add skill
          </Button>
        ) : null
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        {skills.length > 0 ? (
          skills.map((skill, index) => (
            <div
              key={`${skill.skillName}-${index}`}
              className="rounded-[22px] border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{skill.skillName}</p>
                  <p className="mt-2 text-sm text-slate-500">{skill.yearsOfExperience} years of experience</p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Badge tone="brand">{skill.proficiency}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => handleEditSkill(skill, index)}>
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      if (onDelete && window.confirm(`Delete skill "${skill.skillName}"?`)) {
                        onDelete(index);
                      }
                    }}
                    disabled={loading}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500 md:col-span-2">
            Add technologies like React, Node.js, Python, or AWS with years of experience to improve matching.
          </div>
        )}
      </div>

      {showForm && (
        <div className="mt-5 grid gap-4 rounded-[24px] border border-slate-200 bg-slate-50 p-5 md:grid-cols-3">
          <Input
            label="Skill"
            value={skillForm.skillName}
            onChange={(event) =>
              setSkillForm((current) => ({ ...current, skillName: event.target.value }))
            }
            placeholder="React"
          />
          <Select
            label="Level"
            value={skillForm.proficiency}
            onChange={(event) =>
              setSkillForm((current) => ({ ...current, proficiency: event.target.value }))
            }
            options={['Beginner', 'Intermediate', 'Advanced', 'Expert']}
          />
          <Input
            label="Years"
            type="number"
            min="0"
            value={skillForm.yearsOfExperience}
            onChange={(event) =>
              setSkillForm((current) => ({
                ...current,
                yearsOfExperience: event.target.value,
              }))
            }
          />
          <div className="flex gap-3 md:col-span-3">
            <Button variant="primary" size="sm" onClick={handleSaveSkill} disabled={loading}>
              {loading ? 'Saving...' : editingIndex !== null ? 'Update skill' : 'Save skill'}
            </Button>
            <Button variant="ghost" size="sm" onClick={resetSkillForm}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export const ExperienceList = ({
  experiences = [],
  onAdd,
  onUpdate,
  onDelete,
  loading = false,
}) => {
  const [formData, setFormData] = useState(buildExperienceFormData());
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const resetExperienceForm = () => {
    setFormData(buildExperienceFormData());
    setShowForm(false);
    setEditingIndex(null);
  };

  const handleSubmit = () => {
    if (!formData.company.trim() || !formData.role.trim() || !formData.startDate) {
      return;
    }

    const payload = {
      company: formData.company.trim(),
      role: formData.role.trim(),
      startDate: formData.startDate,
      endDate: formData.currentlyWorking ? null : formData.endDate || null,
      currentlyWorking: formData.currentlyWorking,
      description: formData.description.trim(),
    };

    if (editingIndex !== null && onUpdate) {
      onUpdate(editingIndex, payload);
    } else {
      onAdd(payload);
    }

    resetExperienceForm();
  };

  const handleEditExperience = (experience, index) => {
    setFormData(buildExperienceFormData(experience));
    setEditingIndex(index);
    setShowForm(true);
  };

  return (
    <Card
      title="Experience timeline"
      subtitle="Keep your work history ready for one-click applications and recruiter outreach."
      action={
        !showForm ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingIndex(null);
              setFormData(buildExperienceFormData());
              setShowForm(true);
            }}
          >
            Add experience
          </Button>
        ) : null
      }
    >
      <div className="space-y-4">
        {experiences.length > 0 ? (
          experiences.map((experience, index) => (
            <div
              key={`${experience.company}-${experience.role}-${index}`}
              className="rounded-[24px] border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{experience.role}</h3>
                  <p className="text-sm text-slate-600">{experience.company}</p>
                </div>
                <Badge tone="muted">
                  {formatDateLabel(experience.startDate)} -{' '}
                  {experience.currentlyWorking ? 'Present' : formatDateLabel(experience.endDate)}
                </Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEditExperience(experience, index)}>
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    if (onDelete && window.confirm(`Delete experience at ${experience.company}?`)) {
                      onDelete(index);
                    }
                  }}
                  disabled={loading}
                >
                  Delete
                </Button>
              </div>
              {experience.description && (
                <p className="mt-3 text-sm leading-6 text-slate-600">{experience.description}</p>
              )}
            </div>
          ))
        ) : (
          <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
            Add your latest roles so the system can target better seniority levels and tech-fit openings.
          </div>
        )}

        {showForm && (
          <div className="grid gap-4 rounded-[24px] border border-slate-200 bg-slate-50 p-5 md:grid-cols-2">
            <Input
              label="Company"
              value={formData.company}
              onChange={(event) =>
                setFormData((current) => ({ ...current, company: event.target.value }))
              }
            />
            <Input
              label="Role"
              value={formData.role}
              onChange={(event) =>
                setFormData((current) => ({ ...current, role: event.target.value }))
              }
            />
            <Input
              label="Start date"
              type="date"
              value={formData.startDate}
              onChange={(event) =>
                setFormData((current) => ({ ...current, startDate: event.target.value }))
              }
            />
            <Input
              label="End date"
              type="date"
              value={formData.endDate}
              onChange={(event) =>
                setFormData((current) => ({ ...current, endDate: event.target.value }))
              }
              disabled={formData.currentlyWorking}
            />
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 md:col-span-2">
              <input
                type="checkbox"
                checked={formData.currentlyWorking}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    currentlyWorking: event.target.checked,
                  }))
                }
              />
              I currently work here
            </label>
            <Textarea
              label="Key impact"
              value={formData.description}
              onChange={(event) =>
                setFormData((current) => ({ ...current, description: event.target.value }))
              }
              rows={4}
              className="md:col-span-2"
              placeholder="Built reusable React workflows, improved API performance, automated reporting, and so on."
            />
            <div className="flex gap-3 md:col-span-2">
              <Button variant="primary" size="sm" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Saving...' : editingIndex !== null ? 'Update experience' : 'Save experience'}
              </Button>
              <Button variant="ghost" size="sm" onClick={resetExperienceForm}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export const PreferencesForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState(buildPreferenceFormData(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(buildPreferenceFormData(initialData));
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (splitCommaSeparated(formData.preferredRoles).length === 0) {
      nextErrors.preferredRoles = 'Add at least one target role';
    }
    if (splitCommaSeparated(formData.preferredLocations).length === 0) {
      nextErrors.preferredLocations = 'Add at least one target location';
    }
    if (
      formData.minSalary &&
      formData.maxSalary &&
      Number(formData.minSalary) > Number(formData.maxSalary)
    ) {
      nextErrors.maxSalary = 'Max salary should be greater than min salary';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      preferredRoles: splitCommaSeparated(formData.preferredRoles),
      preferredLocations: splitCommaSeparated(formData.preferredLocations),
      minSalary: formData.minSalary ? Number(formData.minSalary) : null,
      maxSalary: formData.maxSalary ? Number(formData.maxSalary) : null,
      jobTypes: splitCommaSeparated(formData.jobTypes),
      workModes: splitCommaSeparated(formData.workModes),
      preferredSources: splitCommaSeparated(formData.preferredSources),
      targetCompanies: splitCommaSeparated(formData.targetCompanies),
    });
  };

  return (
    <Card
      title="Job preferences"
      subtitle="These filters shape search results and decide which openings are worth auto-applying to."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Preferred roles"
          name="preferredRoles"
          value={formData.preferredRoles}
          onChange={handleChange}
          error={errors.preferredRoles}
          placeholder="Frontend Engineer, React Developer, UI Engineer"
          helper="Separate values with commas."
        />
        <Input
          label="Preferred locations"
          name="preferredLocations"
          value={formData.preferredLocations}
          onChange={handleChange}
          error={errors.preferredLocations}
          placeholder="Bengaluru, Hyderabad, Remote"
          helper="Separate values with commas."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Minimum salary"
            type="number"
            name="minSalary"
            value={formData.minSalary}
            onChange={handleChange}
            placeholder="800000"
          />
          <Input
            label="Maximum salary"
            type="number"
            name="maxSalary"
            value={formData.maxSalary}
            onChange={handleChange}
            error={errors.maxSalary}
            placeholder="1800000"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Job types"
            name="jobTypes"
            value={formData.jobTypes}
            onChange={handleChange}
            placeholder="Full-time, Contract"
          />
          <Input
            label="Work modes"
            name="workModes"
            value={formData.workModes}
            onChange={handleChange}
            placeholder="Remote, Hybrid"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Preferred sources"
            name="preferredSources"
            value={formData.preferredSources}
            onChange={handleChange}
            placeholder="LinkedIn, Naukri, Careers page"
          />
          <Input
            label="Target companies"
            name="targetCompanies"
            value={formData.targetCompanies}
            onChange={handleChange}
            placeholder="Google, Razorpay, Atlassian"
          />
        </div>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving preferences...' : 'Save preferences'}
        </Button>
      </form>
    </Card>
  );
};

export const AutomationSettingsForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState(buildAutomationFormData(initialData));

  useEffect(() => {
    setFormData(buildAutomationFormData(initialData));
  }, [initialData]);

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      autoApply: formData.autoApply,
      maxApplicationsPerDay: Number(formData.maxApplicationsPerDay) || 10,
      keywordFilters: splitCommaSeparated(formData.keywordFilters),
      excludeKeywords: splitCommaSeparated(formData.excludeKeywords),
    });
  };

  return (
    <Card
      title="Automation controls"
      subtitle="Define how aggressively the system should queue applications and which jobs it should skip."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Toggle
          checked={formData.autoApply}
          onChange={(event) =>
            setFormData((current) => ({ ...current, autoApply: event.target.checked }))
          }
          label="Enable auto-apply"
          description="When enabled, matching jobs can be sent through the automation queue without manual review."
        />
        <Input
          label="Max applications per day"
          type="number"
          min="1"
          max="50"
          value={formData.maxApplicationsPerDay}
          onChange={(event) =>
            setFormData((current) => ({
              ...current,
              maxApplicationsPerDay: event.target.value,
            }))
          }
          helper="A softer limit helps you avoid low-quality bulk submissions."
        />
        <Input
          label="Must-have keywords"
          value={formData.keywordFilters}
          onChange={(event) =>
            setFormData((current) => ({ ...current, keywordFilters: event.target.value }))
          }
          placeholder="React, TypeScript, Next.js"
          helper="Only jobs containing these terms should be prioritized."
        />
        <Input
          label="Exclude keywords"
          value={formData.excludeKeywords}
          onChange={(event) =>
            setFormData((current) => ({ ...current, excludeKeywords: event.target.value }))
          }
          placeholder="Intern, unpaid, night shift"
          helper="Jobs containing these terms should be filtered out."
        />
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving automation...' : 'Save automation settings'}
        </Button>
      </form>
    </Card>
  );
};
