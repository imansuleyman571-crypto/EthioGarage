const bookingModel = require('../models/bookingModel');
const vehicleModel = require('../models/vehicleModel');
const serviceCatalogModel = require('../models/serviceCatalogModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields } = require('../utils/validators');

const listBookings = async (req, res, next) => {
  try {
    let bookings;
    if (req.user.role === 'owner') {
      bookings = await bookingModel.getBookingsByOwner(req.user.id);
    } else if (req.user.role === 'mechanic') {
      bookings = await bookingModel.getBookingsByMechanic(req.user.id);
    } else {
      bookings = await bookingModel.getAllBookings();
    }
    return sendSuccess(res, 200, 'Bookings fetched.', bookings);
  } catch (error) {
    return next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['vehicle_id', 'service_id', 'preferred_date', 'preferred_time']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }

    const vehicle = await vehicleModel.getVehicleById(req.body.vehicle_id);
    if (!vehicle) {
      return sendError(res, 404, 'Selected vehicle not found.');
    }
    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only book services for your own vehicles.');
    }

    const service = await serviceCatalogModel.getServiceById(req.body.service_id);
    if (!service) {
      return sendError(res, 404, 'Selected service not found.');
    }

    const booking = await bookingModel.createBooking({
      owner_id: vehicle.owner_id,
      vehicle_id: vehicle.id,
      service_id: service.id,
      preferred_date: req.body.preferred_date,
      preferred_time: req.body.preferred_time,
      notes: req.body.notes,
      total_cost: service.base_price,
    });

    return sendSuccess(res, 201, 'Service booking created successfully.', booking);
  } catch (error) {
    return next(error);
  }
};

const updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await bookingModel.getBookingById(id);
    if (!existing) {
      return sendError(res, 404, 'Booking not found.');
    }

    if (req.user.role === 'owner') {
      if (existing.owner_id !== req.user.id) {
        return sendError(res, 403, 'You can only update your own bookings.');
      }
      // Owners can cancel or reschedule pending bookings
      const updated = await bookingModel.updateBooking(id, {
        status: req.body.status === 'Cancelled' ? 'Cancelled' : existing.status,
        preferred_date: req.body.preferred_date,
        preferred_time: req.body.preferred_time,
        notes: req.body.notes,
      });
      return sendSuccess(res, 200, 'Booking updated.', updated);
    }

    const updated = await bookingModel.updateBooking(id, req.body);
    return sendSuccess(res, 200, 'Booking updated.', updated);
  } catch (error) {
    return next(error);
  }
};

const deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await bookingModel.getBookingById(id);
    if (!existing) {
      return sendError(res, 404, 'Booking not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only delete your own bookings.');
    }

    await bookingModel.deleteBooking(id);
    return sendSuccess(res, 200, 'Booking deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listBookings,
  createBooking,
  updateBooking,
  deleteBooking,
};
