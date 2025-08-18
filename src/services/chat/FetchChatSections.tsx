import { apiRequest } from "../api/api.ts";

import {SectionData} from "../../model/SectionData.ts";
import {SectionChat} from "../../model/SectionChat.ts";

const FetchChatHistory = async (): Promise<SectionChat[]> => {

    try {
        const response = await apiRequest<SectionData>(
            '/chat/section-list',
            {
                method: 'GET',
            },
            {},
            true,

        );

        if (response.code === 200) {
            console.log("Fetch chat history success:", response.data);
            return response.data.chatSection;
        } else {
            console.error(`Failed to fetch chat history: ${response.message}`);
            return [];
        }
    } catch (error) {
        console.error("An error occurred while fetching chat history:", error);
            return [];
    }
};

export default FetchChatHistory;
