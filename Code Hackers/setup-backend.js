#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up EduLearn Backend...\n');

// Create .env file from template
const envTemplatePath = path.join(__dirname, 'Backend', 'env.template');
const envPath = path.join(__dirname, 'Backend', '.env');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envTemplatePath)) {
    fs.copyFileSync(envTemplatePath, envPath);
    console.log('✅ Created .env file from template');
  } else {
    // Create .env file with default values
    const envContent = `# EduLearn Backend Environment Configuration

# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb+srv://Sauravjha4575:SauravJha%4012@learning.dorufoq.mongodb.net/learningDB?retryWrites=true&w=majority&appName=Learning

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_edulearn_2024
JWT_EXPIRE=7d

# Frontend Configuration
FRONTEND_URL=http://localhost:3000

# Email Configuration (Optional - for contact form)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Cloudinary Configuration (Optional - for file uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

# Security
BCRYPT_ROUNDS=12

# AI Configuration (Optional - for AI features)
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key

# Logging
LOG_LEVEL=info`;

    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file with default values');
  }
} else {
  console.log('ℹ️  .env file already exists');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'Backend', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  const { execSync } = require('child_process');
  try {
    execSync('npm install', { 
      cwd: path.join(__dirname, 'Backend'), 
      stdio: 'inherit' 
    });
    console.log('✅ Dependencies installed successfully');
  } catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    process.exit(1);
  }
} else {
  console.log('ℹ️  Dependencies already installed');
}

console.log('\n🎉 Backend setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Review and update the .env file in the Backend directory');
console.log('2. Start the backend server: cd Backend && npm run dev');
console.log('3. Test the API: http://localhost:5000/api/health');
console.log('\n🔗 Available endpoints:');
console.log('- Health: GET /api/health');
console.log('- Auth: POST /api/auth/register, POST /api/auth/login');
console.log('- Users: GET /api/users');
console.log('- Courses: GET /api/courses');
console.log('- Content: GET /api/content/subjects, GET /api/content/classes');
console.log('- Progress: GET /api/progress');
console.log('- AI: GET /api/ai/models');
console.log('- Contact: POST /api/contact');
