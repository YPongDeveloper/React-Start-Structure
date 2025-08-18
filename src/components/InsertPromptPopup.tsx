import React, { useState, useEffect } from "react";
import PromptInfoList, {Prompt} from "../services/prompt/PromptList.tsx";

interface PromptPopupProps {
    onAdd: (promptId: number) => void;
    onClose: () => void;
}

const InsertPromptPopup: React.FC<PromptPopupProps> = ({ onAdd, onClose }) => {
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([]);

    useEffect(() => {
        const fetchPrompts = async () => {
            try {
                const data = await PromptInfoList(false);
                if(data){
                    setPrompts(data);
                    setFilteredPrompts(data);
                }

            } catch (error) {
                console.error("Failed to fetch prompts:", error);
            }
        };
        fetchPrompts();
    }, []);

    useEffect(() => {
        const filtered = prompts.filter((prompt) =>
            prompt.promptName.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredPrompts(filtered);
    }, [searchTerm, prompts]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-opacity-90 dark:bg-black">
            <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative dark:bg-dark-background">
                <button
                    className="absolute top-2 right-2 text-gray-500 hover:text-gray-700  dark:text-dark-text "
                    onClick={onClose}
                >
                    &times;
                </button>

                <h2 className="text-lg font-semibold text-gray-800 mb-4  dark:text-dark-text">Search Prompts</h2>

                <input
                    type="text"
                    placeholder="Search prompts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-500  dark:text-dark-text dark:bg-dark-primary"
                />

                <div className="space-y-4 overflow-y-auto max-h-80 ">
                    {filteredPrompts.map((prompt) => (
                        <div
                            key={prompt.promptId}
                            className="border border-gray-300 rounded p-4 shadow-sm bg-white flex-row flex justify-between items-center dark:bg-dark-primary"
                        >
                            <div className="flex flex-col h-16 w-52">
                                <h3 className="text-md font-semibold text-gray-700  dark:text-dark-text">
                                    {prompt.promptName}
                                </h3>
                                <p className="text-sm text-gray-600  dark:text-gray-400">
                                    {prompt.promptDetail.length > 50
                                        ? `${prompt.promptDetail.slice(0, 50)}...`
                                        : prompt.promptDetail}
                                </p>
                            </div>


                            <button
                                onClick={() => {
                                    onAdd(prompt.promptId);
                                    onClose();
                                }}
                                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none dark:bg-dark-prior dark:text-dark-background dark:hover:bg-dark-secondary dark:hover:text-dark-text"
                            >
                                Add
                            </button>
                        </div>
                    ))}
                    {filteredPrompts.length === 0 && (
                        <p className="text-sm text-gray-500 text-center">No prompts found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InsertPromptPopup;
