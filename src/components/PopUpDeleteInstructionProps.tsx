import React from "react";

interface PopUpDeleteInstructionProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const PopUpDeleteInstruction: React.FC<PopUpDeleteInstructionProps> = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-96">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Confirm Deletion</h2>
                <p className="text-gray-700 dark:text-gray-300">Are you sure you want to delete this item?</p>
                <div className="flex justify-center gap-12 pt-8">
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded"
                    >
                        Confirm
                    </button>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-dark-text rounded"
                    >
                        Cancel
                    </button>

                </div>
            </div>
        </div>
    );
};

export default PopUpDeleteInstruction;
