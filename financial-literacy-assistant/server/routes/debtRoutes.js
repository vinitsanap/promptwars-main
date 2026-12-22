const express = require('express');
const router = express.Router();
const debtController = require('../controllers/debtController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);
router.get('/', debtController.getDebts);
router.post('/', debtController.createDebt);
router.delete('/:id', debtController.deleteDebt);

module.exports = router;
