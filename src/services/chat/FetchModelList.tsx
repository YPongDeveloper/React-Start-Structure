import { apiRequest } from "../api/api.ts";

import {ModelList, ModelListResponse} from "../../model/ModelListResponse.tsx";

const FetchModelList = async (chatModelGroupId:number): Promise<ModelList[] | null> => {
    const params = { chatModelGroupId }
    try {
        const ModelListData = await apiRequest<ModelListResponse>(
            '/chat/model-list',
            { method: 'GET' },
            {},
            false,
            params
        );

        if (ModelListData.code === 200) {
            console.log("Model List: ", ModelListData.data);
            return ModelListData.data.models;
        } else {
            console.error('Failed to fetch Model List');
            return null;
        }
    } catch (error) {
        console.error('Error fetching Model list:', error);
        return null;
    }
};

export default FetchModelList;
