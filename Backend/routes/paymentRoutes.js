const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', paymentController.listPayments);
router.put('/:id/pay', paymentController.payInvoice);

module.exports = router;
