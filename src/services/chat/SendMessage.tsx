import { apiRequest } from "../api/api.ts";

export interface SendMessageResponse {
    code: number;
    message: string;
    sessionId: string;
}

const SendMessage = async (chatId: string|undefined , image : string|undefined , message: string|undefined,chatModelInfoId:number|undefined): Promise<string | null> => {

    try {
        const response = await apiRequest<SendMessageResponse>(
            '/chat/send-message',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            {
                "chatId": chatId,
                "chatModelInfoId": chatModelInfoId,
                "image": image,
                "message":message
            }
        );

        if (response.code === 200) {
            console.log("Fetch send message success sessionId is : ",response.sessionId);

            return response.sessionId;
        } else {
            console.error(`Failed to fetch send message  : ${response.message}`);
            return null;
        }
    } catch (error: unknown) {
        console.error("An error occurred while sending message:", error);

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

export default SendMessage;
