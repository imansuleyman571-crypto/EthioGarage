const repairModel = require('../models/repairModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const listRepairs = async (req, res, next) => {
  try {
    let repairs;
    if (req.user.role === 'owner') {
      repairs = await repairModel.getRepairsByOwner(req.user.id);
    } else if (req.user.role === 'mechanic') {
      repairs = await repairModel.getRepairsByMechanic(req.user.id);
    } else {
      repairs = await repairModel.getAllRepairs();
    }
    return sendSuccess(res, 200, 'Repair jobs fetched.', repairs);
  } catch (error) {
    return next(error);
  }
};

const updateRepair = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await repairModel.getRepairById(id);
    if (!existing) {
      return sendError(res, 404, 'Repair job not found.');
    }
    if (req.user.role === 'mechanic' && existing.mechanic_id !== req.user.id) {
      return sendError(res, 403, 'You can only update repair jobs assigned to you.');
    }

    const updated = await repairModel.updateRepair(id, req.body);
    return sendSuccess(res, 200, 'Repair progress updated.', updated);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listRepairs,
  updateRepair,
};
