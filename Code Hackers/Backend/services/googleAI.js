const { GoogleGenerativeAI } = require('@google/generative-ai');

// Prefer environment variable for security
// Use env key if set, otherwise fall back to provided key
const apiKey = process.env.GOOGLE_GEMINI_API_KEY || 'AIzaSyBl3YMY0A7AP0QGSRXsu7d78tDwGLjVeJE';
if (!process.env.GOOGLE_GEMINI_API_KEY) {
  console.warn('[GoogleAI] Using fallback API key from code. For production, set GOOGLE_GEMINI_API_KEY in Backend/.env');
}
const genAI = new GoogleGenerativeAI(apiKey);

class GoogleAIService {
  constructor() {
    // Use the correct public model id
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  /**
   * Generate AI response for educational chat
   * @param {string} message - User's message
   * @param {Object} context - Learning context (subject, grade, user progress)
   * @param {Object} user - User information
   * @returns {Promise<string>} - AI generated response
   */
  async generateEducationalResponse(message, context = {}, user = {}) {
    try {
      // Build educational context prompt
      const systemPrompt = this.buildEducationalPrompt(context, user);
      const fullPrompt = `${systemPrompt}\n\nStudent Question: ${message}\n\nProvide a helpful, educational response:`;

      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Google AI Error:', error);
      return this.getFallbackResponse(message, context);
    }
  }

  /**
   * Generate AI insights for learning progress
   * @param {Object} userProgress - User's learning progress data
   * @param {Object} user - User information
   * @returns {Promise<Array>} - Array of AI insights
   */
  async generateLearningInsights(userProgress, user) {
    try {
      const prompt = `
        Analyze this student's learning progress and provide 3-5 personalized insights:
        
        Student: ${user.name}
        Grade: ${user.grade}
        Learning Streak: ${user.learningStreak} days
        Total Study Hours: ${user.totalStudyHours}
        
        Progress Data:
        ${JSON.stringify(userProgress, null, 2)}
        
        Provide insights in this JSON format:
        [
          {
            "type": "achievement|suggestion|warning|positive",
            "title": "Insight Title",
            "content": "Detailed insight message",
            "priority": "high|medium|low"
          }
        ]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      
      try {
        return JSON.parse(response.text());
      } catch (parseError) {
        return this.getFallbackInsights(userProgress, user);
      }
    } catch (error) {
      console.error('AI Insights Error:', error);
      return this.getFallbackInsights(userProgress, user);
    }
  }

  /**
   * Generate personalized course recommendations
   * @param {Object} user - User information
   * @param {Array} availableCourses - Available courses
   * @param {Array} userProgress - User's progress
   * @returns {Promise<Array>} - Recommended courses with AI reasoning
   */
  async generateCourseRecommendations(user, availableCourses, userProgress) {
    try {
      const prompt = `
        As an AI education advisor, recommend the best courses for this student:
        
        Student Profile:
        - Name: ${user.name}
        - Grade: ${user.grade}
        - Preferred Subjects: ${user.preferences?.subjects?.join(', ') || 'Not specified'}
        - Difficulty Level: ${user.preferences?.difficulty || 'intermediate'}
        - Learning Streak: ${user.learningStreak} days
        
        Available Courses:
        ${availableCourses.map(course => `- ${course.title} (${course.subject}, ${course.difficulty})`).join('\n')}
        
        Current Progress:
        ${userProgress.map(p => `- ${p.course?.title}: ${p.averageProgress}% complete`).join('\n')}
        
        Recommend 3-5 courses with reasoning. Format as JSON:
        [
          {
            "courseId": "course_id",
            "reason": "Why this course is recommended",
            "priority": "high|medium|low"
          }
        ]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      
      try {
        return JSON.parse(response.text());
      } catch (parseError) {
        return this.getFallbackRecommendations(availableCourses, user);
      }
    } catch (error) {
      console.error('AI Recommendations Error:', error);
      return this.getFallbackRecommendations(availableCourses, user);
    }
  }

  /**
   * Generate AI tips for specific topics
   * @param {Object} topic - Topic information
   * @param {string} userLevel - User's current level
   * @returns {Promise<Array>} - Array of AI tips
   */
  async generateTopicTips(topic, userLevel = 'intermediate') {
    try {
      const prompt = `
        Generate 3-4 helpful learning tips for this topic:
        
        Topic: ${topic.title}
        Subject: ${topic.subject}
        Grade: ${topic.grade}
        Difficulty: ${topic.difficulty}
        Description: ${topic.description}
        Student Level: ${userLevel}
        
        Provide practical, actionable tips in JSON format:
        [
          {
            "type": "concept|tip|warning|example",
            "title": "Tip Title",
            "content": "Detailed tip content",
            "time": "5:30"
          }
        ]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      
      try {
        return JSON.parse(response.text());
      } catch (parseError) {
        return this.getFallbackTips(topic);
      }
    } catch (error) {
      console.error('AI Tips Error:', error);
      return this.getFallbackTips(topic);
    }
  }

  /**
   * Build educational context prompt
   */
  buildEducationalPrompt(context, user) {
    return `
      You are an AI educational assistant for an e-learning platform. Your role is to:
      - Help students understand concepts clearly
      - Provide step-by-step explanations
      - Encourage learning and curiosity
      - Adapt to the student's grade level and subject
      
      Student Context:
      - Name: ${user.name || 'Student'}
      - Grade: ${user.grade || 'Not specified'}
      - Subject Context: ${context.subject || 'General'}
      - Current Topic: ${context.topic || 'General discussion'}
      - Difficulty Preference: ${user.preferences?.difficulty || 'intermediate'}
      
      Guidelines:
      - Keep responses educational and encouraging
      - Use appropriate language for the grade level
      - Provide examples when helpful
      - Suggest related topics or resources when relevant
      - If asked about non-educational topics, gently redirect to learning
    `;
  }

  /**
   * Fallback response when AI fails
   */
  getFallbackResponse(message, context) {
    const responses = [
      `That's a great question about ${context.subject || 'this topic'}! Let me help you understand this concept better.`,
      `I can see you're working on ${context.topic || 'an interesting topic'}. Here's what I think might help:`,
      `Based on your question, I'd recommend focusing on the fundamentals first. Would you like me to explain the basics?`,
      `This is a common question in ${context.subject || 'this subject'}. Let me break it down for you step by step.`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * Fallback insights when AI fails
   */
  getFallbackInsights(userProgress, user) {
    const insights = [];
    
    if (user.learningStreak > 0) {
      insights.push({
        type: 'achievement',
        title: 'Learning Streak',
        content: `Great job maintaining a ${user.learningStreak}-day learning streak!`,
        priority: 'high'
      });
    }

    if (userProgress.length > 0) {
      const avgProgress = userProgress.reduce((sum, p) => sum + p.averageProgress, 0) / userProgress.length;
      if (avgProgress > 70) {
        insights.push({
          type: 'positive',
          title: 'Excellent Progress',
          content: `You're doing great with ${Math.round(avgProgress)}% average progress!`,
          priority: 'medium'
        });
      }
    }

    return insights;
  }

  /**
   * Fallback recommendations when AI fails
   */
  getFallbackRecommendations(courses, user) {
    const userSubjects = user.preferences?.subjects || [];
    return courses
      .filter(course => userSubjects.includes(course.subject))
      .slice(0, 3)
      .map(course => ({
        courseId: course._id,
        reason: `Matches your interest in ${course.subject}`,
        priority: 'medium'
      }));
  }

  /**
   * Fallback tips when AI fails
   */
  getFallbackTips(topic) {
    return [
      {
        type: 'tip',
        title: 'Study Tip',
        content: `Break down ${topic.title} into smaller, manageable concepts`,
        time: '0:00'
      },
      {
        type: 'concept',
        title: 'Key Concept',
        content: `Focus on understanding the fundamentals of ${topic.subject}`,
        time: '5:00'
      }
    ];
  }
}

module.exports = new GoogleAIService();
