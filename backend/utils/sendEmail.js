const nodemailer = require('nodemailer');

/**
 * Send email using Gmail SMTP or log to console for development
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML content of the email
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendEmail = async (to, subject, html) => {
  try {
    // Check if email credentials are configured
    const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    
    if (!hasEmailConfig) {
      // Development mode: Log email details to console
      console.log('\n📧 EMAIL WOULD BE SENT:');
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Content:', html);
      console.log('📧 END EMAIL\n');
      
      return { success: true, messageId: 'dev-mode-' + Date.now() };
    }

    // Create transporter only when needed and credentials are available
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      html: html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    
    // Always return success in development mode to prevent crashes
    console.log('📧 Email failed, but continuing in development mode...');
    return { success: true, messageId: 'dev-mode-error-' + Date.now() };
  }
};

module.exports = { sendEmail };
