const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

// Create Payment Session (Mock)
exports.createPaymentSession = async (req, res) => {
    try {
        const { jobId, freelancerId, amount } = req.body;
        const clientId = req.user.id;

        const payment = await Payment.create({
            jobId,
            clientId,
            freelancerId,
            amount,
            status: 'pending'
        });

        // In a real app, you'd use Stripe here:
        // const session = await stripe.checkout.sessions.create({...})

        const mockSessionUrl = `http://localhost:5173/payment-success?paymentId=${payment.id}`;

        res.json({ url: mockSessionUrl, paymentId: payment.id });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Confirm Payment
exports.confirmPayment = async (req, res) => {
    try {
        const { paymentId } = req.params;
        const payment = await Payment.findByPk(paymentId);

        if (!payment) return res.status(404).json({ msg: 'Payment not found' });

        payment.status = 'completed';
        payment.transactionId = 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase();
        await payment.save();

        // Notify Freelancer
        await Notification.create({
            userId: payment.freelancerId,
            title: 'Payment Received',
            message: `You have received a payment of ₹${payment.amount} for your work.`,
            type: 'payment_received',
            link: '/dashboard'
        });

        res.json({ msg: 'Payment completed successfully', payment });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
