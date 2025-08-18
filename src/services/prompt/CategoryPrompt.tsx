import {apiCategoryRequest} from "../api/apiCategory.ts";

export interface Category {
    categoryId:string;
}
const CategoryPrompt = async (): Promise<Category[] | null> => {

    try {
        const response = await apiCategoryRequest<Category[]>(
            '/category',
            {
                method: 'GET',
            },
            {},
            false,
        );

        if (response) {
            console.log("Fetch category success ");
            return response;
        } else {
            console.error(`Failed to fetch Category`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Category :", error);
        return null;
    }
};

export default CategoryPrompt;
