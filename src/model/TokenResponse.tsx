export interface TokenResponse {
    code: number;
    message: string;
    data: {
        tokenLimit: number;
        tokenUsage: number;
    };
}
