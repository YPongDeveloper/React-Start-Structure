import { apiRequest } from "../api/api.ts";
import { ResponseModel } from "../../model/ResponseModel.tsx";


const FetchUpdateFavorite = async (promptId: number | undefined,favorite: boolean): Promise<void | null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/favorite-prompt',
            {
                method: 'PUT',
            },
            {},
            true,
            params,
            {
                "favorite": favorite
            }
        );

        if (response.code === 200) {
            console.log("Fetch Favorite update success: 7");

        } else {
            console.error(`Failed to fetch Favorite update : ${response.message}`);
        }
    } catch (error) {
        console.error("An error occurred while fetching Favorite update:", error);
    }
};

export default FetchUpdateFavorite;
