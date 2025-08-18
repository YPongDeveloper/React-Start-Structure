import React, { useState, useEffect } from "react";
import RecommendIdPrompt, {RecommendPrompt} from "../services/prompt/RecommentIdPrompt.tsx";
import CategoryPrompt, {Category} from "../services/prompt/CategoryPrompt.tsx";
import {Alert, Snackbar} from "@mui/material";

interface PopupProps {
    isOpen: boolean;
    onClose: () => void;
    saveSessionToPrompt: (data: {
        promptName: string;
        promptDetail: string;
        recomendId: string;
        category: string;
    }) => void;
}

const PopupSavePrompt: React.FC<PopupProps> = ({ isOpen, onClose, saveSessionToPrompt }) => {
    const [promptName, setPromptName] = useState("");
    const [promptDetail, setPromptDetail] = useState("");
    const [recomendId, setRecomendId] = useState("");
    const [category, setCategory] = useState("");
    const [recommendOptions, setRecommendOptions] = useState<RecommendPrompt[]|null>([]);
    const [categoryOptions, setCategoryOptions] = useState<Category[] | null>([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [blink, setBlink] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const handleSave = () => {
        if (!promptName.trim()) {
            setAlertMessage("Please enter a prompt name");
            setTypeAlert("warning");
            setAlertOpen(true);
            return;
        }
        setShowConfirm(true);
    };

    const handleConfirmSave = () => {
        saveSessionToPrompt({ promptName, promptDetail, recomendId, category });
        setShowConfirm(false);
        onClose();
    };
    useEffect(() => {
        if (alertOpen) {
            let blinkCount = 0;
            const blinkInterval = setInterval(() => {
                setBlink(prev => !prev);
                blinkCount++;

                if (blinkCount >= 6) {
                    clearInterval(blinkInterval);
                    setBlink(false);
                }
            }, 500);

            return () => clearInterval(blinkInterval);
        }
    }, [alertOpen]);
    useEffect(() => {
        const fetchRecommendOptions = async () => {
            const options = await RecommendIdPrompt();
            setRecommendOptions(options);
            if (options && options.length > 0) {
                setRecomendId(options[0].recommendId);
            }
        };
        const fetchCategoryOptions = async () => {
            const options = await CategoryPrompt();
            setCategoryOptions(options);
            if (options && options.length > 0) {
                setCategory(options[0].categoryId);
            }
        };

        fetchRecommendOptions();
        fetchCategoryOptions();
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-50 dark:bg-black dark:bg-opacity-90">
            <div className="bg-white rounded-lg p-6 shadow-lg w-96 dark:bg-dark-background">
                <h2 className="text-lg font-bold mb-4 dark:text-dark-text">Create Prompt</h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-dark-text">
                        Prompt Name <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        className={`w-full px-3 py-2 dark:bg-gray-300 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${blink ? 'border-red-500' : 'border-gray-300'}`}
                        value={promptName}
                        onChange={(e) => setPromptName(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-dark-text">Prompt Detail</label>
                    <textarea
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 resize-none  dark:bg-gray-300"
                        rows={4}
                        value={promptDetail}
                        onChange={(e) => setPromptDetail(e.target.value)}
                    ></textarea>
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-dark-text">Recommend Model</label>
                    <select
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-300"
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
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-300"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {categoryOptions &&
                            categoryOptions.map((option) => (
                                <option key={option.categoryId} value={option.categoryId}>
                                    {option.categoryId}
                                </option>
                            ))}
                    </select>
                </div>
                <div className="flex justify-end gap-4">
                    <button
                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                        onClick={handleSave}
                    >
                        Save
                    </button>
                </div>
            </div>
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-50 dark:bg-black dark:bg-opacity-90">
                    <div className="bg-white rounded-lg p-6 shadow-lg w-80 dark:bg-dark-primary">
                        <h3 className="text-lg font-bold mb-4 dark:text-dark-text">Save Prompt</h3>
                        <p className="mb-4 dark:text-dark-text">Are you sure to save this prompt?</p>
                        <div className="flex justify-center gap-10">

                            <button
                                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                                onClick={handleConfirmSave}
                            >
                                Confirm
                            </button>
                            <button
                                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                                onClick={() => setShowConfirm(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <Snackbar
                open={alertOpen}
                autoHideDuration={2000}
                onClose={() => setAlertOpen(false)}
                anchorOrigin={{vertical: "top", horizontal: "center"}}
            >
                <Alert onClose={() => setAlertOpen(false)} severity={typeAlert}>
                    {alertMessage}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default PopupSavePrompt;
