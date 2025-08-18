import { apiRequest } from "../api/api.ts";

interface PromptListResponse {
    code: number;
    message: string;
    data: {
        promptInfoList: Prompt[];
    };
}

export interface Prompt {
    promptId: number;
    promptName: string;
    userId: string;
    promptDetail: string;
    categoryId: string;
    recommendId: string;
    likeCount: number;
    time: Date;
    isPublic: string;
    isFavorite:string;
    isLike: string;
    commentCount:number;
    isOwner:string;
    alertFunction?: (message: string, type: "error" | "warning" | "info" | "success") => void;
}

const PromptInfoList = async (explore:boolean): Promise<Prompt[] | null> => {
    const param = { explore };
    try {
        const response = await apiRequest<PromptListResponse>(
            '/prompt/prompt-list',
            {
                method: 'GET',
    },
            {},
            true,
            param
        );

            if(response.code === 200) {
                console.log("succes PromptList");
                return response.data.promptInfoList;
            }else{
                console.log("fail PromptList");
                return null;
            }
    } catch (error) {
        console.error("An error occurred while fetching Prompt List:", error);
        return null;
    }
};

export default PromptInfoList;
