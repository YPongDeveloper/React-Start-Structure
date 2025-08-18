import { apiRequest } from "../api/api.ts";
import { ResponseModel } from "../../model/ResponseModel.tsx"
const AddComment = async (promptId: number ,comment: string|undefined): Promise<void | null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<ResponseModel>(
            '/prompt/add-comment',
            {
                method: 'POST',
            },
            {},
            true,
            params,
            {
                "comment": comment
            }
        );

        if (response.code === 200) {
            console.log("Fetch Add Comment success ");

        } else {
            console.error(`Failed to fetch Add comment : ${response.message}`);
        }
    } catch (error) {
        console.error("An error occurred while fetching Add comment :", error);
    }
};

export default AddComment;
