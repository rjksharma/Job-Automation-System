import React, { useState, useEffect } from 'react';
import { useApplicationsStore } from '../context/store';
import { ApplicationCard, DashboardStats, ResponseRateChart, ApplicationTimeline } from '../components/DashboardComponents';
import { Card, Button } from '../components/common/UI';

/**
 * Dashboard Page
 */
const DashboardPage = () => {
  const getApplications = useApplicationsStore((state) => state.getApplications);
  const getStats = useApplicationsStore((state) => state.getStats);
  const updateStatus = useApplicationsStore((state) => state.updateStatus);
  const bookmarkApplication = useApplicationsStore((state) => state.bookmarkApplication);

  const applications = useApplicationsStore((state) => state.applications);
  const stats = useApplicationsStore((state) => state.stats);
  const loading = useApplicationsStore((state) => state.loading);

  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    getApplications({ status: statusFilter });
    getStats();
  }, [getApplications, getStats, statusFilter]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await updateStatus(applicationId, newStatus);
    } catch (error) {
      alert('Failed to update status: ' + error.message);
    }
  };

  const handleBookmark = async (applicationId) => {
    try {
      await bookmarkApplication(applicationId);
    } catch (error) {
      alert('Failed to bookmark: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Applications Dashboard</h1>
        <p className="text-gray-600">Track and manage all your job applications</p>
      </div>

      <DashboardStats stats={stats} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <h2 className="text-xl font-bold mb-4">Application Timeline</h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {['', 'Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer', 'Rejected'].map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                >
                  {status || 'All'}
                </Button>
              ))}
            </div>
          </Card>

          <ApplicationTimeline
            applications={applications}
            loading={loading}
          />
        </div>

        <div>
          <ResponseRateChart responseRate={stats.responseRate} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
