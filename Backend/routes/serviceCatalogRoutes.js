const express = require('express');
const router = express.Router();
const serviceCatalogController = require('../controllers/serviceCatalogController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', serviceCatalogController.listServices);
router.post('/', protect, authorizeRoles('admin'), serviceCatalogController.createService);
router.put('/:id', protect, authorizeRoles('admin'), serviceCatalogController.updateService);
router.delete('/:id', protect, authorizeRoles('admin'), serviceCatalogController.deleteService);

module.exports = router;
