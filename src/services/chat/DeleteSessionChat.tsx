import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";

const DeleteSessionChat = async (chatId: string): Promise<number | null> => {
    const param = { chatId }
    try {
        const response = await apiRequest<ResponseModel>(
            '/chat/delete-section',
            { method: 'DELETE' },
            {},
            true,
            param
        );

        if (response.code === 200) {
            console.log("DELETE Success Section ID: ",chatId);
            return 200;
        } else {
            console.error('Failed to Delete Section ID');
            return null;
        }
    } catch (error) {
        console.error('Error fetching Delete Section Chat:', error);
        return null;
    }
};

export default DeleteSessionChat;
