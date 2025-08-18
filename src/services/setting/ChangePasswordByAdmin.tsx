import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const ChangePasswordByAdmin = async (userId : string,newPassword:string): Promise<string> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/admin/change-password',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "userId": userId,
                "confirmPassword":newPassword,
                "password":newPassword
            }
        );

        if (response.code === 200) {
            console.log("Successfully Change Password By Admin");
            return "200";
        } else {
            console.error(`Failed to Change Password By Admin : ${response.message}`);
            return response.message;
        }
    } catch (error) {
        console.error("An error occurred while fetching Change Password By Admin:", error);
        return error instanceof Error ? error.message : String(error);
    }
};

export default ChangePasswordByAdmin;
