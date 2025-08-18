// ImageModal.tsx

import React from 'react';

interface ImageModalProps {
    imageSrc: string | null;
    onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageSrc, onClose }) => {
    if (!imageSrc) return null;

    return (
        <div
            className="fixed inset-0 bg-black  flex justify-center items-center z-50"
            onClick={onClose}
        >
            <div className="relative">
                <img src={imageSrc} className="max-w-full max-h-full" alt="Full view" />
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-white text-xl bg-red-500 p-2 rounded-full hover:bg-red-700"
                >
                    ×
                </button>
            </div>
        </div>
    );
};

export default ImageModal;
