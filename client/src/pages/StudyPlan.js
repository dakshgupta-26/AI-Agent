import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Circle, Clock, Calendar, Target, BookOpen, Bot, Sparkles, Brain } from 'lucide-react';
import { studyPlansAPI, aiAPI } from '../services/api';
import AIChat from '../components/AIChat';

const StudyPlan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [studyPlan, setStudyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState(1);
  const [topicsByDay, setTopicsByDay] = useState({});
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  useEffect(() => {
    fetchStudyPlan();
  }, [id]);

  const fetchStudyPlan = async () => {
    try {
      setLoading(true);
      const response = await studyPlansAPI.getStudyPlan(id);
      setStudyPlan(response.data);
      organizeTopicsByDay(response.data.topics);
    } catch (error) {
      console.error('Error fetching study plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const organizeTopicsByDay = (topics) => {
    const organized = {};
    topics.forEach(topic => {
      if (!organized[topic.day]) {
        organized[topic.day] = [];
      }
      organized[topic.day].push(topic);
    });
    setTopicsByDay(organized);
  };

  const toggleTopicCompletion = async (topicId) => {
    try {
      const response = await studyPlansAPI.completeTopic(id, topicId);
      setStudyPlan(response.data);
      organizeTopicsByDay(response.data.topics);
    } catch (error) {
      console.error('Error updating topic:', error);
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const analyzeProgress = async () => {
    if (!studyPlan) return;
    
    try {
      setLoadingAnalysis(true);
      const completedTopics = studyPlan.topics.filter(topic => topic.completed);
      const performanceData = {
        totalTopics: studyPlan.topics.length,
        completedTopics: completedTopics.length,
        progress: studyPlan.progress,
        averageTimePerTopic: 2, // This could be calculated from actual data
        difficultyDistribution: {
          easy: studyPlan.topics.filter(t => t.difficulty === 'Easy').length,
          medium: studyPlan.topics.filter(t => t.difficulty === 'Medium').length,
          hard: studyPlan.topics.filter(t => t.difficulty === 'Hard').length
        }
      };

      const response = await aiAPI.analyzeProgress({
        studyPlan: studyPlan,
        completedTopics: completedTopics,
        performanceData: performanceData
      });

      setAiAnalysis(response.data);
    } catch (error) {
      console.error('Error analyzing progress:', error);
      alert('Error analyzing progress. Please try again.');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const generatePracticeQuestions = async (topic) => {
    try {
      const response = await aiAPI.generatePracticeQuestions({
        topic: topic.name,
        difficulty: topic.difficulty,
        count: 3
      });
      
      // You could show this in a modal or redirect to revision page
      alert(`Generated ${response.data.questions.length} practice questions for ${topic.name}!`);
    } catch (error) {
      console.error('Error generating questions:', error);
      alert('Error generating practice questions. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!studyPlan) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Plan Not Found</h2>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const days = Object.keys(topicsByDay).map(Number).sort((a, b) => a - b);
  const currentDayTopics = topicsByDay[currentDay] || [];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{studyPlan.title}</h1>
            <p className="text-gray-600 mt-2">{studyPlan.subject} • {studyPlan.totalDays} days</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowAIChat(true)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Bot className="h-4 w-4" />
              <span>AI Assistant</span>
            </button>
            <button
              onClick={analyzeProgress}
              disabled={loadingAnalysis}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50"
            >
              {loadingAnalysis ? (
                <Brain className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>AI Analysis</span>
            </button>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(studyPlan.status)}`}>
              {studyPlan.status}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Target className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Progress</p>
              <p className={`text-2xl font-bold ${getProgressColor(studyPlan.progress)}`}>
                {studyPlan.progress}%
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {studyPlan.topics.filter(t => t.completed).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Circle className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Remaining</p>
              <p className="text-2xl font-bold text-gray-900">
                {studyPlan.topics.filter(t => !t.completed).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Topics</p>
              <p className="text-2xl font-bold text-gray-900">{studyPlan.topics.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Overall Progress</span>
          <span className={getProgressColor(studyPlan.progress)}>{studyPlan.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-primary-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${studyPlan.progress}%` }}
          ></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Day Navigation */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Study Days</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {days.map(day => {
                const dayTopics = topicsByDay[day] || [];
                const completedCount = dayTopics.filter(t => t.completed).length;
                const totalCount = dayTopics.length;
                const isCurrentDay = day === currentDay;
                
                return (
                  <button
                    key={day}
                    onClick={() => setCurrentDay(day)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isCurrentDay
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`font-medium ${isCurrentDay ? 'text-primary-700' : 'text-gray-700'}`}>
                        Day {day}
                      </span>
                      <span className="text-sm text-gray-500">
                        {completedCount}/{totalCount}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                      <div 
                        className="bg-primary-600 h-1 rounded-full"
                        style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Current Day Topics */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Day {currentDay} Topics
              </h3>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="h-4 w-4 mr-1" />
                {currentDayTopics.length} topics
              </div>
            </div>

            {currentDayTopics.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No topics scheduled for this day</p>
              </div>
            ) : (
              <div className="space-y-4">
                {currentDayTopics.map((topic, index) => (
                  <div
                    key={topic._id}
                    className={`border rounded-lg p-4 transition-colors ${
                      topic.completed
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <button
                          onClick={() => toggleTopicCompletion(topic._id)}
                          className="mt-1"
                        >
                          {topic.completed ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <Circle className="h-5 w-5 text-gray-400 hover:text-primary-600" />
                          )}
                        </button>
                        
                        <div className="flex-1">
                          <h4 className={`font-medium ${
                            topic.completed ? 'text-green-800 line-through' : 'text-gray-900'
                          }`}>
                            {topic.name}
                          </h4>
                          {topic.description && (
                            <p className="text-sm text-gray-600 mt-1">{topic.description}</p>
                          )}
                          
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-4">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(topic.difficulty)}`}>
                                {topic.difficulty}
                              </span>
                              <div className="flex items-center text-sm text-gray-500">
                                <Clock className="h-4 w-4 mr-1" />
                                {topic.estimatedHours}h
                              </div>
                              {topic.completed && topic.completedAt && (
                                <div className="text-sm text-green-600">
                                  Completed {new Date(topic.completedAt).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => generatePracticeQuestions(topic)}
                              className="text-primary-600 hover:text-primary-800 text-sm flex items-center space-x-1"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>AI Questions</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Analysis Results */}
      {aiAnalysis && (
        <div className="card mt-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-primary-600" />
            <span>AI Progress Analysis</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Strengths</h4>
              <ul className="space-y-2">
                {aiAnalysis.analysis.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Areas for Improvement</h4>
              <ul className="space-y-2">
                {aiAnalysis.analysis.weaknesses.map((weakness, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium text-gray-900 mb-3">Recommendations</h4>
            <ul className="space-y-2">
              {aiAnalysis.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-gray-700">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Motivation</h4>
            <p className="text-blue-700">{aiAnalysis.motivation}</p>
          </div>
        </div>
      )}

      {/* AI Chat */}
      {showAIChat && (
        <AIChat
          studyPlan={studyPlan}
          userProgress={{
            totalPlans: 1,
            activePlans: studyPlan.status === 'Active' ? 1 : 0,
            completedPlans: studyPlan.status === 'Completed' ? 1 : 0,
            averageProgress: studyPlan.progress
          }}
          onClose={() => setShowAIChat(false)}
        />
      )}
    </div>
  );
};

export default StudyPlan;

