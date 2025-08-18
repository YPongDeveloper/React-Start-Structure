import React, { useState } from 'react';

interface PromptCardProps {
    title: string;
    description: string;
    recommendedModel: string;
    views: number;
    likes: number;
}

const PromptCard: React.FC<PromptCardProps> = ({ title, description, recommendedModel, views, likes }) => {
    const [isLiked, setIsLiked] = useState(false);

    const handleLike = () => {
        setIsLiked(!isLiked);
        fetchSaveAdd();
    };

    const fetchSaveAdd = () => {
        console.log(`Saved like for: ${title}`);
    };

    return (
        <div className="flex items-center justify-between px-4 py-3 bg-white border rounded-lg shadow-sm">
            <div className="flex-1">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-gray-600">{description}</p>
                <p className="mt-1 text-sm text-green-600">Recommend Model: {recommendedModel}</p>
            </div>
            <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500 flex items-center space-x-2">
                    <span className="flex items-center space-x-1">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="w-5 h-5 text-gray-500"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3.75 3h16.5a2.25 2.25 0 012.25 2.25v11.25a2.25 2.25 0 01-2.25 2.25H6l-4.5 4.5V5.25A2.25 2.25 0 013.75 3z"
                            />
                        </svg>
                        <span>{views}</span>
                    </span>

                    <button
                        onClick={handleLike}
                        className="text-lg focus:outline-none"
                    >
                        {isLiked ? (
                            <span className="text-red-500">❤️</span>
                        ) : (
                            <span className="text-gray-400">🤍</span>
                        )}
                    </button>
                    <span>{likes}</span>
                </div>
                <button className="px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600">
                    Add
                </button>
            </div>
        </div>
    );
};

export default PromptCard;
