const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  estimatedHours: {
    type: Number,
    default: 2
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  day: {
    type: Number,
    required: true
  }
});

const studyPlanSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  totalDays: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  topics: [topicSchema],
  progress: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Paused'],
    default: 'Active'
  },
  userId: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update progress when topics are modified
studyPlanSchema.pre('save', function(next) {
  if (this.topics && this.topics.length > 0) {
    const completedTopics = this.topics.filter(topic => topic.completed).length;
    this.progress = Math.round((completedTopics / this.topics.length) * 100);
    
    if (this.progress === 100) {
      this.status = 'Completed';
    }
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('StudyPlan', studyPlanSchema);

