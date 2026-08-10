const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { analyzeMessage } = require('../utils/nlpProcessor');
const { Op } = require('sequelize');

// Send a Message
exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        const senderId = req.user.id;

        // NLP Analysis
        const nlpResult = analyzeMessage(content);

        const message = await Message.create({
            senderId,
            receiverId,
            content,
            sentiment: nlpResult.sentiment,
            isSafe: nlpResult.isSafe
        });

        // Trigger Notification for receiver
        await Notification.create({
            userId: receiverId,
            title: 'New Message',
            message: `You have a new message from ${req.user.name}`,
            type: 'new_message',
            link: `/messages/${senderId}`
        });

        res.status(201).json({
            message,
            nlpWarning: !nlpResult.isSafe ? 'Warning: Message flagged for safety review.' : null
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Conversation between two users
exports.getConversation = async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const myId = req.user.id;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { senderId: myId, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: myId }
                ]
            },
            order: [['createdAt', 'ASC']]
        });

        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get List of Conversations
exports.getConversationList = async (req, res) => {
    try {
        const myId = req.user.id;

        // This is a simplified version - get all messages where I am involved
        const messages = await Message.findAll({
            where: {
                [Op.or]: [{ senderId: myId }, { receiverId: myId }]
            },
            attributes: ['senderId', 'receiverId'],
            group: ['senderId', 'receiverId'],
            raw: true
        });

        const userIds = new Set();
        messages.forEach(m => {
            if (m.senderId !== myId) userIds.add(m.senderId);
            if (m.receiverId !== myId) userIds.add(m.receiverId);
        });

        const users = await User.findAll({
            where: { id: { [Op.in]: Array.from(userIds) } },
            attributes: ['id', 'name', 'role']
        });

        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
