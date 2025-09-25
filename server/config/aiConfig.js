// AI Configuration
module.exports = {
  // Gemini API Configuration
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-pro',
    maxTokens: 2048,
    temperature: 0.7
  },
  
  // Ollama Configuration
  ollama: {
    baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    model: process.env.OLLAMA_MODEL || 'llama2',
    timeout: 30000
  },
  
  // AI Service Settings
  settings: {
    maxRetries: 3,
    retryDelay: 1000,
    fallbackToOllama: true
  }
};
