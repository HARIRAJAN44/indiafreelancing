const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

router.post('/create-session', auth, paymentController.createPaymentSession);
router.post('/confirm/:paymentId', auth, paymentController.confirmPayment);

module.exports = router;
