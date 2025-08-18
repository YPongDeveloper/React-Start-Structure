import { apiRequest } from "../api/api.ts";
import {ResponseModel} from "../../model/ResponseModel.tsx";


const ChangePasswordByUser = async (password:string,newPassword:string): Promise<string> => {

    try {
        const response = await apiRequest<ResponseModel>(
            '/auth/change-password',
            {
                method: 'PUT',
            },
            {},
            true,
            undefined,
            {
                "password":password,
                "newPassword":newPassword
            }
        );

        if (response.code === 200) {
            console.log("Successfully Change Password By User");
            return "200";
        } else {
            console.error(`Failed to Change Password By User : ${response.message}`);
            return response.message;
        }
    } catch (error) {
        console.error("An error occurred while fetching Change Password By Admin:", error);
        return error instanceof Error ? error.message : String(error);
    }

};

export default ChangePasswordByUser;
