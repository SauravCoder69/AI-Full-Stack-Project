const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up EduLearn Platform...\n');

// Backend .env content
const backendEnv = `# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://Sauravjha4575:SauravJha%4012@learning.dorufoq.mongodb.net/learningDB?retryWrites=true&w=majority&appName=Learning
MONGODB_TEST_URI=mongodb://localhost:27017/edulearn_test

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_edulearn_2024
JWT_EXPIRE=7d

# Cloudinary (for file uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000

# AI Service (optional)
OPENAI_API_KEY=your_openai_api_key`;

// Frontend .env content
const frontendEnv = `# API Configuration
VITE_API_URL=http://localhost:5000/api

# App Configuration
VITE_APP_NAME=EduLearn
VITE_APP_VERSION=1.0.0

# Environment
VITE_NODE_ENV=development`;

try {
  // Create backend .env
  const backendEnvPath = path.join(__dirname, 'Backend', '.env');
  fs.writeFileSync(backendEnvPath, backendEnv);
  console.log('✅ Created Backend/.env');

  // Create frontend .env
  const frontendEnvPath = path.join(__dirname, 'Frontend', '.env');
  fs.writeFileSync(frontendEnvPath, frontendEnv);
  console.log('✅ Created Frontend/.env');

  console.log('\n🎉 Setup completed successfully!');
  console.log('\nNext steps:');
  console.log('1. Install dependencies:');
  console.log('   cd Backend && npm install');
  console.log('   cd Frontend && npm install');
  console.log('\n2. Start the application:');
  console.log('   Windows: start.bat');
  console.log('   Linux/Mac: ./start.sh');
  console.log('\n3. Or start manually:');
  console.log('   Backend: cd Backend && npm run dev');
  console.log('   Frontend: cd Frontend && npm run dev');

} catch (error) {
  console.error('❌ Setup failed:', error.message);
  console.log('\nManual setup required:');
  console.log('1. Copy Backend/env.example to Backend/.env');
  console.log('2. Copy Frontend/env.example to Frontend/.env');
  console.log('3. Update the .env files with the content shown in INTEGRATION_GUIDE.md');
}
