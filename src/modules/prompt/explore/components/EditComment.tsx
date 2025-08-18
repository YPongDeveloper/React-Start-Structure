import React, {useEffect, useState} from 'react';

interface EditCommentProps {
    isOpen: boolean;
    commentId: number|null;
    initialComment: string|null;
    onSave: (commentId: number, newComment: string) => void;
    onCancel: () => void;
}

const EditComment: React.FC<EditCommentProps> = ({isOpen, commentId, initialComment, onSave, onCancel }) => {
    const [newComment, setNewComment] = useState(initialComment);
    useEffect(() => {
        setNewComment(initialComment || "");
    }, [initialComment]);
    const handleSave = () => {
        if(newComment&&commentId){
            onSave(commentId, newComment);
        }
    };
    if (!isOpen) return null;
    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center dark:bg-opacity-90 dark:bg-black">
            <div className="bg-white p-6 rounded-lg shadow-lg w-80 dark:bg-dark-background">
                <h2 className="text-lg font-bold mb-4 dark:text-dark-text">Edit Comment</h2>
                <textarea
                    value={newComment || ""}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSave();
                        }
                    }}
                    className="w-full border border-gray-300 rounded p-2 mb-4 focus:outline-none focus:ring focus:ring-blue-300 dark:bg-dark-primary dark:text-dark-text"
                    placeholder="Enter your comment"
                />
                <div className="flex justify-center gap-12 space-x-2">
                    <button
                        onClick={handleSave}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                        Confirm
                    </button>
                    <button
                        onClick={onCancel}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditComment;
