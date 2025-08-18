import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const SavePrompt = async (promptName:string,promptDetail:string,chatId:string,recommendId:string,categoryId:string): Promise<number|null> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/chat/save-prompt',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            {
                "promptName":promptName,
                "promptDetail":promptDetail,
                "categoryId":categoryId,
                "recommendId":recommendId,
                "chatId":chatId,
            }
        );

        if (response.code===200) {
            console.log("Fetch Save Prompt success ");
            return 200;
        } else {
            console.error(`Failed to fetch Save Prompt`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Save Prompt :", error);
        return null;
    }
};

export default SavePrompt;
