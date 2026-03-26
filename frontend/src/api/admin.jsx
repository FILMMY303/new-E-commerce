import axios from "axios";
import { API } from "./baseUrl";

export const getOrdersAdmin = async (token) => {
  // code body
  return axios.get(`${API}/admin/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
export const changeOrderStatus = async (token, orderId, orderStatus) => {
  // code body
  return axios.put(
    `${API}/admin/order-status`,
    {
      orderId,
      orderStatus,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const changePaymentStatus = async (token, orderId, paymentStatus) => {
  // code body
  return axios.put(
    `${API}/admin/payment-status`,
    {
      orderId,
      paymentStatus,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};


export const getListAllUsers = async (token) => {
  // code body
  return axios.get(`${API}/users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const changeUserStatus = async (token,value) => {
  // code body
  return axios.post(`${API}/change-status`,value, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const changeUserRole = async (token,value) => {
  // code body
  return axios.post(`${API}/change-role`,value, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
