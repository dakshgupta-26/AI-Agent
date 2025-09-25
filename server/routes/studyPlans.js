const express = require('express');
const router = express.Router();
const StudyPlan = require('../models/StudyPlan');
const { body, validationResult } = require('express-validator');

// Get all study plans for a user
router.get('/:userId', async (req, res) => {
  try {
    const studyPlans = await StudyPlan.find({ userId: req.params.userId })
      .sort({ createdAt: -1 });
    res.json(studyPlans);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching study plans', error: error.message });
  }
});

// Create a new study plan
router.post('/', [
  body('title').notEmpty().withMessage('Title is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('totalDays').isInt({ min: 1 }).withMessage('Total days must be a positive integer'),
  body('topics').isArray().withMessage('Topics must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, subject, totalDays, topics, userId } = req.body;
    
    // Calculate end date
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + (totalDays * 24 * 60 * 60 * 1000));

    const studyPlan = new StudyPlan({
      title,
      subject,
      totalDays,
      startDate,
      endDate,
      topics,
      userId
    });

    await studyPlan.save();
    res.status(201).json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: 'Error creating study plan', error: error.message });
  }
});

// Update study plan
router.put('/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }
    
    res.json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: 'Error updating study plan', error: error.message });
  }
});

// Mark topic as completed
router.patch('/:id/topics/:topicId/complete', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findById(req.params.id);
    
    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    const topic = studyPlan.topics.id(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    topic.completed = true;
    topic.completedAt = new Date();
    
    await studyPlan.save();
    res.json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: 'Error updating topic', error: error.message });
  }
});

// Get study plan by ID
router.get('/plan/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findById(req.params.id);
    
    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }
    
    res.json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching study plan', error: error.message });
  }
});

// Delete study plan
router.delete('/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findByIdAndDelete(req.params.id);
    
    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }
    
    res.json({ message: 'Study plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting study plan', error: error.message });
  }
});

module.exports = router;

