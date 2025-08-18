import { apiRequest } from "../api/api.ts";
import { ResponseModel } from "../../model/ResponseModel.tsx";


const FetchUpdatePublicPrompt = async (promptId: number | undefined,isPublic: string): Promise<void | null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/update-public',
            {
                method: 'PUT',
            },
            {},
            true,
            params,
            {
                "publicPrompt": isPublic
            }
        );

        if (response.code === 200) {
            console.log("Fetch Public update success: 7");

        } else {
            console.error(`Failed to fetch Public update : ${response.message}`);
        }
    } catch (error) {
        console.error("An error occurred while fetching Public update:", error);
    }
};

export default FetchUpdatePublicPrompt;
