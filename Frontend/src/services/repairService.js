import api from './api';

export const getRepairs = async () => {
  const { data } = await api.get('/repairs');
  return data.data;
};

export const updateRepair = async (id, payload) => {
  const { data } = await api.put(`/repairs/${id}`, payload);
  return data.data;
};
