import React from 'react';

interface PopupConfirmProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const PopupConfirmDelete: React.FC<PopupConfirmProps> = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-black dark:bg-opacity-90 dark:text-dark-text "
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg p-6 w-[90%] max-w-sm flex flex-col space-y-4 relative dark:bg-dark-background"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="absolute top-2 right-2 text-gray-600 hover:text-gray-900 dark:text-white dark:hover:text-red-500"
                    onClick={onClose}
                >
                    ✕
                </button>

                <h2 className="text-xl font-bold text-center">You want to Delete this ShareId?</h2>

                <div className="mt-4 flex justify-center gap-12">
                    <button
                        className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                        onClick={onConfirm}
                    >
                        Confirm
                    </button>
                    <button
                        className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                </div>
            </div>
        </div>
    );
};

export default PopupConfirmDelete;
