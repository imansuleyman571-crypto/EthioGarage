const serviceCatalogModel = require('../models/serviceCatalogModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields } = require('../utils/validators');

const listServices = async (req, res, next) => {
  try {
    const services = await serviceCatalogModel.getAllServices();
    return sendSuccess(res, 200, 'Service catalog fetched.', services);
  } catch (error) {
    return next(error);
  }
};

const createService = async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['name', 'base_price']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }
    const service = await serviceCatalogModel.createService(req.body);
    return sendSuccess(res, 201, 'Service added to catalog.', service);
  } catch (error) {
    return next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await serviceCatalogModel.getServiceById(id);
    if (!existing) {
      return sendError(res, 404, 'Service not found.');
    }
    const updated = await serviceCatalogModel.updateService(id, req.body);
    return sendSuccess(res, 200, 'Service updated.', updated);
  } catch (error) {
    return next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await serviceCatalogModel.deleteService(id);
    if (!deleted) {
      return sendError(res, 404, 'Service not found.');
    }
    return sendSuccess(res, 200, 'Service deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listServices,
  createService,
  updateService,
  deleteService,
};
