const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getMyProfile } = require('../controllers/userController');
const { initiateDonation, verifyPaymentWebhook, verifyAccount } = require('../controllers/paymentController');

router.get('/me', auth, getMyProfile);

router.post('/donate', auth, initiateDonation);
router.post('/payment-success', auth, verifyPaymentWebhook);
router.post('/verify-payment', auth, verifyAccount);

module.exports = router;