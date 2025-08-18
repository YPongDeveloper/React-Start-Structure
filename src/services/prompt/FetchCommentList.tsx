import { apiRequest } from "../api/api.ts";

export interface Comment {
    commentId:number;
    createBy:string;
    commentDetail:string;
    createDate:Date;
}

interface CommentListResponse {
    code: number;
    message: string;
    data: {
        commentList: Comment[];
    };
}

const FetchCommentList = async (promptId: number | undefined): Promise<Comment[] | null> => {
    if (!promptId) {
        console.error("promptId is required but was not provided.");
        return null;
    }

    const params = { promptId };

    try {
        const response = await apiRequest<CommentListResponse>(
            '/prompt/comment-list',
            {
                method: 'GET',
            },
            {},
            false,
            params
        );

        if (response.code === 200) {
            console.log("Fetch Comment List success:", response.data);
            const commentResponse = response.data.commentList;
            console.log("Comment List :", commentResponse);
            return commentResponse;
        } else {
            console.error(`Failed to fetch Comment List: ${response.message}`);
            return null;
        }
    } catch (error) {
        console.error("An error occurred while fetching Comment List:", error);
        return null;
    }
};

export default FetchCommentList;
