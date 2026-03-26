import axios from 'axios'
import { API } from './baseUrl'


export const createCategory = async (token, form) => {
    // code body
    return axios.post(`${API}/category`, form, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}

export const listCategory = async () => {
    // code body
    return axios.get(`${API}/category`)
}

export const removeCategory = async (token, id) => {
    // code body
    return axios.delete(`${API}/category/`+id, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}