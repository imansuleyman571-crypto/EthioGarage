const express = require('express');
const router = express.Router();
const repairController = require('../controllers/repairController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', repairController.listRepairs);
router.put('/:id', authorizeRoles('mechanic', 'admin'), repairController.updateRepair);

module.exports = router;
