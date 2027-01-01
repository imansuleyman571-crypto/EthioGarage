const express = require('express');
const router = express.Router();
const serviceHistoryController = require('../controllers/serviceHistoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', serviceHistoryController.listHistory);
router.post('/', authorizeRoles('mechanic', 'admin'), serviceHistoryController.addHistoryEntry);

module.exports = router;
