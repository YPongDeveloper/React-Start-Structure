import axios from 'axios';
import {baseUrlAxios} from "../utils/config.ts";


const axiosInstance = axios.create({
    baseURL: baseUrlAxios,
    timeout: 5000,
    headers: {

    },
});



export default axiosInstance;
