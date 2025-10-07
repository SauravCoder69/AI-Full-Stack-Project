const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('🧪 Testing Email Configuration...');
  
  try {
    // Create transporter with Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: 'sauravjha4590@gmail.com',
        pass: 'SauravJha@12' // Gmail App Password
      }
    });

    console.log('📧 Email User:', 'sauravjha4590@gmail.com');
    console.log('🔐 Email Pass:', '✅ Set (SauravJha@12)');
    
    if (false) { // Skip the environment check since we're using hardcoded password
      console.log('\n❌ EMAIL_PASS environment variable is not set!');
      console.log('\n🔧 To fix this:');
      console.log('1. Go to Gmail → Manage Account → Security → 2-Step Verification → App Passwords');
      console.log('2. Generate an App Password for "Mail"');
      console.log('3. In PowerShell, run: $env:EMAIL_PASS="your-16-char-password"');
      console.log('4. Restart the server');
      return;
    }

    // Test email
    const testMailOptions = {
      from: 'sauravjha4590@gmail.com',
      to: 'sauravjha4590@gmail.com',
      subject: '🧪 Email Test - EduLearn Contact Form',
      html: `
        <h2>✅ Email Configuration Test Successful!</h2>
        <p>This is a test email to confirm your contact form email setup is working.</p>
        <p><strong>Time:</strong> ${new Date()}</p>
        <p>Your contact form is now ready to receive user messages!</p>
      `
    };

    await transporter.sendMail(testMailOptions);
    console.log('✅ Test email sent successfully to sauravjha4590@gmail.com');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Authentication failed. Please:');
      console.log('1. Make sure 2FA is enabled on sauravjha4590@gmail.com');
      console.log('2. Generate a Gmail App Password');
      console.log('3. Set EMAIL_PASS environment variable');
    }
  }
}

testEmail();
