const User = require('../models/User');
const Proposal = require('../models/Proposal');
const Donation = require('../models/Donation');
const axios = require('axios');
exports.initiateDonation = async (req, res) => {
  const { amount, proposalId } = req.body;
  const userId = req.user.id;
  try {
    const redirectUri = `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment-webhook`;
    const customReceipt = `${userId}|${proposalId}`;
    const response = await axios.post(
      'https://pay.ayushshukla8920.me/api/v1/orders/',
      {
        amount: Number(amount),
        receipt: customReceipt,
        redirectUri: redirectUri
      },
      {
        headers: {
          'x-client-id': process.env.PAY_CLIENT_ID,
          'x-client-secret': process.env.PAY_CLIENT_SECRET,
          'Content-Type': 'application/json'
        }
      }
    );
    const orderData = response.data;
    res.json({ 
      success: true, 
      short_url: orderData.short_url 
    });
  } catch (err) {
    console.error("Payment API Error:", err.response?.data || err.message);
    res.status(500).json({ msg: "Payment initiation failed" });
  }
};
exports.verifyPaymentWebhook = async (req, res) => {
  const { oid } = req.body;
  try {
    const response = await axios.get(
      `https://pay.ayushshukla8920.me/api/v1/orders/${oid}`,
      { headers: { 'x-client-id': process.env.PAY_CLIENT_ID, 'x-client-secret': process.env.PAY_CLIENT_SECRET } }
    );
    const gatewayData = response.data;
    if (gatewayData.status === "paid") {
      const receiptString = gatewayData.receipt || gatewayData.reciept;
      if (!receiptString) return res.status(400).json({ msg: "Metadata missing" });
      const parts = receiptString.split('|');
      const type = parts[0];
      if (type === "VERIFY") {
         const userId = parts[1];
         await User.findByIdAndUpdate(userId, { isVerified: true });
         return res.json({ success: true, type: "verification" });
      }
      const userId = parts[0];
      const proposalId = parts[1];
      const existing = await Donation.findOne({ paymentId: oid });
      if (existing) return res.json({ success: true, proposalId, msg: "Already processed" });
      const newDonation = new Donation({
        user: userId,
        proposal: proposalId,
        amount: gatewayData.amount,
        paymentId: oid,
        status: 'completed'
      });
      await newDonation.save();
      await Proposal.findByIdAndUpdate(proposalId, { $inc: { "crowdfunding.raisedAmount": gatewayData.amount } });
      await User.findByIdAndUpdate(userId, { isVerified: true });
      return res.json({ success: true, proposalId, type: "donation" });
    } else {
      res.json({ success: false, msg: "Payment not paid" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Verification failed" });
  }
};
exports.verifyAccount = async (req, res) => {
  const userId = req.user.id;
  const amount = 1;
  try {
    const redirectUri = `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment-webhook`;
    const customReceipt = `VERIFY|${userId}`;

    const response = await axios.post(
      'https://pay.ayushshukla8920.me/api/v1/orders/',
      {
        amount: Number(amount),
        receipt: customReceipt,
        redirectUri: redirectUri
      },
      {
        headers: {
          'x-client-id': process.env.PAY_CLIENT_ID,
          'x-client-secret': process.env.PAY_CLIENT_SECRET,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json({ 
      success: true, 
      short_url: response.data.short_url 
    });
  } catch (err) {
    console.error("Verification Init Error:", err.message);
    res.status(500).json({ msg: "Verification init failed" });
  }
};