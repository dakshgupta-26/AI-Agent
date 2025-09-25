import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.config?.url, error.message);
    return Promise.reject(error);
  }
);

// Study Plans API
export const studyPlansAPI = {
  // Get all study plans for a user
  getStudyPlans: (userId) => api.get(`/study-plans/${userId}`),
  
  // Get study plan by ID
  getStudyPlan: (id) => api.get(`/study-plans/plan/${id}`),
  
  // Create new study plan
  createStudyPlan: (data) => api.post('/study-plans', data),
  
  // Update study plan
  updateStudyPlan: (id, data) => api.put(`/study-plans/${id}`, data),
  
  // Mark topic as completed
  completeTopic: (planId, topicId) => api.patch(`/study-plans/${planId}/topics/${topicId}/complete`),
  
  // Delete study plan
  deleteStudyPlan: (id) => api.delete(`/study-plans/${id}`),
};

// Schedule Generator API
export const scheduleGeneratorAPI = {
  // Generate study schedule
  generateSchedule: (data) => api.post('/schedule-generator/generate', data),
  
  // Get available subjects
  getSubjects: () => api.get('/schedule-generator/subjects'),
};

// Revision API
export const revisionAPI = {
  // Get revision notes for a topic
  getRevisionNotes: (topic) => api.get(`/revision/${topic}`),
  
  // Get practice questions for a topic
  getPracticeQuestions: (topic) => api.get(`/revision/${topic}/practice`),
  
  // Create revision note
  createRevisionNote: (data) => api.post('/revision', data),
};

// AI API
export const aiAPI = {
  // Check AI services status
  checkStatus: () => api.get('/ai/status'),
  
  // Generate smart study plan
  generateSmartStudyPlan: (data) => api.post('/ai/generate-study-plan', data),
  
  // Generate practice questions
  generatePracticeQuestions: (data) => api.post('/ai/generate-questions', data),
  
  // Analyze progress
  analyzeProgress: (data) => api.post('/ai/analyze-progress', data),
  
  // Adapt schedule
  adaptSchedule: (data) => api.post('/ai/adapt-schedule', data),
  
  // Chat with AI
  chat: (message, context) => api.post('/ai/chat', { message, context }),
  
  // Generate revision notes
  generateRevisionNotes: (data) => api.post('/ai/generate-revision-notes', data),
  
  // Get recommendations
  getRecommendations: (data) => api.post('/ai/recommendations', data),
};

export default api;