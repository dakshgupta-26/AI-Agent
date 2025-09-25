const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { body, validationResult } = require('express-validator');

// Check AI services status
router.get('/status', async (req, res) => {
  try {
    const services = await aiService.checkAIServices();
    res.json({
      success: true,
      services,
      message: 'AI services status checked'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking AI services',
      error: error.message
    });
  }
});

// Generate smart study plan using AI
router.post('/generate-study-plan', [
  body('userGoal').notEmpty().withMessage('User goal is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('timeframe').isInt({ min: 1, max: 365 }).withMessage('Timeframe must be between 1 and 365 days'),
  body('hoursPerDay').isInt({ min: 1, max: 12 }).withMessage('Hours per day must be between 1 and 12')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userGoal, subject, timeframe, hoursPerDay, userLevel } = req.body;
    
    const aiPlan = await aiService.generateSmartStudyPlan(
      userGoal, 
      subject, 
      timeframe, 
      hoursPerDay, 
      userLevel || 'beginner'
    );

    res.json({
      success: true,
      data: aiPlan,
      message: 'AI study plan generated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating AI study plan',
      error: error.message
    });
  }
});

// Generate practice questions using AI
router.post('/generate-questions', [
  body('topic').notEmpty().withMessage('Topic is required'),
  body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level'),
  body('count').optional().isInt({ min: 1, max: 10 }).withMessage('Count must be between 1 and 10')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { topic, difficulty = 'Medium', count = 3 } = req.body;
    
    const questions = await aiService.generatePracticeQuestions(topic, difficulty, count);

    res.json({
      success: true,
      data: questions,
      message: 'AI practice questions generated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating practice questions',
      error: error.message
    });
  }
});

// Analyze study progress
router.post('/analyze-progress', [
  body('studyPlan').notEmpty().withMessage('Study plan is required'),
  body('completedTopics').isArray().withMessage('Completed topics must be an array'),
  body('performanceData').optional().isObject().withMessage('Performance data must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studyPlan, completedTopics, performanceData = {} } = req.body;
    
    const analysis = await aiService.analyzeProgress(studyPlan, completedTopics, performanceData);

    res.json({
      success: true,
      data: analysis,
      message: 'Progress analysis completed'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error analyzing progress',
      error: error.message
    });
  }
});

// Adapt schedule based on performance
router.post('/adapt-schedule', [
  body('studyPlan').notEmpty().withMessage('Study plan is required'),
  body('missedDays').isArray().withMessage('Missed days must be an array'),
  body('performanceData').optional().isObject().withMessage('Performance data must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studyPlan, missedDays, performanceData = {} } = req.body;
    
    const adaptedSchedule = await aiService.adaptSchedule(studyPlan, missedDays, performanceData);

    res.json({
      success: true,
      data: adaptedSchedule,
      message: 'Schedule adapted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adapting schedule',
      error: error.message
    });
  }
});

// Chat with AI assistant
router.post('/chat', [
  body('message').notEmpty().withMessage('Message is required'),
  body('context').optional().isObject().withMessage('Context must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {} } = req.body;
    
    const response = await aiService.chatWithAI(message, context);

    res.json({
      success: true,
      data: { response },
      message: 'AI response generated'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating AI response',
      error: error.message
    });
  }
});

// Generate revision notes using AI
router.post('/generate-revision-notes', [
  body('topic').notEmpty().withMessage('Topic is required'),
  body('subject').notEmpty().withMessage('Subject is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { topic, subject } = req.body;
    
    const revisionNotes = await aiService.generateRevisionNotes(topic, subject);

    res.json({
      success: true,
      data: revisionNotes,
      message: 'AI revision notes generated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating revision notes',
      error: error.message
    });
  }
});

// Get study recommendations
router.post('/recommendations', [
  body('studyPlan').notEmpty().withMessage('Study plan is required'),
  body('userProgress').isObject().withMessage('User progress is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studyPlan, userProgress } = req.body;
    
    // Generate personalized recommendations
    const recommendations = await aiService.chatWithAI(
      `Based on this study plan and progress, provide personalized study recommendations: ${JSON.stringify({ studyPlan, userProgress })}`,
      { studyPlan, userProgress }
    );

    res.json({
      success: true,
      data: { recommendations },
      message: 'Study recommendations generated'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating recommendations',
      error: error.message
    });
  }
});

module.exports = router;
