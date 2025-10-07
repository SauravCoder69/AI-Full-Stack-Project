const googleAI = require('./services/googleAI');

async function testGoogleAI() {
  console.log('🧪 Testing Google AI Integration...\n');

  // Test user context
  const testUser = {
    name: 'Roushan Vishwakarma',
    grade: 'B.Tech',
    preferences: {
      subjects: ['Computer Science', 'Mathematics'],
      difficulty: 'advanced'
    }
  };

  const testContext = {
    subject: 'Mathematics',
    topic: 'Calculus'
  };

  try {
    // Test 1: Educational Response
    console.log('📚 Test 1: Educational Response');
    console.log('Question: "Explain derivatives in calculus"');
    
    const response = await googleAI.generateEducationalResponse(
      "Explain derivatives in calculus", 
      testContext, 
      testUser
    );
    
    console.log('AI Response:', response);
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Learning Insights
    console.log('🎯 Test 2: Learning Insights');
    
    const mockProgress = [
      {
        course: { title: 'Advanced Calculus', subject: 'Mathematics' },
        averageProgress: 75,
        completedTopics: 8,
        totalTopics: 12
      }
    ];
    
    const insights = await googleAI.generateLearningInsights(mockProgress, testUser);
    console.log('AI Insights:', JSON.stringify(insights, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 3: Topic Tips
    console.log('💡 Test 3: Topic Tips');
    
    const mockTopic = {
      title: 'Introduction to Derivatives',
      subject: 'Mathematics',
      grade: 'B.Tech',
      difficulty: 'Intermediate',
      description: 'Understanding the concept of derivatives and their applications'
    };
    
    const tips = await googleAI.generateTopicTips(mockTopic, 'advanced');
    console.log('AI Tips:', JSON.stringify(tips, null, 2));

    console.log('\n✅ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testGoogleAI();
