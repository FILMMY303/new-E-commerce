import axios from "axios";
import { API } from "./baseUrl";

export const createProduct = async (token, form) => {
  // code body
  return axios.post(`${API}/product`, form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const listProduct = async (count = 20) => {
  // code body
  return axios.get(`${API}/products/` + count);
};

export const readProduct = async (token, id) => {
  // code body
  const config = token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : undefined;

  return axios.get(`${API}/product/` + id, config);
};

export const getProductById = async (id) => {
  return axios.get(`${API}/product/` + id);
};
export const deleteProduct = async (token, id) => {
  // code body
  return axios.delete(`${API}/product/` + id, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
export const updateProduct = async (token, id, form) => {
  // code body
  return axios.put(`${API}/product/` + id, form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const uploadFiles = async (token, form) => {
  // code
  // console.log('form api frontent', form)
  return axios.post(
    `${API}/images`,
    {
      image: form,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const removeFiles = async (token, public_id) => {
  // code
  // console.log('form api frontent', form)
  return axios.post(
    `${API}/removeimages`,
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

export const searchFilters = async (arg) => {
  // code body
  return axios.post(`${API}/search/filters`, arg);
};

export const listProductBy = async (sort, order, limit) => {
  // code body
  return axios.post(`${API}/productby`, {
    sort,
    order,
    limit,
  });
};
