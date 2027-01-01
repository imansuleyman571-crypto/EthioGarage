import api from './api';

export const getServiceHistory = async () => {
  const { data } = await api.get('/history');
  return data.data;
};

export const addServiceHistory = async (payload) => {
  const { data } = await api.post('/history', payload);
  return data.data;
};
