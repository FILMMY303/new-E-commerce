import axios from "axios";
import { API } from "./baseUrl";

export const createUserCart = async (token, cart) => {
  // code body
  return axios.post(`${API}/user/cart`, cart, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const listUserCart = async (token) => {
  // code body
  return axios.get(`${API}/user/cart`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const saveAddress = async (token, address) => {
  // code body
  return axios.post(
    `${API}/user/address`,
    { address },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const saveOrder = async (token, payload) => {
  // code body
  return axios.post(`${API}/user/order`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getOrders = async (token) => {
  // code body
  return axios.get(`${API}/user/order`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const uploadProof = async (token, image) => {
  return axios.post(
    `${API}/user/images`,
    {
      image,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const createUserProduct = async (token, form) => {
  return axios.post(`${API}/user/product`, form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const listMyProducts = async (token) => {
  return axios.get(`${API}/user/products`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateMyProduct = async (token, id, form) => {
  return axios.put(`${API}/user/product/${id}`, form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const deleteMyProduct = async (token, id) => {
  return axios.delete(`${API}/user/product/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const uploadUserProductImage = async (token, image) => {
  return axios.post(
    `${API}/user/images`,
    {
      image,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const removeUserProductImage = async (token, public_id) => {
  return axios.post(
    `${API}/user/removeimages`,
    {
      public_id,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};
