const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireSupabase, requireAuth } = require('../middleware/authMiddleware');

router.post('/register', requireSupabase, authController.register);
router.post('/login', requireSupabase, authController.login);
router.post('/refresh', requireSupabase, authController.refresh);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', requireAuth, authController.me);

module.exports = router;
