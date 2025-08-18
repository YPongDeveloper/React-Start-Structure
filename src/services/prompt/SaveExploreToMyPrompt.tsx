import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const SaveExploreToMyPrompt = async (promptId : number): Promise<number|null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/save-explore-prompt',
            {
                method: 'PUT',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Successfully Add Explore prompt to MyPrompt");
            return 200;
        } else {
            console.error(`Failed to Add Explore prompt to MyPrompt : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Add Explore prompt to MyPrompt:", error);
       return null;
    }
};

export default SaveExploreToMyPrompt;
