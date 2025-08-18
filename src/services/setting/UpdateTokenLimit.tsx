import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const UpdateTokenLimit = async (userIds : string[],tokenLimit:number): Promise<{success:boolean}> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/admin/update-token-limit',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "userId": userIds,
                "tokenLimit":tokenLimit
            }
        );

        if (response.code === 200) {
            console.log("Successfully Update Token Limit");
            return { success: true };;
        } else {
            console.error(`Failed to Update Token Limit : ${response.message}`);
            return { success: false };;
        }
    } catch (error) {
        console.error("An error occurred while fetching Update Token Limit:", error);
        return { success: false };;
    }
};

export default UpdateTokenLimit;
