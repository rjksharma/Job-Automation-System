import React from 'react';
import { Card, Button, Spinner } from './common/UI';
import { FiCheckCircle, FiClock, FiAlertCircle, FiTrendingUp, FiTarget, FiAward } from 'react-icons/fi';

/**
 * Application Card Component
 */
export const ApplicationCard = ({ application, onStatusChange, onBookmark }) => {
  const getStatusColor = (status) => {
    const colors = {
      'Applied': 'bg-blue-100 text-blue-800',
      'Viewed': 'bg-yellow-100 text-yellow-800',
      'Shortlisted': 'bg-green-100 text-green-800',
      'Interview': 'bg-purple-100 text-purple-800',
      'Offer': 'bg-green-200 text-green-900',
      'Rejected': 'bg-red-100 text-red-800',
      'Withdrawn': 'bg-gray-100 text-gray-800',
      'Pending': 'bg-gray-100 text-gray-600',
    };
    return colors[status] || colors['Pending'];
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Shortlisted':
      case 'Offer':
        return <FiCheckCircle className="w-4 h-4" />;
      case 'Interview':
        return <FiTrendingUp className="w-4 h-4" />;
      case 'Rejected':
        return <FiAlertCircle className="w-4 h-4" />;
      default:
        return <FiClock className="w-4 h-4" />;
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900">{application.jobTitle}</h3>
          <p className="text-gray-600">{application.company}</p>
          <p className="text-sm text-gray-500 mt-1">
            Applied on {new Date(application.appliedDate).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => onBookmark(application._id)}
          className={`text-2xl ${application.isBookmarked ? 'text-red-500' : 'text-gray-300'}`}
        >
          ♥
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 ${getStatusColor(application.status)}`}>
            {getStatusIcon(application.status)}
            {application.status}
          </span>
          {application.emailSent && (
            <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
              📧 Email Sent
            </span>
          )}
        </div>

        {application.response && (
          <div className="text-sm bg-blue-50 p-2 rounded">
            <p className="font-semibold text-blue-900">{application.response.type}</p>
            <p className="text-blue-800">{application.response.message}</p>
          </div>
        )}
      </div>

      {application.salary && (
        <div className="mb-3 text-sm text-gray-600">
          <p>💰 Offered Salary: ₹{application.salary}</p>
        </div>
      )}

      <div className="flex gap-2">
        <select
          value={application.status}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg"
        >
          <option value="Pending">Pending</option>
          <option value="Applied">Applied</option>
          <option value="Viewed">Viewed</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Interview">Interview</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
        <Button variant="secondary" size="sm">
          View Details
        </Button>
      </div>
    </Card>
  );
};

/**
 * Dashboard Statistics Component
 */
export const DashboardStats = ({ stats = {}, loading = false }) => {
  const statItems = [
    {
      label: 'Total Applications',
      value: stats.totalApplications || 0,
      icon: FiTarget,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Applied',
      value: stats.applied || 0,
      icon: FiCheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Shortlisted',
      value: stats.shortlisted || 0,
      icon: FiAward,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Rejected',
      value: stats.rejected || 0,
      icon: FiAlertCircle,
      color: 'bg-red-100 text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statItems.map((item, idx) => (
        <Card key={idx} className={`text-center ${item.color}`}>
          <div className="flex justify-center mb-2">
            <item.icon className="w-8 h-8" />
          </div>
          <p className="text-2xl font-bold">{item.value}</p>
          <p className="text-sm">{item.label}</p>
        </Card>
      ))}
    </div>
  );
};

/**
 * Application Timeline Component
 */
export const ApplicationTimeline = ({ applications = [], loading = false }) => {
  if (loading) {
    return <Spinner />;
  }

  if (applications.length === 0) {
    return (
      <Card className="text-center py-8">
        <p className="text-gray-500">No applications yet. Start applying to jobs!</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((app) => (
        <ApplicationCard
          key={app._id}
          application={app}
          onStatusChange={() => {}}
          onBookmark={() => {}}
        />
      ))}
    </div>
  );
};

/**
 * Response Rate Chart Component (Placeholder)
 */
export const ResponseRateChart = ({ responseRate = '0%' }) => {
  return (
    <Card className="text-center">
      <h3 className="text-lg font-bold mb-4">Response Rate</h3>
      <div className="flex justify-center items-center mb-4">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="8"
              strokeDasharray={`${(50 * 2 * Math.PI * parseInt(responseRate)) / 100} ${50 * 2 * Math.PI}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold">{responseRate}</span>
          </div>
        </div>
      </div>
      <p className="text-gray-600">of applications received responses</p>
    </Card>
  );
};
