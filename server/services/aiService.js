const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require('axios');

class AIService {
  constructor() {
    // Initialize Gemini AI
    this.geminiAI = process.env.GEMINI_API_KEY 
      ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      : null;
    
    // Ollama configuration
    this.ollamaBaseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.ollamaModel = process.env.OLLAMA_MODEL || 'llama2';
  }

  // Check if AI services are available
  async checkAIServices() {
    const services = {
      gemini: false,
      ollama: false
    };

    // Check Gemini
    if (this.geminiAI) {
      try {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        await model.generateContent("test");
        services.gemini = true;
      } catch (error) {
        console.log("Gemini API not available:", error.message);
      }
    }

    // Check Ollama
    try {
      const response = await axios.get(`${this.ollamaBaseURL}/api/tags`);
      services.ollama = response.status === 200;
    } catch (error) {
      console.log("Ollama not available:", error.message);
    }

    return services;
  }

  // Generate study plan using AI
  async generateSmartStudyPlan(userGoal, subject, timeframe, hoursPerDay, userLevel = 'beginner') {
    const prompt = `
    Create a comprehensive study plan for the following requirements:
    
    Goal: ${userGoal}
    Subject: ${subject}
    Timeframe: ${timeframe} days
    Daily Study Time: ${hoursPerDay} hours
    User Level: ${userLevel}
    
    Please provide:
    1. A detailed day-by-day breakdown
    2. Topics with difficulty progression (Easy -> Medium -> Hard)
    3. Estimated time for each topic
    4. Prerequisites and dependencies
    5. Practice recommendations
    
    Format the response as a JSON object with this structure:
    {
      "title": "Generated study plan title",
      "description": "Brief description of the plan",
      "topics": [
        {
          "name": "Topic name",
          "day": 1,
          "estimatedHours": 2,
          "difficulty": "Easy|Medium|Hard",
          "description": "What to learn in this topic",
          "prerequisites": ["prerequisite topics"],
          "practiceRecommendations": ["practice suggestions"]
        }
      ],
      "studyTips": ["helpful study tips"],
      "milestones": ["key milestones to achieve"]
    }
    `;

    try {
      // Try Gemini first
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Try to parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      // Fallback to Ollama
      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error generating study plan:", error);
      throw new Error("Failed to generate AI study plan");
    }
  }

  // Generate practice questions using AI
  async generatePracticeQuestions(topic, difficulty = 'Medium', count = 3) {
    const prompt = `
    Generate ${count} practice questions for the topic: "${topic}"
    Difficulty level: ${difficulty}
    
    For each question, provide:
    1. A clear, specific question
    2. A detailed answer/explanation
    3. Difficulty level (Easy/Medium/Hard)
    4. 2-3 helpful hints
    5. Related concepts to review
    
    Format as JSON:
    {
      "questions": [
        {
          "question": "Question text",
          "answer": "Detailed answer",
          "difficulty": "Easy|Medium|Hard",
          "hints": ["hint 1", "hint 2", "hint 3"],
          "relatedConcepts": ["concept 1", "concept 2"]
        }
      ]
    }
    `;

    try {
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error generating practice questions:", error);
      throw new Error("Failed to generate AI practice questions");
    }
  }

  // Analyze study progress and provide recommendations
  async analyzeProgress(studyPlan, completedTopics, performanceData) {
    const prompt = `
    Analyze the following study progress and provide recommendations:
    
    Study Plan: ${studyPlan.title}
    Subject: ${studyPlan.subject}
    Total Topics: ${studyPlan.topics.length}
    Completed Topics: ${completedTopics.length}
    Progress: ${studyPlan.progress}%
    
    Performance Data: ${JSON.stringify(performanceData)}
    
    Provide analysis and recommendations in JSON format:
    {
      "analysis": {
        "strengths": ["areas where user is doing well"],
        "weaknesses": ["areas that need improvement"],
        "pace": "too fast|good|too slow",
        "difficulty": "too easy|appropriate|too hard"
      },
      "recommendations": [
        "specific actionable recommendations"
      ],
      "motivation": "encouraging message",
      "nextSteps": ["immediate next actions"]
    }
    `;

    try {
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error analyzing progress:", error);
      throw new Error("Failed to analyze progress");
    }
  }

  // Adaptive scheduling based on performance
  async adaptSchedule(studyPlan, missedDays, performanceData) {
    const prompt = `
    Adapt the following study schedule based on performance:
    
    Original Plan: ${studyPlan.title}
    Missed Days: ${missedDays}
    Performance: ${JSON.stringify(performanceData)}
    
    Create an adapted schedule that:
    1. Accounts for missed days
    2. Adjusts difficulty based on performance
    3. Maintains learning objectives
    4. Provides catch-up strategies
    
    Format as JSON:
    {
      "adaptedSchedule": [
        {
          "day": 1,
          "topics": ["topic names"],
          "adjustments": "what changed and why",
          "catchUpStrategy": "how to catch up"
        }
      ],
      "recommendations": ["adaptation recommendations"],
      "newTimeline": "updated timeline if needed"
    }
    `;

    try {
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error adapting schedule:", error);
      throw new Error("Failed to adapt schedule");
    }
  }

  // Chat with AI assistant
  async chatWithAI(message, context = {}) {
    const prompt = `
    You are a helpful AI study assistant. Help the user with their study-related questions.
    
    User Message: ${message}
    Context: ${JSON.stringify(context)}
    
    Provide a helpful, encouraging response that:
    1. Answers their question directly
    2. Provides study tips if relevant
    3. Motivates them to continue learning
    4. Suggests next steps if appropriate
    
    Keep the response conversational and supportive.
    `;

    try {
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
      }

      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error in AI chat:", error);
      return "I'm sorry, I'm having trouble processing your request right now. Please try again later.";
    }
  }

  // Generate revision notes using AI
  async generateRevisionNotes(topic, subject) {
    const prompt = `
    Create comprehensive revision notes for the topic: "${topic}" in the subject: "${subject}"
    
    Include:
    1. Key concepts and definitions
    2. Important formulas or algorithms
    3. Common problems and solutions
    4. Tips and tricks
    5. Related topics to review
    
    Format as JSON:
    {
      "topic": "${topic}",
      "subject": "${subject}",
      "summary": "Brief overview",
      "keyPoints": ["key point 1", "key point 2"],
      "formulas": ["formula 1", "formula 2"],
      "commonProblems": ["problem 1", "problem 2"],
      "tips": ["tip 1", "tip 2"],
      "relatedTopics": ["related topic 1", "related topic 2"]
    }
    `;

    try {
      if (this.geminiAI) {
        const model = this.geminiAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      return await this.generateWithOllama(prompt);
    } catch (error) {
      console.error("Error generating revision notes:", error);
      throw new Error("Failed to generate revision notes");
    }
  }

  // Ollama integration
  async generateWithOllama(prompt) {
    try {
      const response = await axios.post(`${this.ollamaBaseURL}/api/generate`, {
        model: this.ollamaModel,
        prompt: prompt,
        stream: false
      });

      const text = response.data.response;
      
      // Try to parse JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return { error: "Could not parse AI response", rawResponse: text };
    } catch (error) {
      console.error("Ollama error:", error);
      throw new Error("Ollama service unavailable");
    }
  }
}

module.exports = new AIService();
