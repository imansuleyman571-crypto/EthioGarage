const serviceHistoryModel = require('../models/serviceHistoryModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields } = require('../utils/validators');

const listHistory = async (req, res, next) => {
  try {
    const history =
      req.user.role === 'owner'
        ? await serviceHistoryModel.getHistoryByOwner(req.user.id)
        : await serviceHistoryModel.getAllHistory();
    return sendSuccess(res, 200, 'Service history fetched.', history);
  } catch (error) {
    return next(error);
  }
};

const addHistoryEntry = async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['vehicle_id', 'service_name', 'service_date']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }
    const entry = await serviceHistoryModel.createHistoryEntry(req.body);
    return sendSuccess(res, 201, 'Service history entry recorded.', entry);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listHistory,
  addHistoryEntry,
};
