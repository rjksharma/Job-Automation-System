import React, { useEffect } from 'react';
import { useUserStore } from '../context/store';
import { ProfileForm, FileUpload, SkillsList } from '../components/ProfileComponents';
import { Card } from '../components/common/UI';
import apiService from '../services/apiService.js';

/**
 * Profile Page
 */
const ProfilePage = () => {
  const getProfile = useUserStore((state) => state.getProfile);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const uploadPhoto = useUserStore((state) => state.uploadPhoto);
  const uploadCV = useUserStore((state) => state.uploadCV);
  const addSkill = useUserStore((state) => state.addSkill);
  const profile = useUserStore((state) => state.profile);
  const loading = useUserStore((state) => state.loading);

  useEffect(() => {
    getProfile();
  }, [getProfile]);

  const handleProfileUpdate = async (formData) => {
    try {
      await updateProfile(formData);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile: ' + error.message);
    }
  };

  const handleSkillAdd = async (skillData) => {
    try {
      await addSkill(skillData);
      alert('Skill added successfully!');
    } catch (error) {
      alert('Failed to add skill: ' + error.message);
    }
  };

  const handlePhotoUpload = async (file) => {
    try {
      await uploadPhoto(file);
      alert('Profile photo uploaded successfully!');
    } catch (error) {
      alert('Failed to upload photo: ' + error.message);
    }
  };

  const handleCVUpload = async (file) => {
    try {
      await uploadCV(file);
      alert('CV uploaded successfully!');
    } catch (error) {
      alert('Failed to upload CV: ' + error.message);
    }
  };

  const profilePhotoUrl = apiService.getAssetUrl(profile?.photoUrl);
  const uploadedCvs = profile?.cvs || [];

  if (loading && !profile) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">Manage your professional information and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ProfileForm
            initialData={profile || {}}
            onSubmit={handleProfileUpdate}
            loading={loading}
          />

          <SkillsList
            skills={profile?.skills || []}
            onAdd={handleSkillAdd}
            loading={loading}
          />
        </div>

        <div className="space-y-6">
          
          <Card>
            <h3 className="text-lg font-bold mb-4">Current Profile Photo</h3>
            {profilePhotoUrl ? (
              <img
                src={profilePhotoUrl}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border border-gray-200 mx-auto"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gray-100 border border-dashed border-gray-300 mx-auto flex items-center justify-center text-gray-400 text-sm">
                No photo yet
              </div>
            )}
          </Card>

               <Card>
            <h3 className="text-lg font-bold mb-4">Profile Completion</h3>
            {profile?.profileCompletion && (
              <>
                <div className="mb-3">
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${profile.profileCompletion.completionPercentage}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    {profile.profileCompletion.completionPercentage}% Complete
                  </p>
                </div>

                {profile.profileCompletion.missingFields.length > 0 && (
                  <div className="text-sm text-gray-600">
                    <p className="font-semibold mb-2">Complete these fields:</p>
                    <ul className="space-y-1">
                      {profile.profileCompletion.missingFields.map((field) => (
                        <li key={field} className="text-red-600">• {field}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </Card>

          <FileUpload
            label="Profile Photo"
            accept="image/*"
            onFileSelect={handlePhotoUpload}
            loading={loading}
            description="PNG, JPG, or JPEG. Upload starts immediately after selection."
          />

          <FileUpload
            label="Upload CV"
            accept=".pdf,.doc,.docx"
            onFileSelect={handleCVUpload}
            loading={loading}
            description="PDF, DOC, or DOCX. Upload starts immediately after selection."
          />

          <Card>
            <h3 className="text-lg font-bold mb-4">Uploaded CVs</h3>
            {uploadedCvs.length === 0 ? (
              <p className="text-sm text-gray-500">No CV uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {uploadedCvs.map((cv, index) => (
                  <a
                    key={`${cv.url}-${index}`}
                    href={apiService.getAssetUrl(cv.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg border border-gray-200 p-3 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    <p className="font-semibold text-gray-900">{cv.fileName}</p>
                    <p className="text-sm text-gray-500">
                      Uploaded on {new Date(cv.uploadedAt).toLocaleDateString()}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
