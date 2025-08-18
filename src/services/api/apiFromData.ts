import { baseUrl } from "../../utils/config.ts"
export const apiFromDataRequest = async <T>(
    endpoint: string,
    options: RequestInit = {},
    headers: Record<string, string> = {},
    useToken: boolean = false,
    params?: Record<string, string | number | undefined | boolean>,
    body?: Record<string, unknown>,
    formData?: Record<string, File | Record<string, unknown>>
): Promise<T> => {
    try {
        let url = `${baseUrl}${endpoint}`;
        if (params) {
            const urlParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    urlParams.append(key, String(value));
                }
            });
            url += `?${urlParams.toString()}`;
        }

        let combinedHeaders: HeadersInit = { ...headers };

        if (useToken) {
            const accessToken = localStorage.getItem('accessToken');
            if (accessToken) {
                combinedHeaders = {
                    ...combinedHeaders,
                    Authorization: `Bearer ${accessToken}`,
                };
            }
        }

        let requestBody: BodyInit | undefined = undefined;
        if (formData) {
            const form = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if (value instanceof File) {
                    form.append(key, value);
                } else {
                    form.append(key, new Blob([JSON.stringify(value)], { type: "application/json" }));
                }
            });
            requestBody = form;
        } else if (body) {
            requestBody = JSON.stringify(body);
            combinedHeaders["Content-Type"] = "application/json";
        }

        const response = await fetch(url, {
            ...options,
            headers: requestBody instanceof FormData ? combinedHeaders : { "Content-Type": "application/json", ...combinedHeaders },
            body: requestBody,
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Request Failed:', error);
        throw error;
    }
};
