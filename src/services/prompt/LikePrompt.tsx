import { apiRequest } from "../api/api.ts";
import { ResponseModel } from "../../model/ResponseModel.tsx";


const LikePrompt = async (promptId: number | undefined,isLike: string): Promise<void | null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };
if(isLike=="Y"){
    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/like-prompt',
            {
                method: 'PUT',
            },
            {},
            true,
            params,
        );

        if (response.code === 200) {
            console.log("Fetch like update success: ",promptId);

        } else {
            console.error(`Failed to fetch Like update : ${response.message}`);
        }
    } catch (error) {
        console.error("An error occurred while fetching Like Update:", error);
    }
}else if(isLike=="N"){
    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/dislike-prompt',
            {
                method: 'PUT',
            },
            {},
            true,
            params,
        );

        if (response.code === 200) {
            console.log("Fetch dislike update success: 7");

        } else {
            console.error(`Failed to fetch dislike update : ${response.message}`);
        }
    } catch (error) {
        console.error("An error occurred while fetching dislike Update:", error);
    }
}

};

export default LikePrompt;
