const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

// Predefined topic breakdowns for common subjects
const topicBreakdowns = {
  'DSA': [
    'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue', 'Tree', 'Binary Tree', 
    'Binary Search Tree', 'Heap', 'Graph', 'Hash Table', 'Dynamic Programming',
    'Greedy Algorithm', 'Backtracking', 'Sorting', 'Searching', 'Recursion',
    'Bit Manipulation', 'Sliding Window', 'Two Pointers', 'Math', 'Geometry',
    'String Algorithms', 'Graph Algorithms', 'Tree Traversal', 'Advanced Data Structures'
  ],
  'JavaScript': [
    'Variables & Data Types', 'Functions', 'Objects', 'Arrays', 'Loops', 'Conditionals',
    'DOM Manipulation', 'Events', 'Async Programming', 'Promises', 'Async/Await',
    'ES6+ Features', 'Modules', 'Error Handling', 'Regular Expressions', 'Local Storage',
    'Fetch API', 'JSON', 'Closures', 'Prototypes', 'Classes', 'Destructuring',
    'Spread Operator', 'Map & Set', 'Generators', 'Web APIs'
  ],
  'React': [
    'Components', 'JSX', 'Props', 'State', 'Lifecycle Methods', 'Hooks', 'useState',
    'useEffect', 'useContext', 'useReducer', 'Custom Hooks', 'Event Handling',
    'Conditional Rendering', 'Lists & Keys', 'Forms', 'Routing', 'State Management',
    'Context API', 'Redux', 'Testing', 'Performance Optimization', 'Build Tools',
    'Deployment', 'Best Practices', 'Advanced Patterns'
  ],
  'Python': [
    'Variables & Data Types', 'Control Flow', 'Functions', 'Modules', 'File I/O',
    'Exception Handling', 'Object-Oriented Programming', 'Inheritance', 'Polymorphism',
    'Data Structures', 'List Comprehensions', 'Generators', 'Decorators', 'Regular Expressions',
    'Web Scraping', 'APIs', 'Database Connectivity', 'Testing', 'Virtual Environments',
    'Package Management', 'NumPy', 'Pandas', 'Matplotlib', 'Flask/Django'
  ]
};

// Generate study schedule
router.post('/generate', [
  body('subject').notEmpty().withMessage('Subject is required'),
  body('totalDays').isInt({ min: 1 }).withMessage('Total days must be a positive integer'),
  body('hoursPerDay').isInt({ min: 1, max: 12 }).withMessage('Hours per day must be between 1 and 12')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { subject, totalDays, hoursPerDay, customTopics } = req.body;
    
    console.log('Schedule generation request:', { subject, totalDays, hoursPerDay, customTopics });
    
    let topics = [];
    
    if (customTopics && customTopics.length > 0) {
      topics = customTopics;
    } else if (topicBreakdowns[subject]) {
      topics = topicBreakdowns[subject];
    } else {
      // For custom subjects, create a basic topic breakdown
      topics = [
        'Introduction & Basics',
        'Core Concepts',
        'Intermediate Topics',
        'Advanced Concepts',
        'Practical Applications',
        'Best Practices',
        'Project Work',
        'Review & Assessment'
      ];
      
      // If it's a custom subject, we'll use these generic topics
      console.log(`Using generic topics for custom subject: ${subject}`);
    }

    // Distribute topics across days
    const topicsPerDay = Math.ceil(topics.length / totalDays);
    const schedule = [];
    
    for (let day = 1; day <= totalDays; day++) {
      const startIndex = (day - 1) * topicsPerDay;
      const endIndex = Math.min(startIndex + topicsPerDay, topics.length);
      const dayTopics = topics.slice(startIndex, endIndex);
      
      if (dayTopics.length > 0) {
        schedule.push({
          day,
          topics: dayTopics.map((topic, index) => ({
            name: topic,
            day: day,
            estimatedHours: hoursPerDay / dayTopics.length,
            completed: false,
            difficulty: getDifficultyLevel(topic, subject)
          }))
        });
      }
    }

    const response = {
      subject,
      totalDays,
      hoursPerDay,
      schedule,
      totalTopics: topics.length
    };
    
    console.log('Generated schedule response:', response);
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Error generating schedule', error: error.message });
  }
});

// Get available subjects
router.get('/subjects', (req, res) => {
  res.json({
    subjects: Object.keys(topicBreakdowns),
    topicBreakdowns
  });
});

// Helper function to determine difficulty level
function getDifficultyLevel(topic, subject) {
  const difficultyMap = {
    'DSA': {
      'Easy': ['Arrays', 'Strings', 'Basic Sorting', 'Linear Search'],
      'Hard': ['Dynamic Programming', 'Graph Algorithms', 'Advanced Tree Structures', 'Complex Algorithms']
    },
    'JavaScript': {
      'Easy': ['Variables & Data Types', 'Functions', 'Loops', 'Conditionals'],
      'Hard': ['Closures', 'Prototypes', 'Advanced Async', 'Performance Optimization']
    },
    'React': {
      'Easy': ['Components', 'JSX', 'Props', 'State'],
      'Hard': ['Advanced Hooks', 'Performance Optimization', 'Complex State Management', 'Testing']
    },
    'Python': {
      'Easy': ['Variables & Data Types', 'Control Flow', 'Functions', 'Basic OOP'],
      'Hard': ['Advanced OOP', 'Decorators', 'Generators', 'Complex Libraries']
    }
  };

  const subjectDifficulties = difficultyMap[subject];
  if (!subjectDifficulties) return 'Medium';

  if (subjectDifficulties.Easy.some(easy => topic.toLowerCase().includes(easy.toLowerCase()))) {
    return 'Easy';
  } else if (subjectDifficulties.Hard.some(hard => topic.toLowerCase().includes(hard.toLowerCase()))) {
    return 'Hard';
  }
  
  return 'Medium';
}

module.exports = router;

