const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const nodemailer = require('./email');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Simulated user DB
const dbPath = path.join(__dirname, 'userDB.json');
let userDB = require(dbPath);

// Razorpay instance
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET,
});

// Subscription plans
const plans = {
    free: { amount: 0, limit: 1 },
    bronze: { amount: 10000, limit: 3 },     // ₹100 * 100
    silver: { amount: 30000, limit: 5 },     // ₹300 * 100
    gold: { amount: 100000, limit: Infinity } // ₹1000 * 100
};

// Create Razorpay order
router.post('/create-order', async (req, res) => {
    const { username, plan } = req.body;

    if (!plans[plan]) {
        return res.status(400).json({ message: 'Invalid plan selected.' });
    }

    const amount = plans[plan].amount;

    try {
        const order = await razorpay.orders.create({
            amount: amount,
            currency: 'INR',
            receipt: `receipt_order_${Date.now()}`
        });

        res.json({ orderId: order.id });
    } catch (error) {
        console.error('Order creation failed:', error);
        res.status(500).json({ message: 'Payment initiation failed' });
    }
});

// Confirm payment and trigger email
router.post('/confirm', (req, res) => {
    const { username, plan } = req.body;

    if (!plans[plan]) {
        return res.status(400).json({ message: 'Invalid plan.' });
    }

    const user = userDB[username];
    if (!user) {
        return res.status(404).json({ message: 'User not found.' });
    }

    user.plan = plan;
    user.internshipLimit = plans[plan].limit;
    user.paymentDate = new Date().toISOString();

    // Write to file
    fs.writeFileSync(dbPath, JSON.stringify(userDB, null, 2));

    // Send email
    const subject = `Subscription Confirmed: ${plan.toUpperCase()} Plan`;
    const text = `
Hi ${username},

Thank you for subscribing to the ${plan.toUpperCase()} Plan.
You can now apply for up to ${plans[plan].limit === Infinity ? 'unlimited' : plans[plan].limit} internships.

Plan Amount: ₹${plans[plan].amount / 100}
Payment Date: ${new Date().toLocaleString('en-IN')}

Regards,
Internship Portal Team
    `;

    nodemailer.sendEmail(user.email, subject, text);

    res.json({ message: 'Subscription activated and email sent.' });
});

module.exports = router;
