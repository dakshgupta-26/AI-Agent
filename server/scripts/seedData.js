const mongoose = require('mongoose');
const StudyPlan = require('../models/StudyPlan');
const RevisionNote = require('../models/RevisionNote');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/study-assistant');
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedRevisionNotes = async () => {
  const revisionNotes = [
    {
      topic: 'Arrays',
      subject: 'DSA',
      summary: 'Arrays are a collection of elements stored at contiguous memory locations. They are one of the most fundamental data structures.',
      keyPoints: [
        'Arrays store elements of the same data type',
        'Elements are accessed using index (0-based)',
        'Time complexity: O(1) for access, O(n) for search',
        'Space complexity: O(n) where n is the number of elements'
      ],
      practiceQuestions: [
        {
          question: 'Find the maximum element in an array',
          answer: 'Iterate through the array and keep track of the maximum element found so far.',
          difficulty: 'Easy'
        },
        {
          question: 'Reverse an array in-place',
          answer: 'Use two pointers - one at the beginning and one at the end, swap elements and move pointers towards center.',
          difficulty: 'Easy'
        },
        {
          question: 'Find the second largest element in an array',
          answer: 'Keep track of the largest and second largest elements while iterating through the array.',
          difficulty: 'Medium'
        }
      ]
    },
    {
      topic: 'Linked List',
      subject: 'DSA',
      summary: 'A linked list is a linear data structure where elements are stored in nodes, and each node points to the next node.',
      keyPoints: [
        'Dynamic data structure - size can grow/shrink',
        'Each node contains data and a pointer to the next node',
        'No random access - must traverse from head',
        'Insertion and deletion at any position: O(1) if position is known'
      ],
      practiceQuestions: [
        {
          question: 'Reverse a linked list',
          answer: 'Use three pointers: previous, current, and next. Iterate through the list and reverse the links.',
          difficulty: 'Medium'
        },
        {
          question: 'Detect a cycle in a linked list',
          answer: 'Use Floyd\'s cycle detection algorithm with slow and fast pointers.',
          difficulty: 'Medium'
        },
        {
          question: 'Find the middle element of a linked list',
          answer: 'Use two pointers - one moves one step at a time, the other moves two steps at a time.',
          difficulty: 'Easy'
        }
      ]
    },
    {
      topic: 'React Hooks',
      subject: 'React',
      summary: 'Hooks are functions that let you use state and other React features in functional components.',
      keyPoints: [
        'useState: manages local component state',
        'useEffect: performs side effects in functional components',
        'useContext: consumes context values',
        'Custom hooks: reusable stateful logic'
      ],
      practiceQuestions: [
        {
          question: 'How do you manage state in a functional component?',
          answer: 'Use the useState hook to declare state variables and their setter functions.',
          difficulty: 'Easy'
        },
        {
          question: 'When does useEffect run?',
          answer: 'useEffect runs after every render by default. You can control when it runs using the dependency array.',
          difficulty: 'Medium'
        },
        {
          question: 'How do you create a custom hook?',
          answer: 'Create a function that starts with "use" and can call other hooks inside it.',
          difficulty: 'Medium'
        }
      ]
    }
  ];

  try {
    await RevisionNote.deleteMany({});
    await RevisionNote.insertMany(revisionNotes);
    console.log('Revision notes seeded successfully');
  } catch (error) {
    console.error('Error seeding revision notes:', error);
  }
};

const seedSampleStudyPlan = async () => {
  const samplePlan = {
    title: 'Master DSA in 30 Days',
    subject: 'DSA',
    totalDays: 30,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    userId: 'demo-user-123',
    topics: [
      { name: 'Arrays', day: 1, estimatedHours: 2, completed: false, difficulty: 'Easy' },
      { name: 'Strings', day: 2, estimatedHours: 2, completed: false, difficulty: 'Easy' },
      { name: 'Linked List', day: 3, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Stack', day: 4, estimatedHours: 2, completed: false, difficulty: 'Easy' },
      { name: 'Queue', day: 5, estimatedHours: 2, completed: false, difficulty: 'Easy' },
      { name: 'Tree', day: 6, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Binary Tree', day: 7, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Binary Search Tree', day: 8, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Heap', day: 9, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Graph', day: 10, estimatedHours: 4, completed: false, difficulty: 'Hard' },
      { name: 'Hash Table', day: 11, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Dynamic Programming', day: 12, estimatedHours: 4, completed: false, difficulty: 'Hard' },
      { name: 'Greedy Algorithm', day: 13, estimatedHours: 3, completed: false, difficulty: 'Hard' },
      { name: 'Backtracking', day: 14, estimatedHours: 3, completed: false, difficulty: 'Hard' },
      { name: 'Sorting', day: 15, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Searching', day: 16, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Recursion', day: 17, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Bit Manipulation', day: 18, estimatedHours: 2, completed: false, difficulty: 'Hard' },
      { name: 'Sliding Window', day: 19, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Two Pointers', day: 20, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Math', day: 21, estimatedHours: 2, completed: false, difficulty: 'Medium' },
      { name: 'Geometry', day: 22, estimatedHours: 2, completed: false, difficulty: 'Hard' },
      { name: 'String Algorithms', day: 23, estimatedHours: 3, completed: false, difficulty: 'Hard' },
      { name: 'Graph Algorithms', day: 24, estimatedHours: 4, completed: false, difficulty: 'Hard' },
      { name: 'Tree Traversal', day: 25, estimatedHours: 3, completed: false, difficulty: 'Medium' },
      { name: 'Advanced Data Structures', day: 26, estimatedHours: 4, completed: false, difficulty: 'Hard' }
    ],
    progress: 0,
    status: 'Active'
  };

  try {
    await StudyPlan.deleteMany({ userId: 'demo-user-123' });
    await StudyPlan.create(samplePlan);
    console.log('Sample study plan seeded successfully');
  } catch (error) {
    console.error('Error seeding sample study plan:', error);
  }
};

const seedData = async () => {
  await connectDB();
  await seedRevisionNotes();
  await seedSampleStudyPlan();
  console.log('All data seeded successfully!');
  process.exit(0);
};

seedData();

