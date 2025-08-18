export interface ChatMessage {
    role: "bot" | "user";
    messageType: string;
    message: string;
    time: string;
    requestId: string;
}

export interface ChatHistoryResponse {
    code: number;
    message: string;
    data: {
        chatName:string;
        providerName: string;
        messages: ChatMessage[];
        platformId: string;
        model:string;
        instruction: string;
        isImageUploadable:string;
        isPdfUploadable:string;
    };
}
