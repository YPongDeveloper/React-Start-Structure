import axiosToken from "../../api/axiosInstance.ts";

export const validateAccessToken = async (accessToken: string) => {
    try {
        const response = await fetch('YOUR_API_URL/validate-token', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.ok;
    } catch (error) {
        console.error('Token validation failed:', error);
        return false;
    }
};

export const refreshAccessToken = async (refreshToken: string | null, accessToken: string | null): Promise<{
    accessToken: string;
    refreshToken: string;
    userId : string;
} | null> => {
    try {
        const response = await axiosToken.get('/api/v1/auth/refresh', {
            headers: {
                'Dashboard': `Bearer ${accessToken}`,
                'Refresh': `Bearer ${refreshToken}`,
            },
        });

        const responseData = response.data;

        if (responseData?.code === 200 && responseData?.data) {
            const newAccessToken = responseData.data.token;
            const newRefreshToken = responseData.data.refreshToken;
            const newUserId = responseData.data.employeeInfo.userId;
            console.log("Refresh Token:", newRefreshToken);
            return {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
                userId:newUserId,
            };
        } else {
            console.error('Unexpected response format:', responseData);
            return null;
        }
    } catch (error) {
        console.error('Failed to refresh token:', error);
        return null;
    }
};

