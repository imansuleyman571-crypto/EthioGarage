import api from './api';

export const getDashboardStats = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
};

export const getMechanics = async () => {
  const { data } = await api.get('/admin/mechanics');
  return data.data;
};

export const getAllUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data.data;
};

export const createUser = async (payload) => {
  const { data } = await api.post('/admin/users', payload);
  return data.data;
};

export const updateUser = async (id, payload) => {
  const { data } = await api.put(`/admin/users/${id}`, payload);
  return data.data;
};

export const deleteUser = async (id) => {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
};

export const getServiceCatalog = async () => {
  const { data } = await api.get('/services');
  return data.data;
};

export const createServiceItem = async (payload) => {
  const { data } = await api.post('/services', payload);
  return data.data;
};

export const updateServiceItem = async (id, payload) => {
  const { data } = await api.put(`/services/${id}`, payload);
  return data.data;
};

export const deleteServiceItem = async (id) => {
  const { data } = await api.delete(`/services/${id}`);
  return data;
};
