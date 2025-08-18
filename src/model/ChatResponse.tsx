import {ChatMessage} from "./MessageChatHistoryResponse.tsx";

export interface ChatResponse {
    providerName: string;
    data: ChatMessage[] | null ;
    instruction:string;
    model:string;
    isImageUploadable:string;
    chatName:string;
    isPdfUploadable:string
}