import React, { useState, useEffect } from 'react';
import { useJobsStore, useApplicationsStore } from '../context/store';
import { JobSearchFilters, JobListView } from '../components/JobComponents';
import { Button, Card } from '../components/common/UI';

/**
 * Jobs Page
 */
const JobsPage = () => {
  const searchJobs = useJobsStore((state) => state.searchJobs);
  const jobs = useJobsStore((state) => state.jobs);
  const loading = useJobsStore((state) => state.loading);

  const applyForJob = useApplicationsStore((state) => state.applyForJob);
  const saveJob = useJobsStore((state) => state.saveJob);

  const [savedJobIds, setSavedJobIds] = useState([]);

  const handleSearch = async (filters) => {
    try {
      await searchJobs(filters);
    } catch (error) {
      alert('Failed to search jobs: ' + error.message);
    }
  };

  const handleApply = async (jobId) => {
    try {
      await applyForJob(jobId);
      alert('Applied successfully!');
    } catch (error) {
      alert('Failed to apply: ' + error.message);
    }
  };

  const handleSaveJob = async (jobId) => {
    try {
      await saveJob(jobId);
      if (savedJobIds.includes(jobId)) {
        setSavedJobIds(savedJobIds.filter((id) => id !== jobId));
      } else {
        setSavedJobIds([...savedJobIds, jobId]);
      }
    } catch (error) {
      alert('Failed to save job: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Find Jobs</h1>
        <p className="text-gray-600">Search and apply to relevant job opportunities</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <JobSearchFilters onFilter={handleSearch} loading={loading} />
        </div>

        <div className="lg:col-span-3">
          <JobListView
            jobs={jobs}
            loading={loading}
            onApply={handleApply}
            onSave={handleSaveJob}
            savedJobIds={savedJobIds}
          />
        </div>
      </div>
    </div>
  );
};

export default JobsPage;
