import { apiRequest } from "../api/api.ts";
import {ChatHistoryResponse, ChatMessage} from "../../model/MessageChatHistoryResponse.tsx";

const FetchShareHistory = async (shareId: string | undefined): Promise<{ providerName: string; data: ChatMessage[] | null;instruction:string ;model:string,isImageUploadable:string,isPdfUploadable:string}> => {
    if (!shareId) {
        console.error("chatId is required but was not provided.");
        return  { providerName: "", data: null,model:"",instruction:"",isImageUploadable:"N",isPdfUploadable:"N" };
    }

    const params = { shareId };

    try {
        const response = await apiRequest<ChatHistoryResponse>(
            '/chat/share-history',
            {
                method: 'GET',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Fetch share history success:", response.data);
            const sortedMessages = response.data.messages;
            const providerGroup = response.data.providerName;
            console.log("Sorted Messages:", sortedMessages);
            return { providerName:providerGroup , data: sortedMessages,model:response.data.model,instruction:response.data.instruction,isImageUploadable:response.data.isImageUploadable,isPdfUploadable:response.data.isPdfUploadable };
        } else {
            console.error(`Failed to fetch share history: ${response.message}`);
            return  { providerName: "", data: null,instruction:"",model:"" ,isImageUploadable:"N",isPdfUploadable:"N" };
        }
    } catch (error) {
        console.error("An error occurred while fetching share history:", error);
        return  { providerName: "", data: null , instruction:"",model:"",isImageUploadable:"N",isPdfUploadable:"N" };
    }
};

export default FetchShareHistory;
