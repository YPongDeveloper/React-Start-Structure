import { apiRequest } from "../api/api.ts";

interface InsertPromptChatModel{
    chatId: string;
}

interface InsertPromptToChatResponse {
    code: number;
    message: string;
    data: InsertPromptChatModel;
}
const InsertPromptToChat = async (promptId: number|undefined , chatModelInfoId:number|undefined,chatId:string|undefined): Promise<string | null> => {

    try {
        const response = await apiRequest<InsertPromptToChatResponse>(
            '/chat/insert-prompt',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            {
                "promptId": promptId,
                "chatModelInfoId": chatModelInfoId,
                "chatId": chatId,
            }
        );

        if (response.code === 200) {
            console.log("Fetch Insert Prompt To Chat success sessionId is : ",response.data.chatId);

            return response.data.chatId;
        } else {

            console.error(`Failed to fetch Insert Prompt To Chat 2: ${response.code}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Insert Prompt To Chat :", error);
        return null;
    }
};

export default InsertPromptToChat;
