import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const UpdatePrompt = async (promptId : number,promptName:string,promptDetail:string,recommendId:string,categoryId:string): Promise<boolean> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/update-prompt',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "promptId": promptId,
                "promptName":promptName,
                "promptDetail":promptDetail,
                "categoryId":categoryId,
                "recommendId":recommendId,
            }
        );

        if (response.code === 200) {
            console.log("Successfully Update Prompt");
            return true;
        } else {
            console.error(`Failed to Update Prompt : ${response.message}`);
            return false;
        }
    } catch (error) {
        console.error("An error occurred while fetching Update Prompt:", error);
        return false;
    }
};

export default UpdatePrompt;
