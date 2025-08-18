import {apiCategoryRequest} from "../api/apiCategory.ts";

export interface RecommendPrompt {
    recommendId:string;
}
const RecommendIdPrompt = async (): Promise<RecommendPrompt[] | null> => {

    try {
        const response = await apiCategoryRequest<RecommendPrompt[]>(
            '/recommend',
            {
                method: 'GET',
            },
            {},
            false,
        );

        if (response) {
            console.log("Fetch RecommendId success ");
            return response;
        } else {
            console.error(`Failed to fetch RecommendId`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching RecommendId :", error);
        return null;
    }
};

export default RecommendIdPrompt;
