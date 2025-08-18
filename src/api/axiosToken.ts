import axios from 'axios';
import {baseUrlAxios} from "../utils/config.ts";

export const createAxiosWithToken = () => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    return axios.create({
        baseURL: baseUrlAxios,
        timeout: 5000,
        headers: {
            'Dashboard': accessToken ? `Bearer ${accessToken}` : '',
            'Refresh': refreshToken ? `Bearer ${refreshToken}` : '',
        },
    });
};
