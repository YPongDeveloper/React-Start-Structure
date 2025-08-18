import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const DeletePrompt = async (promptId : number): Promise<boolean> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return false;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/delete-prompt',
            {
                method: 'DELETE',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Successfully Delete Prompt");
            return true;
        } else {
            console.error(`Failed to Delete Prompt : ${response.message}`);
            return false;
        }
    } catch (error) {
        console.error("An error occurred while fetching Delete Prompt:", error);
        return false;
    }
};

export default DeletePrompt;
