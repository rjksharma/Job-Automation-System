import React, { useEffect, useMemo, useState } from 'react';
import { useUserStore } from '../context/store';
import {
  AutomationSettingsForm,
  ExperienceList,
  FileUpload,
  PreferencesForm,
  ProfileForm,
  SkillsList,
} from '../components/ProfileComponents';
import { Alert, Badge, Card } from '../components/common/UI';
import apiService from '../services/apiService.js';
import { formatLocation, getInitials } from '../utils/helpers.js';

const ProfilePage = () => {
  const getProfile = useUserStore((state) => state.getProfile);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const uploadPhoto = useUserStore((state) => state.uploadPhoto);
  const uploadCV = useUserStore((state) => state.uploadCV);
  const deleteCV = useUserStore((state) => state.deleteCV);
  const addSkill = useUserStore((state) => state.addSkill);
  const addExperience = useUserStore((state) => state.addExperience);
  const updateSkill = useUserStore((state) => state.updateSkill);
  const deleteSkill = useUserStore((state) => state.deleteSkill);
  const updateExperience = useUserStore((state) => state.updateExperience);
  const deleteExperience = useUserStore((state) => state.deleteExperience);
  const updatePreferences = useUserStore((state) => state.updatePreferences);
  const updateAutomationSettings = useUserStore((state) => state.updateAutomationSettings);
  const profile = useUserStore((state) => state.profile);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);

  const [notice, setNotice] = useState(null);

  useEffect(() => {
    getProfile().catch(() => {});
  }, [getProfile]);

  const handleAction = async (action, successMessage) => {
    try {
      const result = await action();
      setNotice({ type: 'success', message: result?.message || successMessage });
    } catch (actionError) {
      setNotice({ type: 'error', message: actionError.message });
    }
  };

  const profilePhotoUrl = apiService.getAssetUrl(profile?.photoUrl);
  const uploadedCvs = profile?.cvs || [];
  const completion = profile?.profileCompletion?.completionPercentage || 0;

  const stats = useMemo(
    () => [
      { label: 'Skills tracked', value: profile?.skills?.length || 0 },
      { label: 'Experiences added', value: profile?.experiences?.length || 0 },
      { label: 'CV versions', value: uploadedCvs.length },
    ],
    [profile?.experiences?.length, profile?.skills?.length, uploadedCvs.length]
  );

  if (loading && !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-[28px] border border-slate-200 bg-white px-10 py-12 text-center shadow-[0_20px_40px_rgba(15,23,42,0.08)]">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#0a66c2]" />
          <p className="text-sm font-medium text-slate-600">Loading your profile workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-float-up">
      <section className="rounded-[32px] border border-white/70 bg-[linear-gradient(135deg,_#0a66c2_0%,_#0b4ea2_55%,_#0f172a_100%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(15,23,42,0.18)] lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge className="bg-white/14 text-dark" tone="default">
              LinkedIn-style application profile
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold lg:text-4xl">Build your application-ready identity</h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-100/85 lg:text-base">
              Keep your profile, CVs, technologies, role preferences, and automation rules in one
              place so each job search session starts with a complete candidate profile.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-[24px] border border-white/15 bg-white/10 px-4 py-4 text-center backdrop-blur-sm"
              >
                <p className="text-2xl font-semibold">{item.value}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/72">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {notice && (
        <Alert
          type={notice.type}
          message={notice.message}
          onClose={() => setNotice(null)}
        />
      )}
      {error && !notice && <Alert type="error" message={error} />}

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <Card className="overflow-hidden p-0">
            <div className="h-28 bg-[linear-gradient(135deg,_#1d4ed8_0%,_#0f172a_100%)]" />
            <div className="px-6 pb-6">
              <div className="-mt-12 flex items-end justify-between gap-4">
                {profilePhotoUrl ? (
                  <img
                    src={profilePhotoUrl}
                    alt="Profile"
                    className="h-24 w-24 rounded-[28px] border-4 border-white object-cover shadow-[0_12px_30px_rgba(15,23,42,0.15)]"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border-4 border-white bg-slate-900 text-2xl font-semibold text-white shadow-[0_12px_30px_rgba(15,23,42,0.15)]">
                    {getInitials(profile?.firstName, profile?.lastName) || 'JA'}
                  </div>
                )}
                <Badge tone={completion >= 80 ? 'success' : 'warning'} className="mb-2">
                  {completion}% ready
                </Badge>
              </div>

              <div className="mt-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  {profile?.firstName} {profile?.lastName}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{formatLocation(profile?.location)}</p>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {profile?.bio || 'Add a short summary so the automation engine has stronger context for outreach.'}
                </p>
              </div>

              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-sm font-medium text-slate-600">
                  <span>Profile completion</span>
                  <span>{completion}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-[linear-gradient(90deg,_#0a66c2,_#38bdf8)] transition-all"
                    style={{ width: `${completion}%` }}
                  />
                </div>
                {profile?.profileCompletion?.missingFields?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.profileCompletion.missingFields.map((field) => (
                      <Badge key={field} tone="warning">
                        Missing: {field}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>

          <FileUpload
            label="Upload profile photo"
            accept="image/*"
            loading={loading}
            description="Use a clear headshot to make outreach messages feel more complete."
            onFileSelect={(file) =>
              handleAction(() => uploadPhoto(file), 'Profile photo uploaded successfully.')
            }
          />

          <FileUpload
            label="Upload CV"
            accept=".pdf,.doc,.docx"
            loading={loading}
            description="Upload a resume to auto-fill profile details, skills, and experience. You can still edit everything after review."
            onFileSelect={(file) =>
              handleAction(() => uploadCV(file), 'CV uploaded successfully.')
            }
          />

          <Card title="CV library" subtitle="Use the latest resume version for your outreach flow.">
            <div className="space-y-3">
              {uploadedCvs.length > 0 ? (
                uploadedCvs.map((cv, index) => (
                  <div
                    key={`${cv.url}-${index}`}
                    className="relative rounded-[20px] border border-slate-200 bg-slate-50 p-4 pr-12 transition hover:border-[#0a66c2] hover:bg-[#0a66c2]/[0.04]"
                  >
                    <button
                      type="button"
                      aria-label={`Delete ${cv.fileName}`}
                      className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-400 shadow-sm transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => {
                        if (window.confirm(`Delete CV "${cv.fileName}"?`)) {
                          handleAction(() => deleteCV(index), 'CV deleted successfully.');
                        }
                      }}
                    >
                      x
                    </button>
                    <a
                      href={apiService.getAssetUrl(cv.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="block"
                    >
                      <p className="font-semibold text-slate-900">{cv.fileName}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        Uploaded {new Date(cv.uploadedAt).toLocaleDateString('en-IN')}
                      </p>
                    </a>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No CV uploaded yet.</p>
              )}
            </div>
          </Card>
        </aside>

        <div className="space-y-6">
          <ProfileForm
            initialData={profile || {}}
            onSubmit={(formData) =>
              handleAction(() => updateProfile(formData), 'Profile updated successfully.')
            }
            loading={loading}
          />

          <ExperienceList
            experiences={profile?.experiences || []}
            onAdd={(experience) =>
              handleAction(() => addExperience(experience), 'Experience added successfully.')
            }
            onUpdate={(experienceIndex, experience) =>
              handleAction(
                () => updateExperience(experienceIndex, experience),
                'Experience updated successfully.'
              )
            }
            onDelete={(experienceIndex) =>
              handleAction(
                () => deleteExperience(experienceIndex),
                'Experience deleted successfully.'
              )
            }
            loading={loading}
          />

          <SkillsList
            skills={profile?.skills || []}
            onAdd={(skill) => handleAction(() => addSkill(skill), 'Skill added successfully.')}
            onUpdate={(skillIndex, skill) =>
              handleAction(() => updateSkill(skillIndex, skill), 'Skill updated successfully.')
            }
            onDelete={(skillIndex) =>
              handleAction(() => deleteSkill(skillIndex), 'Skill deleted successfully.')
            }
            loading={loading}
          />

          <div className="grid gap-6 2xl:grid-cols-2">
            <PreferencesForm
              initialData={profile?.jobPreferences || {}}
              onSubmit={(preferences) =>
                handleAction(
                  () => updatePreferences(preferences),
                  'Job preferences updated successfully.'
                )
              }
              loading={loading}
            />

            <AutomationSettingsForm
              initialData={profile?.automationSettings || {}}
              onSubmit={(settings) =>
                handleAction(
                  () => updateAutomationSettings(settings),
                  'Automation settings updated successfully.'
                )
              }
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
