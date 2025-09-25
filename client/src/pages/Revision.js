import React, { useState } from 'react';
import { Search, BookOpen, Lightbulb, Target, Plus, X } from 'lucide-react';
import { revisionAPI } from '../services/api';

const Revision = () => {
  const [searchTopic, setSearchTopic] = useState('');
  const [revisionNotes, setRevisionNotes] = useState(null);
  const [practiceQuestions, setPracticeQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('notes');
  const [newNote, setNewNote] = useState({
    topic: '',
    subject: '',
    summary: '',
    keyPoints: [''],
    practiceQuestions: [{ question: '', answer: '', difficulty: 'Medium' }]
  });

  const searchRevisionNotes = async () => {
    if (!searchTopic.trim()) return;
    
    try {
      setLoading(true);
      const response = await revisionAPI.getRevisionNotes(searchTopic);
      setRevisionNotes(response.data);
      setActiveTab('notes');
    } catch (error) {
      console.error('Error fetching revision notes:', error);
      setRevisionNotes([]);
    } finally {
      setLoading(false);
    }
  };

  const searchPracticeQuestions = async () => {
    if (!searchTopic.trim()) return;
    
    try {
      setLoading(true);
      const response = await revisionAPI.getPracticeQuestions(searchTopic);
      setPracticeQuestions(response.data);
      setActiveTab('practice');
    } catch (error) {
      console.error('Error fetching practice questions:', error);
      setPracticeQuestions(null);
    } finally {
      setLoading(false);
    }
  };

  const addKeyPoint = () => {
    setNewNote(prev => ({
      ...prev,
      keyPoints: [...prev.keyPoints, '']
    }));
  };

  const removeKeyPoint = (index) => {
    setNewNote(prev => ({
      ...prev,
      keyPoints: prev.keyPoints.filter((_, i) => i !== index)
    }));
  };

  const updateKeyPoint = (index, value) => {
    setNewNote(prev => ({
      ...prev,
      keyPoints: prev.keyPoints.map((point, i) => i === index ? value : point)
    }));
  };

  const addPracticeQuestion = () => {
    setNewNote(prev => ({
      ...prev,
      practiceQuestions: [...prev.practiceQuestions, { question: '', answer: '', difficulty: 'Medium' }]
    }));
  };

  const removePracticeQuestion = (index) => {
    setNewNote(prev => ({
      ...prev,
      practiceQuestions: prev.practiceQuestions.filter((_, i) => i !== index)
    }));
  };

  const updatePracticeQuestion = (index, field, value) => {
    setNewNote(prev => ({
      ...prev,
      practiceQuestions: prev.practiceQuestions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const createRevisionNote = async () => {
    try {
      setLoading(true);
      
      // Filter out empty key points and questions
      const filteredNote = {
        ...newNote,
        keyPoints: newNote.keyPoints.filter(point => point.trim()),
        practiceQuestions: newNote.practiceQuestions.filter(q => q.question.trim())
      };

      await revisionAPI.createRevisionNote(filteredNote);
      alert('Revision note created successfully!');
      setNewNote({
        topic: '',
        subject: '',
        summary: '',
        keyPoints: [''],
        practiceQuestions: [{ question: '', answer: '', difficulty: 'Medium' }]
      });
    } catch (error) {
      console.error('Error creating revision note:', error);
      alert('Error creating revision note. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Quick Revision & Practice</h1>
        <p className="text-gray-600 mt-2">Get revision notes and practice questions for any topic</p>
      </div>

      {/* Search Section */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Search Revision Materials</h2>
        <div className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={searchTopic}
              onChange={(e) => setSearchTopic(e.target.value)}
              placeholder="Enter topic name (e.g., Arrays, Linked List, React Hooks)"
              className="input-field"
              onKeyPress={(e) => e.key === 'Enter' && searchRevisionNotes()}
            />
          </div>
          <button
            onClick={searchRevisionNotes}
            disabled={loading || !searchTopic.trim()}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            <span>Search Notes</span>
          </button>
          <button
            onClick={searchPracticeQuestions}
            disabled={loading || !searchTopic.trim()}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50"
          >
            <Target className="h-4 w-4" />
            <span>Practice Questions</span>
          </button>
        </div>
      </div>

      {/* Results Section */}
      {(revisionNotes || practiceQuestions) && (
        <div className="card mb-8">
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'notes'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BookOpen className="inline h-4 w-4 mr-2" />
              Revision Notes
            </button>
            <button
              onClick={() => setActiveTab('practice')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'practice'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Target className="inline h-4 w-4 mr-2" />
              Practice Questions
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <>
              {activeTab === 'notes' && revisionNotes && (
                <div className="space-y-6">
                  {revisionNotes.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No revision notes found for "{searchTopic}"</p>
                    </div>
                  ) : (
                    revisionNotes.map((note, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{note.topic}</h3>
                        <p className="text-gray-600 mb-4">{note.summary}</p>
                        
                        {note.keyPoints && note.keyPoints.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">Key Points:</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {note.keyPoints.map((point, pointIndex) => (
                                <li key={pointIndex} className="text-gray-700">{point}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'practice' && practiceQuestions && (
                <div className="space-y-6">
                  {!practiceQuestions.practiceQuestions || practiceQuestions.practiceQuestions.length === 0 ? (
                    <div className="text-center py-8">
                      <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No practice questions found for "{searchTopic}"</p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Practice Questions for {practiceQuestions.topic}
                      </h3>
                      <div className="space-y-4">
                        {practiceQuestions.practiceQuestions.map((question, index) => (
                          <div key={index} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium text-gray-900">Q{index + 1}: {question.question}</h4>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(question.difficulty)}`}>
                                {question.difficulty}
                              </span>
                            </div>
                            {question.answer && (
                              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-700">
                                  <strong>Answer:</strong> {question.answer}
                                </p>
                              </div>
                            )}
                            {question.hints && question.hints.length > 0 && (
                              <div className="mt-2">
                                <p className="text-sm font-medium text-gray-600 mb-1">Hints:</p>
                                <ul className="list-disc list-inside text-sm text-gray-600">
                                  {question.hints.map((hint, hintIndex) => (
                                    <li key={hintIndex}>{hint}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Create Revision Note Section */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Create Revision Note</h2>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
              <input
                type="text"
                value={newNote.topic}
                onChange={(e) => setNewNote(prev => ({ ...prev, topic: e.target.value }))}
                placeholder="e.g., Arrays, Linked List"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <input
                type="text"
                value={newNote.subject}
                onChange={(e) => setNewNote(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="e.g., DSA, JavaScript, React"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Summary</label>
            <textarea
              value={newNote.summary}
              onChange={(e) => setNewNote(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Brief summary of the topic..."
              rows="3"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Key Points</label>
            <div className="space-y-2">
              {newNote.keyPoints.map((point, index) => (
                <div key={index} className="flex space-x-2">
                  <input
                    type="text"
                    value={point}
                    onChange={(e) => updateKeyPoint(index, e.target.value)}
                    placeholder={`Key point ${index + 1}`}
                    className="input-field flex-1"
                  />
                  {newNote.keyPoints.length > 1 && (
                    <button
                      onClick={() => removeKeyPoint(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addKeyPoint}
                className="text-primary-600 hover:text-primary-800 text-sm flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Add Key Point</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Practice Questions</label>
            <div className="space-y-4">
              {newNote.practiceQuestions.map((question, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-700">Question {index + 1}</span>
                    {newNote.practiceQuestions.length > 1 && (
                      <button
                        onClick={() => removePracticeQuestion(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={question.question}
                      onChange={(e) => updatePracticeQuestion(index, 'question', e.target.value)}
                      placeholder="Enter the question..."
                      className="input-field"
                    />
                    
                    <textarea
                      value={question.answer}
                      onChange={(e) => updatePracticeQuestion(index, 'answer', e.target.value)}
                      placeholder="Enter the answer (optional)..."
                      rows="2"
                      className="input-field"
                    />
                    
                    <select
                      value={question.difficulty}
                      onChange={(e) => updatePracticeQuestion(index, 'difficulty', e.target.value)}
                      className="input-field w-32"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>
              ))}
              
              <button
                onClick={addPracticeQuestion}
                className="text-primary-600 hover:text-primary-800 text-sm flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Add Practice Question</span>
              </button>
            </div>
          </div>

          <button
            onClick={createRevisionNote}
            disabled={loading || !newNote.topic || !newNote.subject || !newNote.summary}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Revision Note'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Revision;

