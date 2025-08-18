export interface ProviderList {
    chatModelGroupId : number,
    chatModelGroup : string,
    aiGroupName : string,
    logoImage: string,
}

export interface ProviderListResponse {
    code: number;
    message: string;
    data: {
        modelGroup: ProviderList[];
    };
}
