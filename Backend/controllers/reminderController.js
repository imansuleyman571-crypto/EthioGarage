const reminderModel = require('../models/reminderModel');
const vehicleModel = require('../models/vehicleModel');
const { computeReminderStatus } = require('../services/reminderService');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields } = require('../utils/validators');

const listReminders = async (req, res, next) => {
  try {
    const reminders =
      req.user.role === 'owner'
        ? await reminderModel.getRemindersByOwner(req.user.id)
        : await reminderModel.getAllReminders();

    const enriched = reminders.map((item) => ({
      ...item,
      computed_status: computeReminderStatus(
        item.due_date,
        item.current_mileage,
        item.due_mileage,
        item.status
      ),
    }));

    return sendSuccess(res, 200, 'Maintenance reminders fetched.', enriched);
  } catch (error) {
    return next(error);
  }
};

const createReminder = async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['vehicle_id', 'title', 'due_date']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }

    const vehicle = await vehicleModel.getVehicleById(req.body.vehicle_id);
    if (!vehicle) {
      return sendError(res, 404, 'Vehicle not found.');
    }
    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only create reminders for your own vehicles.');
    }

    const status = computeReminderStatus(req.body.due_date, vehicle.mileage, req.body.due_mileage, 'Upcoming');
    const reminder = await reminderModel.createReminder({
      vehicle_id: vehicle.id,
      owner_id: vehicle.owner_id,
      title: req.body.title,
      due_date: req.body.due_date,
      due_mileage: req.body.due_mileage,
      status,
      notes: req.body.notes,
    });
    return sendSuccess(res, 201, 'Maintenance reminder created.', reminder);
  } catch (error) {
    return next(error);
  }
};

const updateReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await reminderModel.getReminderById(id);
    if (!existing) {
      return sendError(res, 404, 'Reminder not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only update your own reminders.');
    }

    const updated = await reminderModel.updateReminder(id, req.body);
    return sendSuccess(res, 200, 'Reminder updated.', updated);
  } catch (error) {
    return next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await reminderModel.getReminderById(id);
    if (!existing) {
      return sendError(res, 404, 'Reminder not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only delete your own reminders.');
    }

    await reminderModel.deleteReminder(id);
    return sendSuccess(res, 200, 'Reminder deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listReminders,
  createReminder,
  updateReminder,
  deleteReminder,
};
