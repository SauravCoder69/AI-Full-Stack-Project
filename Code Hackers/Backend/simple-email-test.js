// Simple email test without authentication for immediate testing
const nodemailer = require('nodemailer');

async function sendSimpleEmail() {
  console.log('📧 Sending simple test email...');
  
  try {
    // Create a test account using Ethereal Email (for testing)
    let testAccount = await nodemailer.createTestAccount();
    
    // Create transporter using test account
    let transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    
    // Send test email
    let info = await transporter.sendMail({
      from: '"EduLearn Contact" <contact@edulearn.com>',
      to: 'sauravjha4590@gmail.com',
      subject: '🧪 Test Contact Form Submission',
      html: `
        <h2>Test Contact Form Submission</h2>
        <p><strong>Name:</strong> Test User</p>
        <p><strong>Email:</strong> test@example.com</p>
        <p><strong>Subject:</strong> Test Message</p>
        <p><strong>Message:</strong> This is a test message to verify email functionality.</p>
        <p><strong>Time:</strong> ${new Date()}</p>
      `
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('🔗 Preview URL:', nodemailer.getTestMessageUrl(info));
    console.log('\nNote: This is a test email service. For real emails, you need to set up Gmail App Password.');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
  }
}

sendSimpleEmail();
