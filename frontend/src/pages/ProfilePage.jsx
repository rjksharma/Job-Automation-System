import React, { useState, useEffect } from 'react';
import { useUserStore, useJobsStore } from '../context/store';
import { ProfileForm, FileUpload, SkillsList } from '../components/ProfileComponents';
import { Card } from '../components/common/UI';

/**
 * Profile Page
 */
const ProfilePage = () => {
  const getProfile = useUserStore((state) => state.getProfile);
  const updateProfile = useUserStore((state) => state.updateProfile);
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

  if (loading && !profile) {
    return <div className="flex justify-center items-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;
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
          <FileUpload
            label="Profile Photo"
            accept="image/*"
            onFileSelect={async (file) => {
              // TODO: Implement photo upload
              console.log('Photo selected:', file);
            }}
          />

          <FileUpload
            label="Upload CV"
            accept=".pdf,.doc,.docx"
            onFileSelect={async (file) => {
              // TODO: Implement CV upload
              console.log('CV selected:', file);
            }}
          />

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
                  <p className="text-sm text-gray-600">{profile.profileCompletion.completionPercentage}% Complete</p>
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
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
