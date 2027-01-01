const vehicleModel = require('../models/vehicleModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields } = require('../utils/validators');

const listVehicles = async (req, res, next) => {
  try {
    const vehicles =
      req.user.role === 'owner'
        ? await vehicleModel.getVehiclesByOwner(req.user.id)
        : await vehicleModel.getAllVehicles();
    return sendSuccess(res, 200, 'Vehicles fetched.', vehicles);
  } catch (error) {
    return next(error);
  }
};

const createVehicle = async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['make', 'model', 'year', 'license_plate']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }

    const owner_id = req.user.role === 'admin' && req.body.owner_id ? req.body.owner_id : req.user.id;
    const vehicle = await vehicleModel.createVehicle({ ...req.body, owner_id });
    return sendSuccess(res, 201, 'Vehicle registered successfully.', vehicle);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, 409, 'A vehicle with that license plate already exists.');
    }
    return next(error);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await vehicleModel.getVehicleById(id);
    if (!existing) {
      return sendError(res, 404, 'Vehicle not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only update your own vehicles.');
    }

    const updated = await vehicleModel.updateVehicle(id, {
      make: req.body.make || existing.make,
      model: req.body.model || existing.model,
      year: req.body.year || existing.year,
      license_plate: req.body.license_plate || existing.license_plate,
      vin: req.body.vin !== undefined ? req.body.vin : existing.vin,
      mileage: req.body.mileage !== undefined ? req.body.mileage : existing.mileage,
      fuel_type: req.body.fuel_type || existing.fuel_type,
      color: req.body.color || existing.color,
    });
    return sendSuccess(res, 200, 'Vehicle updated successfully.', updated);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, 409, 'License plate already in use.');
    }
    return next(error);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await vehicleModel.getVehicleById(id);
    if (!existing) {
      return sendError(res, 404, 'Vehicle not found.');
    }
    if (req.user.role === 'owner' && existing.owner_id !== req.user.id) {
      return sendError(res, 403, 'You can only delete your own vehicles.');
    }

    await vehicleModel.deleteVehicle(id);
    return sendSuccess(res, 200, 'Vehicle deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
