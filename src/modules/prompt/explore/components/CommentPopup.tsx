import React, { useEffect, useState } from "react";
import FetchCommentList, { Comment } from "../../../../services/prompt/FetchCommentList.tsx";

interface CommentPopupProps {
    promptId: number;
    isOpen: boolean;
    onClose: () => void;
}

const CommentPopup: React.FC<CommentPopupProps> = ({ promptId, isOpen, onClose }) => {
    const [commentList, setCommentList] = useState<Comment[]>([]);
    const [expandedComments, setExpandedComments] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        if (isOpen) {
            fetchCommentList();
        }
    }, [isOpen]);

    const toggleComment = (commentId: number) => {
        setExpandedComments((prev) => ({
            ...prev,
            [String(commentId)]: !prev[String(commentId)],
        }));
    };

    const truncateText = (text: string, length: number, isExpanded: boolean) => {
        if (isExpanded || text.length <= length) return text;
        return text.slice(0, length) + "...";
    };

    const fetchCommentList = async () => {
        const comments = await FetchCommentList(promptId);
        if (comments) {
            setCommentList(comments);
            console.log("CommentList is:", comments);
        }
    };

    const formatTime = (date: Date): string => {
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);

        if (diffInSeconds < 60) return "a few seconds ago";
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 30) return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
        const diffInMonths = Math.floor(diffInDays / 30);
        return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-opacity-10 dark:bg-dark-text"
        >
            <div
                className="bg-white rounded-lg p-6 w-[90%] max-w-lg flex flex-col space-y-4 relative dark:bg-dark-background"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="absolute top-2 right-2 text-gray-600 hover:text-gray-900 dark:text-dark-text hover:text-red-500"
                    onClick={onClose}
                >
                    ✕
                </button>

                <div className="flex flex-col space-y-2 text-sm text-gray-600 h-44 max-h-44 overflow-y-auto dark:bg-dark-primary dark:text-dark-prior">
                    {commentList.length === 0 ? (
                        <div className="flex justify-center items-center h-full">
                            <p className="text-center text-gray-500">No results found</p>
                        </div>
                    ) : (
                        commentList
                            .sort((a, b) => new Date(a.createDate).getTime() - new Date(b.createDate).getTime())
                            .map((comment) => {
                                const isExpanded = expandedComments[comment.commentId] || false;
                                return (
                                    <div key={comment.commentId} className="border-b pb-2 flex flex-col space-y-1 relative">
                                        <div className="flex justify-between items-center">
                                            <p className="font-medium">
                                                {comment.createBy} • {formatTime(comment.createDate)}
                                            </p>
                                        </div>

                                        <div className="text-gray-800 dark:text-dark-text">
                                            {truncateText(comment.commentDetail, 90, isExpanded)}
                                            {comment.commentDetail.length > 90 && (
                                                <button
                                                    onClick={() => toggleComment(comment.commentId)}
                                                    className="text-blue-400 hover:text-blue-600 ml-1"
                                                >
                                                    {isExpanded ? "Hide" : "Show"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommentPopup;
