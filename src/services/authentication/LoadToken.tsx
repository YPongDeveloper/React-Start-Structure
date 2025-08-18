import {apiRequest} from "../api/api.ts";
import {TokenResponse} from "../../model/TokenResponse.tsx";
import {refreshAccessToken} from "./tokenService.tsx";

export interface TokenData{
    tokenLimit:number;
    tokenUsage:number;
}

export const loadTokens = async (): Promise<TokenData | null> => {
    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");
    try {
        if (!accessToken) {
            console.error("Access token not found in localStorage");
            return null;
        }

        console.log("Access Token:", accessToken);

        const tokenData = await apiRequest<TokenResponse>(
            '/chat/user-token',
            { method: 'GET' },
            {},
            true
        );

        if (tokenData.code === 200) {
            const { tokenLimit, tokenUsage } = tokenData.data;
            return { tokenLimit, tokenUsage };
        } else {
            console.warn("Token expired or invalid. Attempting to refresh...");
            return await handleTokenRefresh(refreshToken, accessToken);
        }
    } catch (error) {
        console.error("Error loading tokens:", error);
        return await handleTokenRefresh(refreshToken, accessToken);
    }
};

const handleTokenRefresh = async (
    refreshToken: string | null,
    accessToken: string | null
): Promise<TokenData | null> => {
    if (!refreshToken) {
        console.error("Refresh token not found");
        clearLocalStorage();
        return null;
    }

    try {
        const newAccessToken = await refreshAccessToken(refreshToken, accessToken);

        if (newAccessToken) {
            console.log("New Access Token:", newAccessToken.accessToken);
            localStorage.setItem("accessToken", newAccessToken.accessToken);
            localStorage.setItem("refreshToken", newAccessToken.refreshToken);
            localStorage.setItem("userId", newAccessToken.userId);

            return await loadTokens();
        } else {
            console.error("Failed to refresh token data!");
            clearLocalStorage();
            return  null;
        }
    } catch (error) {
        console.error("Error refreshing token:", error);
        clearLocalStorage();
        return null;
    }
};

const clearLocalStorage = () => {
    console.warn("Clearing local storage...");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    window.location.reload();
};
