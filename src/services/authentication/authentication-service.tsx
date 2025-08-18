import axiosInstance from "../../api/axiosInstance.ts";
import { refreshAccessToken } from './tokenService';
export const loginService = async (username: string, password: string) => {
    try {
        const response = await axiosInstance.post(
            "/api/v1/auth/login",
            {
                userId: username,
                password: password,
            }
        );

        if (response.data.code === 200) {
            const { token, refreshToken } = response.data.data;
            const { userId,objects } = response.data.data.employeeInfo;
            const role = objects.join(',');
            localStorage.setItem("userId", userId);
            localStorage.setItem("accessToken", token);
            localStorage.setItem("refreshToken", refreshToken);
            localStorage.setItem("role",role);
            console.log("role is " + role);
            return {
                success: true,
                data: response.data.data,
            };
        }
        else{
            return {
                success: false,
                message: response.data.message,
            };
        }

    } catch (error: unknown) {
        console.log("Login Service Error: ", error);
        return {
            success: false,
            message: "user or password is wrong",
        };
    }
};


export const checkAuth = async () => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (accessToken) {
        console.log("Access token exists:", accessToken);
        return { authenticated: true, token: accessToken };
    }else  {
        const newAccessToken = await refreshAccessToken(refreshToken,accessToken);
        if (newAccessToken) {
            console.log('New Access Token:', newAccessToken.accessToken);
            console.log('New Refresh Token:', newAccessToken.refreshToken);
            localStorage.setItem('access_token', newAccessToken.accessToken);
            localStorage.setItem('refresh_token', newAccessToken.refreshToken);
            return { authenticated: true, token: newAccessToken };
        }
    }

    return { authenticated: false, token: null };
};

