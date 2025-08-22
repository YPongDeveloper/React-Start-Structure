// import { baseUrl } from "../../utils/config.ts"
//
// export const apiRequest = async <T>(
//     endpoint: string,
//     options: RequestInit = {},
//     headers: Record<string, string> = {},
//     useToken: boolean = false,
//     params?: Record<string, string | number | undefined | boolean>,
//     body?: Record<string, unknown>,
// ): Promise<T> => {
//     try {
//         let url = `${baseUrl}${endpoint}`;
//         if (params) {
//             const urlParams = new URLSearchParams();
//             Object.entries(params).forEach(([key, value]) => {
//                 urlParams.append(key, String(value));
//             });
//             url += `?${urlParams.toString()}`;
//         }
//
//         let combinedHeaders: HeadersInit = { ...headers };
//
//         if (useToken) {
//             const accessToken = localStorage.getItem('accessToken');
//             if (accessToken) {
//                 combinedHeaders = {
//                     ...combinedHeaders,
//                     Authorization: `Bearer ${accessToken}`,
//                 };
//             }
//         }
//         const response = await fetch(url, {
//             ...options,
//             headers: {
//                 'Content-Type': 'application/json',
//                 ...combinedHeaders,
//             },
//             body: body ? JSON.stringify(body) : undefined,
//         });
//
//         if (!response.ok) {
//             throw new Error(`API request failed: ${response.statusText}`);
//         }
//
//         return await response.json();
//     } catch (error) {
//         console.error('API Request Failed:', error);
//
//         throw error;
//     }
// };
