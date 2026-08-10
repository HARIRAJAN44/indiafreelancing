const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware'); // Should add admin check middleware
const { getDashboardStats } = require('../controllers/adminController');

// Simple Admin Check Middleware
const adminAuth = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Access denied. Admins only.' });
    }
    next();
};

router.get('/stats', auth, adminAuth, getDashboardStats);

module.exports = router;
