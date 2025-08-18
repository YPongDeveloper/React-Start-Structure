import {SendMessageResponse} from "../chat/SendMessage.tsx";
import {apiFromDataRequest} from "../api/apiFromData.ts";


const SendMessageShare = async (shareId: string|undefined , image : string|undefined , message: string|undefined,chatModelInfoId:number|undefined): Promise<string | null> => {

    try {
        const response = await apiFromDataRequest<SendMessageResponse>(
            '/chat/send-message',
            {
                method: 'POST',
            },
            {},
            true,
            undefined,
            {
                "shareId": shareId,
                "chatModelInfoId": chatModelInfoId,
                "image": image,
                "message":message
            },
        );

        if (response.code === 200) {
            console.log("Fetch send message success sessionId is : ",response.sessionId);

            return response.sessionId;
        } else {
            console.error(`Failed to fetch send message  : ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching send message :", error);
        return null;
    }
};

export default SendMessageShare;
