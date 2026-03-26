import axios from 'axios'
import { API } from './baseUrl'

export const getAvailableCoupons = async (token) => {
  return axios.get(`${API}/user/coupons`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const getMyCoupons = async (token) => {
  return axios.get(`${API}/user/coupons/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const claimCoupon = async (token, payload) => {
  return axios.post(`${API}/user/coupons/claim`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const applyCoupon = async (token, code) => {
  return axios.post(
    `${API}/user/coupons/apply`,
    { code },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )
}

export const getCouponsForStaff = async (token) => {
  return axios.get(`${API}/coupon`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const createCoupon = async (token, payload) => {
  return axios.post(`${API}/coupon`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const updateCoupon = async (token, id, payload) => {
  return axios.put(`${API}/coupon/${id}`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
