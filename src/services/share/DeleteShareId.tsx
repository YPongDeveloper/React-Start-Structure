import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const DeleteShareId = async (shareId : string): Promise<number|null> => {
    if (!shareId) {
        console.error("shareId is required but was not provided.");
        return null;
    }

    const params = { shareId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/chat/delete-share',
            {
                method: 'DELETE',
            },
            {},
            true,
            params
        );

        if (response.code === 200) {
            console.log("Successfully Delete shareId");
            return 200;
        } else {
            console.error(`Failed to Delete shareId : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Delete shareId:", error);
        return null;
    }
};

export default DeleteShareId;
