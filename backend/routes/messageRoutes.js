const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const messageController = require('../controllers/messageController');

router.post('/', auth, messageController.sendMessage);
router.get('/list', auth, messageController.getConversationList);
router.get('/:userId', auth, messageController.getConversation);

module.exports = router;
