import { apiRequest } from "../api/api.ts";

export interface userInfoList {
    userId: string;
    role: string;
    tokenUsage: number;
    tokenLimit: number;
}
interface userInfoResponse {
    code:number;
    message:string;
    data: {
        userInfoList: userInfoList[];
    }
}
const UserList = async (): Promise<userInfoList[] | null> => {

    try {
        const response = await apiRequest<userInfoResponse>(
            '/admin/user-list',
            {
                method: 'GET',
            },
            {},
            true,
        );

        if (response.code === 200) {
            console.log("Fetch User List success ");
            return response.data.userInfoList;
        } else {
            console.error(`Failed to fetch User list`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching User list :", error);
        return null;
    }
};

export default UserList;
