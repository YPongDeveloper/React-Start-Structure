import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";

const DeleteInstruction = async (sessionId:string): Promise<number | null> => {
    const param = { sessionId }
    try {
        const response = await apiRequest<ResponseModel>(
            '/chat/delete-prompt',
            { method: 'DELETE' },
            {},
            true,
            param
        );

        if (response.code === 200) {
            console.log("DELETE instruction Success Section ID: ",sessionId);
            return 200;
        } else {
            console.error('Failed to Delete instruction Section ID');
            return null;
        }
    } catch (error) {
        console.error('Error fetching Delete instruction Section Chat:', error);
        return null;
    }
};

export default DeleteInstruction;
