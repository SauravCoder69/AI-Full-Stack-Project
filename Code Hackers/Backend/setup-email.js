/**
 * Email Setup Guide for Contact Form
 * 
 * To enable email notifications when users submit contact forms:
 * 
 * 1. Enable 2-Factor Authentication on your Gmail account (sauravjha4590@gmail.com)
 * 2. Generate an App Password:
 *    - Go to Google Account Settings > Security > 2-Step Verification > App Passwords
 *    - Select "Mail" and generate a password
 *    - Copy the 16-character password
 * 
 * 3. Set the environment variable:
 *    Windows PowerShell: $env:EMAIL_PASS="your-16-char-app-password"
 *    Windows CMD: set EMAIL_PASS=your-16-char-app-password
 *    Linux/Mac: export EMAIL_PASS="your-16-char-app-password"
 * 
 * 4. Restart the server after setting the environment variable
 * 
 * Alternative: You can also edit the contact.js file directly and replace 
 * 'your-gmail-app-password' with your actual app password (line 293)
 */

console.log('📧 Email Setup Instructions:');
console.log('1. Enable 2FA on Gmail account: sauravjha4590@gmail.com');
console.log('2. Generate Gmail App Password');
console.log('3. Set environment variable: EMAIL_PASS');
console.log('4. Restart the server');
console.log('');
console.log('For testing without email, the contact form will still save to database.');
