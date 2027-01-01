import api from './api';

export const getBookings = async () => {
  const { data } = await api.get('/bookings');
  return data.data;
};

export const createBooking = async (payload) => {
  const { data } = await api.post('/bookings', payload);
  return data.data;
};

export const updateBooking = async (id, payload) => {
  const { data } = await api.put(`/bookings/${id}`, payload);
  return data.data;
};

export const deleteBooking = async (id) => {
  const { data } = await api.delete(`/bookings/${id}`);
  return data;
};
