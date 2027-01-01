import api from './api';

export const getReminders = async () => {
  const { data } = await api.get('/reminders');
  return data.data;
};

export const createReminder = async (payload) => {
  const { data } = await api.post('/reminders', payload);
  return data.data;
};

export const updateReminder = async (id, payload) => {
  const { data } = await api.put(`/reminders/${id}`, payload);
  return data.data;
};

export const deleteReminder = async (id) => {
  const { data } = await api.delete(`/reminders/${id}`);
  return data;
};
