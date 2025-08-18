export interface ModelList {
    chatModelInfoId:number;
    chatModelName:string;
    isImageUploadable:string;
    isPdfUploadable:string;
}

export interface ModelListResponse {
    code: number;
    message: string;
    data: {
        models: ModelList[];
    };
}
