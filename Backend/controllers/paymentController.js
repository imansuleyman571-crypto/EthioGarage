const paymentModel = require('../models/paymentModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const listPayments = async (req, res, next) => {
  try {
    const payments =
      req.user.role === 'owner'
        ? await paymentModel.getPaymentsByOwner(req.user.id)
        : await paymentModel.getAllPayments();
    return sendSuccess(res, 200, 'Payments fetched.', payments);
  } catch (error) {
    return next(error);
  }
};

const payInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await paymentModel.getPaymentById(id);
    if (!existing) {
      return sendError(res, 404, 'Payment record not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only pay your own invoices.');
    }

    const updated = await paymentModel.processPayment(id, {
      payment_method: req.body.payment_method || 'Card',
      payment_status: req.body.payment_status || 'Paid',
    });
    return sendSuccess(res, 200, 'Payment processed successfully.', updated);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPayments,
  payInvoice,
};
