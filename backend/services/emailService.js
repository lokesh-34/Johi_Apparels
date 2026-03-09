const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 465,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send quote email to customer
const sendQuoteEmail = async (quote, pdfBuffer) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Johi Apparels" <${process.env.EMAIL_USER}>`,
    to: quote.customer.email,
    subject: `Your Quote ${quote.quoteNumber} from Johi Apparels`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0f172a; padding: 20px; text-align: center;">
          <h1 style="color: #c9a96e; margin: 0;">Johi Apparels</h1>
          <p style="color: #b4b4b4; margin: 5px 0 0;">Premium Custom Apparel</p>
        </div>
        
        <div style="padding: 30px; background: #f8fafc;">
          <h2 style="color: #0f172a; margin-top: 0;">Hello ${quote.customer.name},</h2>
          
          <p style="color: #475569; line-height: 1.6;">
            Thank you for your interest in Johi Apparels! Please find attached your customized quote 
            <strong>${quote.quoteNumber}</strong>.
          </p>
          
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #0f172a; margin-top: 0;">Quote Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Items:</td>
                <td style="padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;">
                  ${quote.items.length} product(s)
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Total Quantity:</td>
                <td style="padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;">
                  ${quote.items.reduce((sum, item) => sum + item.quantity, 0)} units
                </td>
              </tr>
              <tr style="border-top: 1px solid #e2e8f0;">
                <td style="padding: 12px 0; color: #0f172a; font-weight: 600;">Grand Total:</td>
                <td style="padding: 12px 0; text-align: right; color: #c9a96e; font-weight: 700; font-size: 1.2em;">
                  ₹${quote.grandTotal.toFixed(2)}
                </td>
              </tr>
            </table>
          </div>
          
          <p style="color: #475569; line-height: 1.6;">
            This quote is valid for <strong>30 days</strong> from the date of issue. 
            To proceed with your order or if you have any questions, please contact us.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="tel:+919003342370" 
               style="display: inline-block; background: #c9a96e; color: #0f172a; text-decoration: none; 
                      padding: 12px 30px; border-radius: 5px; font-weight: 600;">
              Contact Us
            </a>
          </div>
        </div>
        
        <div style="background: #0f172a; padding: 20px; text-align: center;">
          <p style="color: #c9a96e; margin: 0 0 10px; font-weight: 600;">Johi Apparels</p>
          <p style="color: #b4b4b4; margin: 0; font-size: 12px;">
            Tirupur, Tamil Nadu - 641001, India<br>
            +91 9003342370 | +91 9003295570<br>
            johi_apparels@johi.com
          </p>
        </div>
      </div>
    `,
    attachments: [
      {
        filename: `${quote.quoteNumber}-johi-apparels.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ]
  };

  await transporter.sendMail(mailOptions);
  console.log(`Quote email sent to ${quote.customer.email}`);
};

// Send notification to admin about new quote
const sendAdminNotification = async (quote) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Johi Apparels System" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Quote Request: ${quote.quoteNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0f172a;">New Quote Request Received</h2>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px;">
          <p><strong>Quote Number:</strong> ${quote.quoteNumber}</p>
          <p><strong>Customer:</strong> ${quote.customer.name}</p>
          <p><strong>Email:</strong> ${quote.customer.email}</p>
          <p><strong>Phone:</strong> ${quote.customer.phone || 'Not provided'}</p>
          <p><strong>Company:</strong> ${quote.customer.company || 'Not provided'}</p>
          <p><strong>Total Items:</strong> ${quote.items.length}</p>
          <p><strong>Total Quantity:</strong> ${quote.items.reduce((sum, item) => sum + item.quantity, 0)} units</p>
          <p><strong>Grand Total:</strong> ₹${quote.grandTotal.toFixed(2)}</p>
        </div>
        
        <p style="margin-top: 20px;">
          <a href="${process.env.ADMIN_URL}" style="background: #c9a96e; color: #0f172a; 
             padding: 10px 20px; text-decoration: none; border-radius: 5px;">
            View in Admin Panel
          </a>
        </p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Admin notification sent');
  } catch (error) {
    console.error('Failed to send admin notification:', error);
  }
};

module.exports = { sendQuoteEmail, sendAdminNotification };
