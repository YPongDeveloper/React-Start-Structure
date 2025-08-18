import { apiRequest } from "../api/api.ts";

interface ShareChat {
    code:number;
    message:string;
    data:string;
}

const CreateShareChat = async (chatId : string):Promise<string | null>=> {
    if (!chatId) {
        console.error("shareId is required but was not provided.");
        return null;
    }

    const params = { chatId };

    try {
        const response = await apiRequest<ShareChat>(
            '/chat/create-share',
            {
                method: 'POST',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Successfully Create shareId");
            return response.data;
        } else {
            console.error(`Failed to Cheate shareId : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Create shareId:", error);
        return null;
    }
};

export default CreateShareChat;
