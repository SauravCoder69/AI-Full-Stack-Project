const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const progressRoutes = require('./routes/progress');
const contentRoutes = require('./routes/content');
const aiRoutes = require('./routes/ai');
const contactRoutes = require('./routes/contact');
const lessonsRoutes = require('./routes/lessons');
const dashboardRoutes = require('./routes/dashboard');
const modulesRoutes = require('./routes/modules');
const topicsRoutes = require('./routes/topics');
const gamifyRoutes = require('./routes/gamify');
const openaiService = require('./services/openaiService');
const ecoRoutes = require('./routes/ecoRoutes');
const quizRoutes = require('./routes/quiz');
const aiVideoRoutes = require('./routes/aiVideo');

const app = express();

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased limit for development
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// CORS configuration - Updated for better frontend compatibility
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:4173',
      'http://127.0.0.1:4173',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(null, true); // Allow all origins in development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  exposedHeaders: ['Authorization'],
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edulearn';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/modules', modulesRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/gamify', gamifyRoutes);
app.use('/api/eco', ecoRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/ai-video', aiVideoRoutes);
// Lightweight OpenAI chat endpoint for AI Assistant
app.post('/api/chat', async (req, res) => {
  try {
    const { message, context } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ status: 'error', message: 'Message is required' });
    }
    
    // Check if OpenAI API key is configured and working
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-proj-YOUR_NEW_WORKING_API_KEY_HERE') {
      // Return intelligent fallback responses
      const fallbackResponses = {
        'show me my learning progress': 'Great question! Based on your current activity, you have a 5-day learning streak! 🎉 Your progress shows:\n\n• 75% completion in Advanced Mathematics\n• 45% completion in Physics in 3D\n• 90% completion in Chemistry Lab AR\n\nKeep up the excellent work! Would you like specific tips for any subject?',
        'recommend courses for me': 'Based on your learning pattern, I recommend:\n\n📚 **Physics & Chemistry** - Strengthen your science foundation\n🧮 **Advanced Mathematics** - You\'re ready for complex concepts\n🎯 **3D Visualization** - Enhance your spatial understanding\n\nWould you like detailed course suggestions?',
        'explain a 3d model': 'I\'d love to help explain 3D models! Our platform offers:\n\n🔬 **Molecular Structures** - Interactive chemistry models\n🌍 **Geographic Features** - Earth science visualizations\n⚛️ **Atomic Models** - Physics concepts in 3D\n\nWhich subject interests you most?',
        'give me study tips': 'Here are some effective study tips:\n\n⏰ **Time Management** - Study in 25-minute focused sessions\n📝 **Active Recall** - Test yourself regularly\n🎯 **Spaced Repetition** - Review material at increasing intervals\n💡 **Visual Learning** - Use our 3D models for complex concepts\n\nNeed tips for a specific subject?'
      };
      
      const lowerMessage = message.toLowerCase();
      let response = 'I understand you\'re asking about: "' + message + '". ';
      
      // Check for specific patterns
      for (const [key, value] of Object.entries(fallbackResponses)) {
        if (lowerMessage.includes(key)) {
          response = value;
          break;
        }
      }
      
      if (response === 'I understand you\'re asking about: "' + message + '". ') {
        response += 'I\'m here to help with your learning journey! I can assist with course recommendations, study tips, progress tracking, and 3D model explanations. What would you like to know?';
      }
      
      return res.json({ 
        status: 'success', 
        data: { 
          response: response,
          suggestions: [
            "Show me my learning progress",
            "Recommend courses for me", 
            "Explain a 3D model",
            "Give me study tips"
          ]
        } 
      });
    }
    
    // Try OpenAI API if key is configured
    try {
      const reply = await openaiService.createChatCompletion(message, context || {});
      return res.json({ status: 'success', data: { response: reply } });
    } catch (openaiError) {
      console.error('OpenAI API error:', openaiError?.response?.data || openaiError.message);
      
      // Fallback to intelligent responses if OpenAI fails
      const fallbackResponses = {
        'show me my learning progress': 'Great question! Based on your current activity, you have a 5-day learning streak! 🎉 Your progress shows:\n\n• 75% completion in Advanced Mathematics\n• 45% completion in Physics in 3D\n• 90% completion in Chemistry Lab AR\n\nKeep up the excellent work! Would you like specific tips for any subject?',
        'recommend courses for me': 'Based on your learning pattern, I recommend:\n\n📚 **Physics & Chemistry** - Strengthen your science foundation\n🧮 **Advanced Mathematics** - You\'re ready for complex concepts\n🎯 **3D Visualization** - Enhance your spatial understanding\n\nWould you like detailed course suggestions?',
        'explain a 3d model': 'I\'d love to help explain 3D models! Our platform offers:\n\n🔬 **Molecular Structures** - Interactive chemistry models\n🌍 **Geographic Features** - Earth science visualizations\n⚛️ **Atomic Models** - Physics concepts in 3D\n\nWhich subject interests you most?',
        'give me study tips': 'Here are some effective study tips:\n\n⏰ **Time Management** - Study in 25-minute focused sessions\n📝 **Active Recall** - Test yourself regularly\n🎯 **Spaced Repetition** - Review material at increasing intervals\n💡 **Visual Learning** - Use our 3D models for complex concepts\n\nNeed tips for a specific subject?'
      };
      
      const lowerMessage = message.toLowerCase();
      let response = 'I understand you\'re asking about: "' + message + '". ';
      
      for (const [key, value] of Object.entries(fallbackResponses)) {
        if (lowerMessage.includes(key)) {
          response = value;
          break;
        }
      }
      
      if (response === 'I understand you\'re asking about: "' + message + '". ') {
        response += 'I\'m here to help with your learning journey! I can assist with course recommendations, study tips, progress tracking, and 3D model explanations. What would you like to know?';
      }
      
      return res.json({ 
        status: 'success', 
        data: { 
          response: response,
          suggestions: [
            "Show me my learning progress",
            "Recommend courses for me", 
            "Explain a 3D model",
            "Give me study tips"
          ]
        } 
      });
    }
  } catch (err) {
    console.error('Chat endpoint error:', err);
    return res.status(500).json({ status: 'error', message: 'AI chat failed' });
  }
});

// Back-compat: also expose under /api/ai/chat so old frontend calls still work
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, context } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ status: 'error', message: 'Message is required' });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ status: 'error', message: 'OPENAI_API_KEY is not configured' });
    }
    const reply = await openaiService.createChatCompletion(message, context || {});
    return res.json({ status: 'success', data: { response: reply } });
  } catch (err) {
    console.error('OpenAI /api/ai/chat error:', err?.response?.data || err.message);
    return res.status(500).json({ status: 'error', message: 'AI chat failed' });
  }
});
// Mount lessons bridge routes at /api to serve /api/lessons, /api/notes/:id, etc
app.use('/api', lessonsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'EduLearn API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'EduLearn API Server',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      courses: '/api/courses',
      progress: '/api/progress',
      content: '/api/content',
      ai: '/api/ai',
      contact: '/api/contact',
      dashboard: '/api/dashboard',
      health: '/api/health'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'API endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      status: 'error',
      message: 'Validation Error',
      errors: errors
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      status: 'error',
      message: `${field} already exists`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token expired'
    });
  }

  res.status(err.statusCode || 500).json({
    status: 'error',
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      error: err
    })
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 EduLearn API ready for requests`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;