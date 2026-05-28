import React, { useState } from 'react';
import { Button, Card, Input, Alert } from './common/UI';
import { FiMapPin, FiBriefcase, FiDollarSign, FiTrendingUp } from 'react-icons/fi';

/**
 * Job Card Component
 */
export const JobCard = ({ job, onApply, isSaved = false, onSave }) => {
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async () => {
    setIsApplying(true);
    try {
      await onApply(job._id);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
          <p className="text-gray-600">{job.company}</p>
        </div>
        {onSave && (
          <button
            onClick={() => onSave(job._id)}
            className={`text-2xl ${isSaved ? 'text-red-500' : 'text-gray-300'}`}
          >
            ♥
          </button>
        )}
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        {job.location && (
          <div className="flex items-center gap-2">
            <FiMapPin className="w-4 h-4" />
            <span>{job.location.city}, {job.location.state}</span>
          </div>
        )}
        {job.workMode && (
          <div className="flex items-center gap-2">
            <FiBriefcase className="w-4 h-4" />
            <span>{job.workMode}</span>
          </div>
        )}
        {job.salary && (
          <div className="flex items-center gap-2">
            <FiDollarSign className="w-4 h-4" />
            <span>₹{job.salary.min} - ₹{job.salary.max}</span>
          </div>
        )}
        {job.level && (
          <div className="flex items-center gap-2">
            <FiTrendingUp className="w-4 h-4" />
            <span>{job.level} Level</span>
          </div>
        )}
      </div>

      <p className="text-gray-700 text-sm mb-4 line-clamp-3">{job.description}</p>

      {job.skills && job.skills.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {job.skills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="bg-gray-100 text-gray-800 text-xs px-3 py-1 rounded-full">
                +{job.skills.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={handleApply}
          disabled={isApplying}
          className="flex-1"
        >
          {isApplying ? 'Applying...' : 'Apply Now'}
        </Button>
        <Button variant="secondary" size="sm" className="flex-1">
          View Details
        </Button>
      </div>
    </Card>
  );
};

/**
 * Job Search Filters Component
 */
export const JobSearchFilters = ({ onFilter, loading = false }) => {
  const [filters, setFilters] = useState({
    title: '',
    location: '',
    jobType: '',
    minSalary: '',
    maxSalary: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    onFilter(filters);
  };

  return (
    <Card>
      <h2 className="text-xl font-bold mb-4">Search Jobs</h2>
      <div className="space-y-3">
        <Input
          label="Job Title"
          name="title"
          value={filters.title}
          onChange={handleChange}
          placeholder="e.g., React Developer, Full Stack Engineer"
        />

        <Input
          label="Location"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="e.g., Bangalore, Mumbai"
        />

        <div>
          <label className="block font-semibold text-gray-700 mb-2">Job Type</label>
          <select
            name="jobType"
            value={filters.jobType}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Freelance">Freelance</option>
            <option value="Internship">Internship</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Min Salary"
            type="number"
            name="minSalary"
            value={filters.minSalary}
            onChange={handleChange}
            placeholder="Min"
          />
          <Input
            label="Max Salary"
            type="number"
            name="maxSalary"
            value={filters.maxSalary}
            onChange={handleChange}
            placeholder="Max"
          />
        </div>

        <Button
          variant="primary"
          onClick={handleSearch}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Searching...' : 'Search Jobs'}
        </Button>
      </div>
    </Card>
  );
};

/**
 * Job List View Component
 */
export const JobListView = ({ jobs = [], loading = false, onApply, onSave, savedJobIds = [] }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-gray-500 text-lg">No jobs found. Try adjusting your search filters.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard
          key={job._id}
          job={job}
          onApply={onApply}
          isSaved={savedJobIds.includes(job._id)}
          onSave={onSave}
        />
      ))}
    </div>
  );
};
