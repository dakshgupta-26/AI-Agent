const express = require('express');
const router = express.Router();
const RevisionNote = require('../models/RevisionNote');
const { body, validationResult } = require('express-validator');

// Get revision notes for a topic
router.get('/:topic', async (req, res) => {
  try {
    const revisionNotes = await RevisionNote.find({ 
      topic: { $regex: req.params.topic, $options: 'i' } 
    });
    res.json(revisionNotes);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching revision notes', error: error.message });
  }
});

// Create revision note
router.post('/', [
  body('topic').notEmpty().withMessage('Topic is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('summary').notEmpty().withMessage('Summary is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const revisionNote = new RevisionNote(req.body);
    await revisionNote.save();
    res.status(201).json(revisionNote);
  } catch (error) {
    res.status(500).json({ message: 'Error creating revision note', error: error.message });
  }
});

// Get practice questions for a topic
router.get('/:topic/practice', async (req, res) => {
  try {
    const revisionNote = await RevisionNote.findOne({ 
      topic: { $regex: req.params.topic, $options: 'i' } 
    });
    
    if (!revisionNote) {
      return res.status(404).json({ message: 'No revision notes found for this topic' });
    }
    
    res.json({
      topic: revisionNote.topic,
      practiceQuestions: revisionNote.practiceQuestions
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching practice questions', error: error.message });
  }
});

module.exports = router;

