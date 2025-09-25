import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, BookOpen, Plus, X } from 'lucide-react';
import { scheduleGeneratorAPI, studyPlansAPI } from '../services/api';

const CreatePlan = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    customSubject: '',
    totalDays: 30,
    hoursPerDay: 2,
    customTopics: []
  });
  const [generatedSchedule, setGeneratedSchedule] = useState(null);
  const [customTopicInput, setCustomTopicInput] = useState('');

  // For demo purposes
  const userId = 'demo-user-123';

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await scheduleGeneratorAPI.getSubjects();
      setSubjects(response.data.subjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addCustomTopic = () => {
    if (customTopicInput.trim() && !formData.customTopics.includes(customTopicInput.trim())) {
      setFormData(prev => ({
        ...prev,
        customTopics: [...prev.customTopics, customTopicInput.trim()]
      }));
      setCustomTopicInput('');
    }
  };

  const removeCustomTopic = (topic) => {
    setFormData(prev => ({
      ...prev,
      customTopics: prev.customTopics.filter(t => t !== topic)
    }));
  };

  const generateSchedule = async () => {
    try {
      setLoading(true);
      
      // Prepare data for API call
      const finalSubject = formData.subject === 'custom' ? formData.customSubject : formData.subject;
      const scheduleData = {
        ...formData,
        subject: finalSubject
      };
      
      console.log('Sending schedule data:', scheduleData); // Debug log
      
      const response = await scheduleGeneratorAPI.generateSchedule(scheduleData);
      setGeneratedSchedule(response.data);
      setStep(3);
    } catch (error) {
      console.error('Error generating schedule:', error);
      console.error('Error details:', error.response?.data); // More detailed error
      alert(`Error generating schedule: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const createStudyPlan = async () => {
    try {
      setLoading(true);
      
      // Flatten the schedule into topics array
      const topics = [];
      generatedSchedule.schedule.forEach(day => {
        day.topics.forEach(topic => {
          topics.push(topic);
        });
      });

      // Use custom subject if selected, otherwise use selected subject
      const finalSubject = formData.subject === 'custom' ? formData.customSubject : formData.subject;
      
      const planData = {
        title: formData.title,
        subject: finalSubject,
        totalDays: formData.totalDays,
        topics: topics,
        userId: userId
      };

      const response = await studyPlansAPI.createStudyPlan(planData);
      navigate(`/study-plan/${response.data._id}`);
    } catch (error) {
      console.error('Error creating study plan:', error);
      alert('Error creating study plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Plan Title
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          placeholder="e.g., Master DSA in 30 Days"
          className="input-field"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Subject
        </label>
        <select
          name="subject"
          value={formData.subject}
          onChange={handleInputChange}
          className="input-field mb-3"
          required
        >
          <option value="">Select a subject</option>
          {subjects.map(subject => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
          <option value="custom">Custom Subject (Type your own)</option>
        </select>
        
        {formData.subject === 'custom' && (
          <input
            type="text"
            name="customSubject"
            value={formData.customSubject}
            onChange={handleInputChange}
            placeholder="Enter your custom subject (e.g., Machine Learning, Web Development, etc.)"
            className="input-field"
            required
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline h-4 w-4 mr-1" />
            Total Days
          </label>
          <input
            type="number"
            name="totalDays"
            value={formData.totalDays}
            onChange={handleInputChange}
            min="1"
            max="365"
            className="input-field"
            required
          />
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
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setStep(2)}
          disabled={!formData.title || (!formData.subject || (formData.subject === 'custom' && !formData.customSubject))}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: Customize Topics
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">Custom Topics (Optional)</h3>
        <p className="text-blue-700 text-sm">
          Add your own topics or leave empty to use our predefined topic breakdown for {formData.subject}.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Custom Topic
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={customTopicInput}
            onChange={(e) => setCustomTopicInput(e.target.value)}
            placeholder="Enter a topic name"
            className="input-field flex-1"
            onKeyPress={(e) => e.key === 'Enter' && addCustomTopic()}
          />
          <button
            onClick={addCustomTopic}
            className="btn-primary flex items-center space-x-1"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {formData.customTopics.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Custom Topics ({formData.customTopics.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {formData.customTopics.map((topic, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
              >
                {topic}
                <button
                  onClick={() => removeCustomTopic(topic)}
                  className="ml-2 text-primary-600 hover:text-primary-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setStep(1)}
          className="btn-secondary"
        >
          Back
        </button>
        <button
          onClick={generateSchedule}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Generating...' : 'Generate Schedule'}
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-900 mb-2">Schedule Generated Successfully!</h3>
        <p className="text-green-700 text-sm">
          We've created a {generatedSchedule.totalDays}-day study plan with {generatedSchedule.totalTopics} topics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card text-center">
          <BookOpen className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{generatedSchedule.totalTopics}</p>
          <p className="text-sm text-gray-600">Total Topics</p>
        </div>
        <div className="card text-center">
          <Calendar className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{generatedSchedule.totalDays}</p>
          <p className="text-sm text-gray-600">Study Days</p>
        </div>
        <div className="card text-center">
          <Clock className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{generatedSchedule.hoursPerDay}h</p>
          <p className="text-sm text-gray-600">Per Day</p>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        <h4 className="font-medium text-gray-900 mb-4">Study Schedule Preview</h4>
        <div className="space-y-3">
          {generatedSchedule.schedule.slice(0, 10).map((day, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-3">
              <h5 className="font-medium text-gray-900 mb-2">Day {day.day}</h5>
              <div className="flex flex-wrap gap-2">
                {day.topics.map((topic, topicIndex) => (
                  <span
                    key={topicIndex}
                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                  >
                    {topic.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {generatedSchedule.schedule.length > 10 && (
            <p className="text-gray-500 text-sm text-center">
              ... and {generatedSchedule.schedule.length - 10} more days
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setStep(2)}
          className="btn-secondary"
        >
          Back
        </button>
        <button
          onClick={createStudyPlan}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Plan...' : 'Create Study Plan'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create Study Plan</h1>
        <p className="text-gray-600 mt-2">Generate a personalized study schedule for your learning goals</p>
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
            Basic Info
          </span>
          <span className={`text-sm ${step >= 2 ? 'text-primary-600' : 'text-gray-500'}`}>
            Customize
          </span>
          <span className={`text-sm ${step >= 3 ? 'text-primary-600' : 'text-gray-500'}`}>
            Review
          </span>
        </div>
      </div>

      {/* Step Content */}
      <div className="card">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default CreatePlan;

