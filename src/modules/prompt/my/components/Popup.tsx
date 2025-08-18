import React, { useEffect, useState } from "react";
import FetchCommentList, { Comment } from "../../../../services/prompt/FetchCommentList.tsx";
import AddComment from "../../../../services/prompt/AddComment.tsx";
import UpdateComment from "../../../../services/prompt/UpdateComment.tsx";
import DeleteComment from "../../../../services/prompt/DeleteComment.tsx";
import PopupConfirmDeleteComment from "./PopupConfirmDeleteComment.tsx";
import EditComment from "./EditComment.tsx";


interface PopupProps {
    isOpen: boolean;
    onClose: () => void;
    promptData: PromptPopUp;
    onCommentChange:(commentCount: number) => void;
}

export interface PromptPopUp {
    promptId: number;
    commentCount: number;
    promptName: string;
    promptDetail: string;
    recommendId: string;
    likeCount: number;
    userId: string;
}

const Popup: React.FC<PopupProps> = ({ isOpen, onClose, promptData,onCommentChange  }) => {
    const [commentList, setCommentList] = useState<Comment[]>([]);
    const [expandedComments, setExpandedComments] = useState<{ [key: string]: boolean }>({});
    const [currentLikeCount] = useState(promptData.likeCount);
    const [newComment, setNewComment] = useState("");
    const user = localStorage.getItem("userId");
    const [isPopupConfirmDeleteComment, setIsPopupConfirmDeleteComment] = useState<boolean>(false);
    const [commentIdToDelete, setCommentIdToDelete] = useState<number >(1);
    const [isEditing, setIsEditing] = useState(false);
    const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
    const [commentToEdited, setCommentToEdited] = useState<string | null>(null);
    useEffect(() => {
        if (isOpen) {
            fetchCommentList();
        }
        const interval = setInterval(() => {
            fetchCommentList();
        }, 8000);

        return () => clearInterval(interval);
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
        const comments = await FetchCommentList(promptData.promptId);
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
    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await AddComment(promptData.promptId, newComment);
            setNewComment("");
            fetchCommentList();

            promptData.commentCount += 1;
            onCommentChange(promptData.commentCount);
        } catch (error) {
            console.error("Failed to add comment:", error);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
    };
    if (!isOpen) {
        return null;
    }
    const handleEditComment = async (commentId: number,newCommentDetail:string) => {
        if (newCommentDetail) {

            await UpdateComment(commentId,newCommentDetail);
            fetchCommentList();
            console.log(`Comment ${commentId} updated to: ${newCommentDetail}`);
            setIsEditing(false);
        }
    };
    const handleEditClick = (commentId: number,commentDetail:string) => {
        if(commentDetail){
            setCommentToEdited(commentDetail);
            setEditingCommentId(commentId);
            setExpandedComments((prev) => ({
                ...prev,
                [`dropdown-${commentId}`]: !prev[`dropdown-${commentId}`],
            }))
            setIsEditing(true);
        }

    };
    const handleDeleteClick = (commentId: number) => {
        setCommentIdToDelete(commentId);
        setIsPopupConfirmDeleteComment(true);
    };

    const handleConfirmDelete = async (commentId: number) => {
        try {
            await DeleteComment(commentId);
            console.log(`Comment ${commentId} deleted`);
            fetchCommentList();
            setCommentList((prev) => prev.filter((comment) => comment.commentId !== commentId));
        } catch (error) {
            console.error("Failed to delete comment:", error);
        }
        setIsPopupConfirmDeleteComment(false);
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-opacity-90 dark:bg-black"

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

                <h2 className="text-xl font-bold dark:text-dark-text">{promptData.promptName}</h2>
                <div className="text-sm text-green-700 dark:text-dark-prior">
                    <span>
                        by {promptData.userId} • {currentLikeCount.toLocaleString()} ❤️ • {promptData.commentCount.toLocaleString()} 💬
                    </span>
                </div>

                <p className="text-gray-800 max-h-40 overflow-y-auto break-words dark:text-dark-text">
                    {promptData.promptDetail}
                </p>


                <div className="bg-gray-100 p-4 rounded-md dark:bg-dark-primary">
                    <p className="font-semibold mb-2 dark:text-dark-text">Recommend Model:</p>
                    <p className="dark:text-dark-prior">{promptData.recommendId}</p>
                </div>

                <div
                    className="flex flex-col space-y-2 text-sm text-gray-600 h-44 max-h-44 overflow-y-auto dark:bg-dark-primary dark:text-dark-prior ">
                    {commentList
                        .sort((a, b) => new Date(a.createDate).getTime() - new Date(b.createDate).getTime())
                        .map((comment) => {
                            const isExpanded = expandedComments[comment.commentId] || false;
                            return (
                                <div key={comment.commentId} className="border-b pb-2 flex flex-col space-y-1 relative">
                                    <div className="flex justify-between items-center">
                                        <p className="font-medium">
                                            {comment.createBy} • {formatTime(comment.createDate)}
                                        </p>

                                        <div className="relative ">
                                            {user === comment.createBy && (
                                                <>
                                                    <button
                                                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                                                        onClick={() =>
                                                            setExpandedComments((prev) => ({
                                                                ...prev,
                                                                [`dropdown-${comment.commentId}`]: !prev[`dropdown-${comment.commentId}`],
                                                            }))
                                                        }
                                                    >
                                                        •••
                                                    </button>
                                                    {expandedComments[`dropdown-${comment.commentId}`] && (
                                                        <div
                                                            className="absolute right-0 mt-2 w-28 bg-white border border-gray-300 rounded-md shadow-md z-10 dark:bg-dark-primary"
                                                        >
                                                            <button
                                                                className="block w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-dark-text dark:hover:bg-dark-secondary"
                                                                onClick={() => handleEditClick(comment.commentId, comment.commentDetail)}
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-dark-secondary dark:hover:text-dark-text"
                                                                onClick={() => handleDeleteClick(comment.commentId)}
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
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
                        })}
                </div>
                <div className="mt-4 flex items-end space-x-4">
          <textarea
              className="w-full border border-gray-300 rounded-md p-2 resize-none"
              placeholder="Add a comment"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
          ></textarea>

                    <button
                        className="mt-2 px-4 py-2 bg-gray-700 text-white rounded-md dark:bg-dark-secondary hover:bg-green-400 hover:text-dark-background"
                        onClick={handleAddComment}
                    >
                        <strong>Send</strong>
                    </button>
                </div>
            </div>

            <PopupConfirmDeleteComment
                isOpen={isPopupConfirmDeleteComment}
                commentId={commentIdToDelete}
                onClose={() => setIsPopupConfirmDeleteComment(false)}
                onConfirm={handleConfirmDelete}
            />
            {

            }
            <EditComment
                isOpen={isEditing}
                commentId={editingCommentId}
                initialComment={commentToEdited}
                onSave={handleEditComment}
                onCancel={handleCancelEdit}
            />
        </div>
    );
};

export default Popup;
