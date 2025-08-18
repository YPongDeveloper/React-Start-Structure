// ฟังก์ชันทั่วไปสำหรับการเรียก API
import axiosInstance from "../../api/axiosInstance.ts";

export interface TokenData {
    tokenLimit: number;
    tokenUsage: number;
}


export const fetchTokens = async (accessToken: string): Promise<TokenData | null> => {

    try {
        const response = await axiosInstance.get("/api/v1/chat/fetch/token", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (response.status === 200 && response.data.code === 200) {
            return {
                tokenLimit: response.data.data.tokenLimit || 0,
                tokenUsage: response.data.data.tokenUsage || 0,
            };
        } else {
            console.error("Failed To fetch tokens:", response);
            return null;
        }
    } catch (error) {
        console.error("Error fetching tokens:", error);
        return null;
    }
};
