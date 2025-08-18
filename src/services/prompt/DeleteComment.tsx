import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const DeleteComment = async (commentId : number): Promise<void> => {
    if (!commentId) {
        console.error("commentId is required but was not CommentId.");
        return ;
    }

    const params = { commentId };
    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/delete-comment',
            {
                method: 'DELETE',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Successfully Delete Comment");
        } else {
            console.error(`Failed to Delete Comment : ${response.message}`);
            return ;
        }
    } catch (error) {
        console.error("An error occurred while fetching Delete Comment:", error);
        return ;
    }
};

export default DeleteComment;
