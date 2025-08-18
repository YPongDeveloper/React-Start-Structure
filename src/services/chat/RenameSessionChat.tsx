import { apiRequest } from "../api/api.ts";
import { ResponseModel } from "../../model/ResponseModel.tsx";


const RenameSessionChat = async (sessionId: string|undefined, chatName: string): Promise<number | null> => {
    if (!sessionId) {
        console.error("sessionId is required but was not SessionId.");
        return null;
    }

    try {
        const response = await apiRequest<ResponseModel>(
            '/chat/update-section',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "sessionId": sessionId,
                "chatName": chatName
            }
        );

        if (response.code === 200) {
            console.log("Fetch Rename update success");
            return 200;
        } else {
            console.error(`Failed to fetch Rename update : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Rename:", error);
        return null;
    }
};

export default RenameSessionChat;
