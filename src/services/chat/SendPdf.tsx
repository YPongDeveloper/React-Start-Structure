
import {SendMessageResponse} from "./SendMessage.tsx";
import {apiFromDataRequest} from "../api/apiFromData.ts";

export const sendPdfRequest = async (
    chatId: string | undefined,
    chatModelInfoId: number | undefined,
    shareId: string | undefined,
    message: string | undefined,
    pdfFile: File
): Promise<string | null> => {
    try {
        const response = await apiFromDataRequest<SendMessageResponse>(
            '/chat/send-pdf',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            undefined,
            {
                sendMessageRequest: { chatModelInfoId,shareId,chatId, message },
                pdf: pdfFile,
            }
        );

        if (response.code === 200) {
            console.log("Fetch send pdf message success sessionId is : ",response.sessionId);

            return response.sessionId;
        } else {
            console.error(`Failed to fetch send pdf message  : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while sending message:", error);

        if (typeof error === "object" && error !== null && "response" in error) {
            const axiosError = error as { response: { status: number } };
            console.log("Error status:", axiosError.response.status);
            if (axiosError.response.status === 500) {
                console.log("Returning 500");
                return "500";
            }
        }
        return "500";

    }
};