import { apiRequest } from "../api/api.ts";
import { ProviderListResponse, ProviderList } from "../../model/ProviderListResponse.tsx";

const fetchProviderList = async (): Promise<ProviderList[] | null> => {
    try {
        const ProviderData = await apiRequest<ProviderListResponse>(
            '/chat/provider-list',
            { method: 'GET' },
            {},
            false
        );

        if (ProviderData.code === 200) {
            console.log("Provider List: ", ProviderData.data);
            const providerList = ProviderData.data.modelGroup;
            return providerList;
        } else {
            console.error('Failed to fetch Provider List');
            return null;
        }
    } catch (error) {
        console.error('Error fetching Provider List:', error);
        return null;
    }
};

export default fetchProviderList;
