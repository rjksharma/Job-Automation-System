import React from 'react';
import { Button, Card } from '../components/common/UI';
import { FiTarget, FiGitBranch, FiMail, FiBarChart } from 'react-icons/fi';

/**
 * Home Page (Landing)
 */
const HomePage = () => {
  const features = [
    {
      icon: FiTarget,
      title: 'Smart Job Matching',
      description: 'Find jobs that match your skills, experience, and preferences'
    },
    {
      icon: FiGitBranch,
      title: 'Automated Applications',
      description: 'Apply to multiple jobs automatically with personalized emails'
    },
    {
      icon: FiMail,
      title: 'HR Communication',
      description: 'Automatic emails to HR with your CV and cover letters'
    },
    {
      icon: FiBarChart,
      title: 'Track Progress',
      description: 'Monitor all your applications with real-time status updates'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800">
      {/* Header */}
      <div className="bg-opacity-10 backdrop-blur-md border-b border-white border-opacity-10">
        <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Job Automation</h1>
          <div className="space-x-3">
            <a href="/login">
              <Button variant="outline" size="sm" className="text-white border-white">
                Login
              </Button>
            </a>
            <a href="/register">
              <Button variant="primary" size="sm">
                Register
              </Button>
            </a>
          </div>
        </nav>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-white">
        <h2 className="text-5xl font-bold mb-4">Automate Your Job Search</h2>
        <p className="text-xl mb-8 opacity-90">
          Find relevant jobs, apply automatically, and track your progress all in one place
        </p>
        <div className="space-x-4">
          <a href="/register">
            <Button variant="primary" size="lg">
              Get Started Free
            </Button>
          </a>
          <Button variant="outline" size="lg" className="text-white border-white hover:bg-white hover:bg-opacity-10">
            Learn More
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-white text-center mb-12">Why Choose Us?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <Card key={idx} className="text-center">
              <div className="flex justify-center mb-4">
                <feature.icon className="w-12 h-12 text-blue-600" />
              </div>
              <h4 className="text-lg font-bold mb-2">{feature.title}</h4>
              <p className="text-gray-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-900 bg-opacity-50">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-white">
          <h3 className="text-3xl font-bold mb-4">Ready to Automate Your Job Search?</h3>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of job seekers who are saving time and landing more interviews
          </p>
          <a href="/register">
            <Button variant="primary" size="lg">
              Start for Free Today
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
