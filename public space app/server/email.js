// server/email.js
const nodemailer = require('nodemailer');

const sendInvoice = async (email, plan, amount) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_FROM,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Internship Plan Invoice',
    text: `Thank you for subscribing to the ${plan} plan.\nAmount: ₹${amount}\nPlan: ${plan}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

module.exports = { sendInvoice };
