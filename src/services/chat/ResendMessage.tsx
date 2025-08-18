import { apiRequest } from "../api/api.ts";

export interface SendMessageResponse {
    code: number;
    message: string;
    sessionId: string;
}

const ResendMessage = async (chatId: string|undefined , image : string|undefined ,message: string[] | undefined, messageType: string[] | undefined, requestId:number|undefined): Promise<string | null> => {

    try {
        const response = await apiRequest<SendMessageResponse>(
            '/chat/resend-message',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            {
                "chatId": chatId,
                "requestId": requestId,
                "image": image,
                "message":message,
                "messageType": messageType
            }
        );

        if (response.code === 200) {
            console.log("Fetch Resend message success sessionId is : ",response.sessionId);

            return response.sessionId;
        } else {
            console.error(`Failed to fetch Resend message  : ${response.message}`);
            return null;
        }
    } catch (error: unknown) {
        console.error("An error occurred while Resending message:", error);

        if (typeof error === "object" && error !== null && "response" in error) {
            const axiosError = error as { response: { status: number } };
            console.log("Error status:", axiosError.response.status); // ✅ ตรวจสอบ status จริง
            if (axiosError.response.status === 500) {
                console.log("Returning 500");
                return "500";
            }
        }

        return "500";
    }

};

export default ResendMessage;
