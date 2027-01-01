import api from './api';

export const getPayments = async () => {
  const { data } = await api.get('/payments');
  return data.data;
};

export const payInvoice = async (id, payload) => {
  const { data } = await api.put(`/payments/${id}/pay`, payload);
  return data.data;
};
