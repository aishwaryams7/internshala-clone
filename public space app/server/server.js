// server/server.js
require('dotenv').config();
const express = require('express');
const Razorpay = require('razorpay');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const allowedHour = 10;

app.post('/create-order', async (req, res) => {
  const hour = new Date().getHours();
  if (hour !== allowedHour) {
    return res.status(403).json({ message: 'Payments allowed only between 10-11 AM IST.' });
  }

  const { plan, amount, email } = req.body;
  const options = {
    amount: amount * 100,
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  };

  try {
    const order = await razorpay.orders.create(options);
    res.json({ orderId: order.id });
  } catch (err) {
    res.status(500).json({ message: 'Order creation failed', error: err });
  }
});

app.post('/send-invoice', async (req, res) => {
  const { email, plan, amount } = req.body;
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
    text: `Thank you for subscribing to the ${plan} plan.
Amount: ₹${amount}
Plan Details: ${plan === 'Free' ? '1 internship' : plan === 'Bronze' ? '3 internships' : plan === 'Silver' ? '5 internships' : 'Unlimited internships'}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ message: 'Invoice sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Email sending failed', error });
  }
});

app.listen(5000, () => console.log('Server is running on port 5000'));
