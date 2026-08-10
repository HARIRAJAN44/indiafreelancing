require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, sequelize } = require('./config/db');

// Import Models to setup associations
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Message = require('./models/Message');
const Notification = require('./models/Notification');
const Payment = require('./models/Payment');

// Define Associations
User.hasMany(Job, { foreignKey: 'employerId', as: 'postedJobs' });
Job.belongsTo(User, { foreignKey: 'employerId', as: 'employer' });

User.hasMany(Application, { foreignKey: 'freelancerId', as: 'applications' });
Application.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Payment, { foreignKey: 'clientId', as: 'paymentsMade' });
User.hasMany(Payment, { foreignKey: 'freelancerId', as: 'paymentsReceived' });
Payment.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
Payment.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });
Payment.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Database Connection & Sync
connectDB().then(() => {
    // Sync models with database
    // alter: true updates existing tables to match the model
    sequelize.sync({ alter: true })
        .then(() => console.log('MySQL Database Synced'))
        .catch(err => console.error('Sync Error:', err));
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/', (req, res) => {
    res.send('API Running (MySQL Version)');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
