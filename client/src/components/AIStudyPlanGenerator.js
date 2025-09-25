import React, { useState } from 'react';
import { Sparkles, Brain, Clock, Target, Loader2, CheckCircle } from 'lucide-react';
import { aiAPI } from '../services/api';

const AIStudyPlanGenerator = ({ onPlanGenerated, onClose }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    userGoal: '',
    subject: '',
    timeframe: 30,
    hoursPerDay: 2,
    userLevel: 'beginner'
  });
  const [aiPlan, setAiPlan] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generateAIPlan = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.generateSmartStudyPlan(formData);
      setAiPlan(response.data);
      setStep(3);
    } catch (error) {
      console.error('Error generating AI plan:', error);
      alert('Error generating AI study plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createPlan = () => {
    if (aiPlan && onPlanGenerated) {
      // Convert AI plan to our format
      const studyPlan = {
        title: aiPlan.title,
        subject: formData.subject,
        totalDays: formData.timeframe,
        topics: aiPlan.topics.map(topic => ({
          name: topic.name,
          day: topic.day,
          estimatedHours: topic.estimatedHours,
          difficulty: topic.difficulty,
          description: topic.description,
          completed: false
        })),
        description: aiPlan.description,
        studyTips: aiPlan.studyTips,
        milestones: aiPlan.milestones
      };
      
      onPlanGenerated(studyPlan);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="p-3 bg-primary-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <Brain className="h-8 w-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Study Planning</h3>
        <p className="text-gray-600">Tell me your learning goals and I'll create a personalized study plan</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What's your learning goal? *
        </label>
        <textarea
          name="userGoal"
          value={formData.userGoal}
          onChange={handleInputChange}
          placeholder="e.g., I want to master Data Structures and Algorithms to crack FAANG interviews, or I want to learn React to build modern web applications..."
          rows="3"
          className="input-field"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What subject do you want to study? *
        </label>
        <select
          name="subject"
          value={formData.subject}
          onChange={handleInputChange}
          className="input-field"
          required
        >
          <option value="">Select a subject</option>
          <option value="DSA">Data Structures & Algorithms</option>
          <option value="JavaScript">JavaScript</option>
          <option value="React">React</option>
          <option value="Python">Python</option>
          <option value="Web Development">Web Development</option>
          <option value="Machine Learning">Machine Learning</option>
          <option value="Database">Database</option>
          <option value="System Design">System Design</option>
        </select>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setStep(2)}
          disabled={!formData.userGoal || !formData.subject}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: Set Timeline
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="p-3 bg-primary-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <Clock className="h-8 w-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Set Your Timeline</h3>
        <p className="text-gray-600">How much time can you dedicate to learning?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Target className="inline h-4 w-4 mr-1" />
            Total Days
          </label>
          <input
            type="number"
            name="timeframe"
            value={formData.timeframe}
            onChange={handleInputChange}
            min="1"
            max="365"
            className="input-field"
            required
          />
          <p className="text-sm text-gray-500 mt-1">How many days do you have?</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="inline h-4 w-4 mr-1" />
            Hours per Day
          </label>
          <input
            type="number"
            name="hoursPerDay"
            value={formData.hoursPerDay}
            onChange={handleInputChange}
            min="1"
            max="12"
            className="input-field"
            required
          />
          <p className="text-sm text-gray-500 mt-1">Daily study time</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Experience Level
        </label>
        <select
          name="userLevel"
          value={formData.userLevel}
          onChange={handleInputChange}
          className="input-field"
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <p className="text-sm text-gray-500 mt-1">This helps me adjust the difficulty</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">AI Planning Preview</h4>
        <p className="text-blue-700 text-sm">
          I'll create a {formData.timeframe}-day study plan with {formData.hoursPerDay} hours per day, 
          totaling {formData.timeframe * formData.hoursPerDay} hours of focused learning.
        </p>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setStep(1)}
          className="btn-secondary"
        >
          Back
        </button>
        <button
          onClick={generateAIPlan}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>AI is Planning...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Generate AI Plan</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="p-3 bg-green-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Study Plan Generated!</h3>
        <p className="text-gray-600">Your personalized study plan is ready</p>
      </div>

      {aiPlan && (
        <div className="space-y-6">
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-2">{aiPlan.title}</h4>
            <p className="text-gray-600 mb-4">{aiPlan.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary-600">{aiPlan.topics.length}</p>
                <p className="text-sm text-gray-600">Topics</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary-600">{formData.timeframe}</p>
                <p className="text-sm text-gray-600">Days</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary-600">{formData.timeframe * formData.hoursPerDay}</p>
                <p className="text-sm text-gray-600">Total Hours</p>
              </div>
            </div>
          </div>

          {aiPlan.studyTips && aiPlan.studyTips.length > 0 && (
            <div className="card">
              <h4 className="font-semibold text-gray-900 mb-3">AI Study Tips</h4>
              <ul className="space-y-2">
                {aiPlan.studyTips.map((tip, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aiPlan.milestones && aiPlan.milestones.length > 0 && (
            <div className="card">
              <h4 className="font-semibold text-gray-900 mb-3">Key Milestones</h4>
              <ul className="space-y-2">
                {aiPlan.milestones.map((milestone, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{milestone}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto">
            <h4 className="font-semibold text-gray-900 mb-3">Study Schedule Preview</h4>
            <div className="space-y-2">
              {aiPlan.topics.slice(0, 10).map((topic, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Day {topic.day}: {topic.name}</p>
                    <p className="text-sm text-gray-600">{topic.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      topic.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                      topic.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {topic.difficulty}
                    </span>
                    <span className="text-sm text-gray-500">{topic.estimatedHours}h</span>
                  </div>
                </div>
              ))}
              {aiPlan.topics.length > 10 && (
                <p className="text-center text-gray-500 text-sm">
                  ... and {aiPlan.topics.length - 10} more topics
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setStep(2)}
          className="btn-secondary"
        >
          Back
        </button>
        <button
          onClick={createPlan}
          className="btn-primary flex items-center space-x-2"
        >
          <CheckCircle className="h-4 w-4" />
          <span>Create This Plan</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Sparkles className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">AI Study Plan Generator</h2>
                <p className="text-sm text-gray-600">Powered by AI for personalized learning</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-8">
              {[1, 2, 3].map((stepNumber) => (
                <div key={stepNumber} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step >= stepNumber
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {stepNumber}
                  </div>
                  {stepNumber < 3 && (
                    <div
                      className={`w-16 h-1 mx-4 ${
                        step > stepNumber ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-16 mt-2">
              <span className={`text-sm ${step >= 1 ? 'text-primary-600' : 'text-gray-500'}`}>
                Goals
              </span>
              <span className={`text-sm ${step >= 2 ? 'text-primary-600' : 'text-gray-500'}`}>
                Timeline
              </span>
              <span className={`text-sm ${step >= 3 ? 'text-primary-600' : 'text-gray-500'}`}>
                Review
              </span>
            </div>
          </div>

          {/* Step Content */}
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};

export default AIStudyPlanGenerator;
