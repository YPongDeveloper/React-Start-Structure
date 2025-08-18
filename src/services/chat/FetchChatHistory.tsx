import { apiRequest } from "../api/api.ts";
import {ChatHistoryResponse, ChatMessage} from "../../model/MessageChatHistoryResponse.tsx";

const FetchChatHistory = async (chatId: string | undefined): Promise<{ providerName: string; data: ChatMessage[] | null ;instruction:string;model:string,isImageUploadable:string,chatName:string,isPdfUploadable:string}> => {
    if (!chatId) {
        console.error("chatId is required but was not provided.");
        return  { providerName: "", data: null ,instruction:"",model:"",isImageUploadable:"N",chatName:"",isPdfUploadable:"N"};
    }

    const params = { chatId };

    try {
        const response = await apiRequest<ChatHistoryResponse>(
            '/chat/chat-history',
            {
                method: 'GET',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Fetch chat history success:", response.data);
            const sortedMessages = response.data.messages;
            const providerGroup = response.data.providerName;
            console.log("Sorted Messages:", sortedMessages);
            return { providerName:providerGroup , data: sortedMessages ,instruction:response.data.instruction ,model:response.data.model,isImageUploadable:response.data.isImageUploadable,chatName:response.data.chatName,isPdfUploadable:response.data.isPdfUploadable };
        } else {
            console.error(`Failed to fetch chat history: ${response.message}`);
            return  { providerName: "", data: null,instruction:"",model:"",isImageUploadable:"N",chatName:"",isPdfUploadable:"N" };
        }
    } catch (error) {
        console.error("An error occurred while fetching chat history:", error);
        return  { providerName: "", data: null,instruction:"" ,model:"",isImageUploadable:"N" ,chatName:"",isPdfUploadable:"N"};
    }
};

export default FetchChatHistory;
