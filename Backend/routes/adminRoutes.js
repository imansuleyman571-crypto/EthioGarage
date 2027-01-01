const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, adminController.getDashboard);
router.get('/mechanics', protect, adminController.listMechanics);
router.get('/users', protect, authorizeRoles('admin'), adminController.listUsers);
router.post('/users', protect, authorizeRoles('admin'), adminController.createUserByAdmin);
router.put('/users/:id', protect, authorizeRoles('admin'), adminController.updateUser);
router.delete('/users/:id', protect, authorizeRoles('admin'), adminController.removeUser);

module.exports = router;
