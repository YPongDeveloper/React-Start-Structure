import { apiRequest } from "../api/api.ts";

interface promptListResponse {
    code: number;
    message: string;
    data: {
        shareList: shareList[];
    };
}

export interface shareList {
    shareId:string;
    chatName:string;
    createDate: Date;
}

const ShareList = async (): Promise<shareList[] | null> => {
    try {
        const response = await apiRequest<promptListResponse>(
            '/chat/share-list',
            {
                method: 'GET',
            },
            {},
            true,
            undefined
        );

        if(response.code === 200) {
            console.log("succes ShareList");
            return response.data.shareList;
        }else{
            console.log("fail ShareList");
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Share List:", error);
        return null;
    }
};

export default ShareList;
