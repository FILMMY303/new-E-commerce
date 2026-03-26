import axios from 'axios'
import { API } from './baseUrl'


export const currentUser = async (token) => await axios.post(`${API}/current-user`, {}, {
    headers: {
        Authorization: `Bearer ${token}`
    }
})

export const currentAdmin = async (token) => {
    return await axios.post(`${API}/current-admin`, {}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}

export const forgotPassword = async (email) => {
    return await axios.post(`${API}/forgot-password`, { email })
}

export const resetPassword = async (token, newPassword) => {
    return await axios.post(`${API}/reset-password`, {
        token,
        newPassword,
    })
}

export const getProfile = async (token) => {
    return await axios.get(`${API}/profile`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}

export const updateProfile = async (token, payload) => {
    return await axios.put(`${API}/profile`, payload, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}