import React, { useEffect, useState } from "react";
import RecommendIdPrompt, {RecommendPrompt} from "../services/prompt/RecommentIdPrompt.tsx";
import CategoryPrompt, {Category} from "../services/prompt/CategoryPrompt.tsx";
import PopupConfirm from "../modules/prompt/my/components/PopupConfirm.tsx";
import {FaTrash} from "react-icons/fa";
interface PopupProps {
    isOpen: boolean;
    onClose: () => void;
    saveSessionToPrompt: (data: {
        promptName: string;
        promptDetail: string;
        recomendId: string;
        categoryId: string;
    }) => void;
    initialData: {
        promptName: string;
        promptDetail: string;
        recomendId: string;
        categoryId: string;
    };
    deletePrompt: () => void;
}

const PopupEditPrompt: React.FC<PopupProps> = ({
                                                   isOpen,
                                                   onClose,
                                                   saveSessionToPrompt,
                                                   initialData,
                                                   deletePrompt,
                                               }) => {
    const [promptName, setPromptName] = useState(initialData.promptName || "");
    const [promptDetail, setPromptDetail] = useState(initialData.promptDetail || "");
    const [recomendId, setRecomendId] = useState(initialData.recomendId || "");
    const [categoryId, setCategoryId] = useState(initialData.categoryId || "");
    const [recommendOptions, setRecommendOptions] = useState<RecommendPrompt[]|null>([]);
    const [categoryOptions, setCategoryOptions] = useState<Category[] | null>([]);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setPromptName(initialData.promptName);
            setPromptDetail(initialData.promptDetail);
            setRecomendId(initialData.recomendId);
            setCategoryId(initialData.categoryId);
        }
    }, [isOpen, initialData]);

    const handleSave = () => {
        saveSessionToPrompt({
            promptName,
            promptDetail,
            recomendId,
            categoryId,
        });
        onClose();
    };
    useEffect(() => {

        const fetchRecommendOptions = async () => {
            const options = await RecommendIdPrompt();
            setRecommendOptions(options);

        };
        const fetchCategoryOptions = async () => {
            const options = await CategoryPrompt();
            setCategoryOptions(options);

        };

        fetchRecommendOptions();
        fetchCategoryOptions();
    }, []);
    const handleDelete = () => {
        setShowConfirm(false);
        deletePrompt();
        onClose();
    };
    const cancelConfirm = () =>{
        setShowConfirm(false);
    }
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center dark:bg-opacity-90 dark:bg-black">
            <div className="bg-white dark:bg-dark-background dark:text-dark-text p-6 rounded-lg shadow-lg w-80">
                <h2 className="text-lg font-bold mb-4">Edit Prompt</h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">
                        Prompt Name <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        value={promptName}
                        onChange={(e) => setPromptName(e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:ring focus:ring-blue-300 dark:bg-dark-primary"
                        placeholder="Enter prompt name"
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Prompt Detail</label>
                    <textarea
                        value={promptDetail}
                        onChange={(e) => setPromptDetail(e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:ring focus:ring-blue-300 dark:bg-dark-primary resize-none"
                        placeholder="Enter prompt detail"
                    ></textarea>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-dark-text">Recommend Model</label>
                    <select
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-dark-primary"
                        value={recomendId}
                        onChange={(e) => setRecomendId(e.target.value)}
                    >

                        {recommendOptions &&
                            recommendOptions.map((option) => (
                                <option key={option.recommendId} value={option.recommendId}>
                                    {option.recommendId}
                                </option>
                            ))}
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-dark-text">Category</label>
                    <select
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-dark-primary"
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                    >
                        {categoryOptions &&
                            categoryOptions.map((option) => (
                                <option key={option.categoryId} value={option.categoryId}>
                                    {option.categoryId}
                                </option>
                            ))}
                    </select>
                </div>
                <div className="flex justify-between space-x-2 items-center">
                    <div>
                        <button
                            onClick={()=>setShowConfirm(true)}
                            className="text-lg focus:outline-none bg-gray-100 hover:bg-red-500 rounded-full p-3 transition-colors duration-200 dark:bg-dark-text dark:hover:bg-red-500"
                        >
                            <FaTrash className="text-gray-900 text-xl" />
                        </button>
                    </div>
                    <div >
                        <button
                            onClick={onClose}
                            className="bg-red-500 text-white px-4 mx-1 py-2 rounded hover:bg-red-600"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className={`bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 ${
                                promptName.trim() === "" ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            disabled={promptName.trim() === ""}
                        >
                            Save
                        </button>

                    </div>
                </div>
            </div>
            <PopupConfirm
                isOpen={showConfirm}
                onClose={cancelConfirm}
                onConfirm={handleDelete}
            />
        </div>
    );
};

export default PopupEditPrompt;
