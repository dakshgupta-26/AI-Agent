import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, BookOpen, TrendingUp, Calendar, Target, Bot, Sparkles } from 'lucide-react';
import { studyPlansAPI } from '../services/api';
import AIChat from '../components/AIChat';
import AIStudyPlanGenerator from '../components/AIStudyPlanGenerator';

const Dashboard = () => {
  const [studyPlans, setStudyPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [stats, setStats] = useState({
    totalPlans: 0,
    activePlans: 0,
    completedPlans: 0,
    averageProgress: 0
  });

  // For demo purposes, using a static user ID
  const userId = 'demo-user-123';

  useEffect(() => {
    fetchStudyPlans();
  }, []);

  const fetchStudyPlans = async () => {
    try {
      setLoading(true);
      const response = await studyPlansAPI.getStudyPlans(userId);
      setStudyPlans(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching study plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (plans) => {
    const totalPlans = plans.length;
    const activePlans = plans.filter(plan => plan.status === 'Active').length;
    const completedPlans = plans.filter(plan => plan.status === 'Completed').length;
    const averageProgress = totalPlans > 0 
      ? Math.round(plans.reduce((sum, plan) => sum + plan.progress, 0) / totalPlans)
      : 0;

    setStats({ totalPlans, activePlans, completedPlans, averageProgress });
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAIPlanGenerated = async (aiPlan) => {
    try {
      const response = await studyPlansAPI.createStudyPlan({
        ...aiPlan,
        userId: userId
      });
      setStudyPlans(prev => [response.data, ...prev]);
      calculateStats([response.data, ...studyPlans]);
      setShowAIGenerator(false);
    } catch (error) {
      console.error('Error creating AI plan:', error);
      alert('Error creating study plan. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Track your study progress and manage your learning journey</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAIChat(true)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Bot className="h-5 w-5" />
            <span>AI Assistant</span>
          </button>
          <button
            onClick={() => setShowAIGenerator(true)}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2"
          >
            <Sparkles className="h-5 w-5" />
            <span>AI Plan Generator</span>
          </button>
          <Link to="/create-plan" className="btn-primary flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Create New Plan</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Plans</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPlans}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Plans</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activePlans}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedPlans}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Progress</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageProgress}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Study Plans */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Your Study Plans</h2>
          {studyPlans.length === 0 && (
            <Link to="/create-plan" className="text-primary-600 hover:text-primary-700 font-medium">
              Create your first plan →
            </Link>
          )}
        </div>

        {studyPlans.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No study plans yet</h3>
            <p className="text-gray-600 mb-6">Create your first study plan to get started with organized learning</p>
            <Link to="/create-plan" className="btn-primary">
              Create Study Plan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {studyPlans.map((plan) => (
              <div key={plan._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{plan.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(plan.status)}`}>
                        {plan.status}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{plan.subject} • {plan.totalDays} days</p>
                    
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Progress</span>
                          <span className={getProgressColor(plan.progress)}>{plan.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${plan.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4 flex space-x-2">
                    <Link 
                      to={`/study-plan/${plan._id}`}
                      className="btn-primary text-sm"
                    >
                      View Plan
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Components */}
      {showAIChat && (
        <AIChat
          studyPlan={studyPlans[0]} // Pass first study plan as context
          userProgress={stats}
          onClose={() => setShowAIChat(false)}
        />
      )}

      {showAIGenerator && (
        <AIStudyPlanGenerator
          onPlanGenerated={handleAIPlanGenerated}
          onClose={() => setShowAIGenerator(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;

