import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const UpdateComment = async (commentId : number,commentDetail:string): Promise<void> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/update-comment',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "commentId": commentId,
                "commentDetail":commentDetail
            }
        );

        if (response.code === 200) {
            console.log("Successfully Update Comment");
        } else {
            console.error(`Failed to Update Comment : ${response.message}`);
            return ;
        }
    } catch (error) {
        console.error("An error occurred while fetching Update Comment:", error);
        return ;
    }
};

export default UpdateComment;
