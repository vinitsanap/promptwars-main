const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);
router.get('/', chatController.getHistory);
router.post('/', chatController.chat);

module.exports = router;
