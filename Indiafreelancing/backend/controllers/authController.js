const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const { Op } = require('sequelize');

// Helper to generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.register = async (req, res) => {
    const { name, email, password, role, skills, hourlyRate, location, availability } = req.body;

    try {
        let user = await User.findOne({ where: { email } });

        // If user exists and is verified, don't allow registration
        if (user && user.isVerified) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // Skills handling
        let skillsArray = skills;
        if (typeof skills === 'string') {
            skillsArray = skills.split(',').map(s => s.trim());
        }

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (user && !user.isVerified) {
            // Update existing unverified user
            user.otpCode = otp;
            user.otpExpires = otpExpires;
            user.name = name;
            user.password = password;
            user.role = role;
            user.skills = skillsArray;
            user.hourlyRate = hourlyRate;
            user.location = location;
            user.availability = availability;
            await user.save();
        } else {
            // Create new user
            user = await User.create({
                name,
                email,
                password,
                role,
                skills: skillsArray,
                hourlyRate,
                location,
                availability,
                otpCode: otp,
                otpExpires: otpExpires,
                isVerified: false
            });
        }

        // Send OTP via Email
        try {
            await sendEmail({
                email: user.email,
                subject: 'Email Verification - IndiaFreelancing',
                message: `Your verification code is ${otp}. It expires in 10 minutes.`,
                html: `<h1>Email Verification</h1><p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`
            });
        } catch (emailErr) {
            console.error('Email could not be sent', emailErr);
            // We still created the user, but couldn't send the email.
            // In a real app, you might want to handle this differently.
        }

        res.status(200).json({
            msg: 'OTP sent to email. Please verify.',
            email: user.email
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await User.findOne({
            where: {
                email,
                otpCode: otp,
                otpExpires: { [Op.gt]: new Date() }
            }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        user.isVerified = true;
        user.otpCode = null;
        user.otpExpires = null;
        await user.save();

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret',
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user, msg: 'Email verified successfully!' });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.resendOTP = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (user.isVerified) {
            return res.status(400).json({ msg: 'User is already verified' });
        }

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        user.otpCode = otp;
        user.otpExpires = otpExpires;
        await user.save();

        await sendEmail({
            email: user.email,
            subject: 'New Verification Code - IndiaFreelancing',
            message: `Your new verification code is ${otp}. It expires in 10 minutes.`,
            html: `<h1>Email Verification</h1><p>Your new verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`
        });

        res.json({ msg: 'OTP resent successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        if (password !== user.password) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        if (!user.isVerified) {
            return res.status(401).json({
                msg: 'Please verify your email first',
                unverified: true,
                email: user.email
            });
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret',
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
