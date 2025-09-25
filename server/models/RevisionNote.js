const mongoose = require('mongoose');

const practiceQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: String,
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  hints: [String]
});

const revisionNoteSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true
  },
  keyPoints: [String],
  practiceQuestions: [practiceQuestionSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('RevisionNote', revisionNoteSchema);

