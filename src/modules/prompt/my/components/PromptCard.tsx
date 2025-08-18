import React, {  useState } from 'react';
import  { Prompt } from "../../../../services/prompt/PromptList.tsx";
import FetchUpdatePublicPrompt from '../../../../services/prompt/UpdatePublicPrompt.tsx';
import FetchUpdateFavorite from '../../../../services/prompt/FetchUpdateFavorite.tsx';
import DeletePrompt from "../../../../services/prompt/DeletePrompt.tsx";
import PopupEditPrompt from "../../../../components/PopupEditPrompt.tsx";
import UpdatePrompt from "../../../../services/prompt/UpdatePrompt.tsx";
import { FaPencilAlt  } from "react-icons/fa";
import Popup from "./Popup.tsx";
import NewChatPopup from "./NewChatPopup.tsx";
import NewChatIma from "../../../../assets/images/newChat.png"

const PromptCard: React.FC<Prompt> = ({ promptId, promptName: initialPromptName,likeCount: initialLikeCount,commentCount:initialCommentCount,userId, promptDetail: initialPromptDetail, recommendId: initialRecommendId, isPublic, isFavorite, categoryId: initialCategoryId,alertFunction }) => {
    const [isFav, setIsFav] = useState<boolean>(isFavorite === 'Y' ? true : false);
    const [isPublicPrompt, setIsPublicPrompt] = useState<boolean>(isPublic === 'Y' ? true : false);
    const [showPrompt, setShowPrompt] = useState<boolean>(true);
    const [popupOpen, setPopupOpen] = useState(false);
    const [currentCommentCount, setCurrentCommentCount] = useState(initialCommentCount);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [promptName, setPromptName] = useState<string>(initialPromptName);
    const [promptDetail, setPromptDetail] = useState<string>(initialPromptDetail);
    const [recommendId, setRecommendId] = useState<string>(initialRecommendId);
    const [currentLikeCount] = useState(initialLikeCount);
    const [showNewChatPopup, setShowNewChatPopup] = useState(false);
    const [categoryId, setCategoryId] = useState<string>(initialCategoryId);

    const handleFavoriteToggle = async () => {
        const newStatus = !isFav;
        setIsFav(newStatus);

        try {
            await FetchUpdateFavorite(promptId, newStatus);
        } catch (error) {
            console.error("Error updating favorite status:", error);
            setIsFav(!newStatus);
        }
    };
    const handleCommentChangeFromPopup = (newCommentCount: number) => {
        setCurrentCommentCount(newCommentCount);
    };
    const FetchUpdatePrompt = async (data: {
        promptName: string;
        promptDetail: string;
        recomendId: string;
        categoryId: string;
    }) => {
        try {

            const result = await UpdatePrompt(
                promptId,
                data.promptName,
                data.promptDetail,
                data.recomendId,
                data.categoryId
            );
            if(result){
                alertFunction?.("Update prompt successfuly", "success");
            }else{
                    alertFunction?.("Update prompt failed", "error");
            }
            setPromptName(data.promptName);
            setPromptDetail(data.promptDetail);
            setRecommendId(data.recomendId);
            setCategoryId(data.categoryId);
            console.log("Prompt updated successfully!");
        } catch (error) {
            console.error("Error updating prompt:", error);
        }
    };

    const handleEdit = () => {
        setPopupOpen(true);
    };
    const handleDeletePrompt = async () => {
        try {
            const result = await DeletePrompt(promptId);
            if(result){
                alertFunction?.("Prompt deleted successfully", "success");
            }else{
                alertFunction?.("Prompt deleted failed", "error");
            }
            console.log(`Deleted prompt with prompt ID: ${promptId}`);
            setShowPrompt(false);
        } catch (error) {
            console.error("Error deleting prompt:", error);
        }

    };
    const handlePublicToggle = async () => {
        const newStatus = !isPublicPrompt;
        setIsPublicPrompt(newStatus);

        try {
            await FetchUpdatePublicPrompt(promptId, newStatus ? "Y" : "N");
        } catch (error) {
            console.error("Error updating public status:", error);
            setIsPublicPrompt(!newStatus);
        }
    };

    if (!showPrompt) return null;
    return (
        <div className="flex items-start sm:items-center flex-col sm:flex-row dark:bg-dark-primary hover:bg-gray-100 dark:hover:bg-black justify-between px-4 py-3 bg-white rounded-lg shadow-sm">
            <div className="flex-1 text-left">
                <button onClick={()=>setIsPopupOpen(true)} className="w-full text-left">
                <h3 className="text-lg font-semibold dark:text-dark-text ">{promptName}</h3>
                <p className="text-sm dark:text-gray-300 text-gray-600 hidden sm:block">
                    {promptDetail && promptDetail.length > 90 ? `${promptDetail.substring(0, 90)}...` : promptDetail}
                </p>

                <p className="mt-1 text-sm text-green-600 dark:text-dark-prior  hidden sm:block">Recommend Model: {recommendId}</p>
                </button>
            </div>
            <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500 flex items-center space-x-2">
                    <button
                        onClick={handlePublicToggle}
                        className={`px-2 py-1 sm:px-3 sm:py-2 text-sm font-medium rounded-lg ${isPublicPrompt ? 'text-white bg-green-600 hover:bg-green-700' : ' text-black bg-gray-200  hover:bg-gray-300'}`}>
                        <div className="flex items-center space-x-1">
                            Public
                        </div>
                    </button>

                    <div className="sm:w-8">
                        <button
                            onClick={handleFavoriteToggle}
                            className="text-lg focus:outline-none transition duration-200 ease-in-out "
                        >
                            {isFav ? (
                                <span
                                    className="text-yellow-500 text-lg sm:text-2xl ">⭐</span>
                            ) : (
                                <span className="text-gray-400 text-2xl sm:text-4xl hover:text-yellow-400">☆</span>
                            )}
                        </button>
                    </div>

                    <button
                        className="text-lg focus:outline-none bg-green-200 hover:bg-blue-400 rounded-full p-1 sm:p-3 transition-colors duration-200 dark:bg-dark-background dark:hover:bg-orange-400 "
                        onClick={handleEdit}
                    >
                        <FaPencilAlt className="text-gray-700 text-xl dark:text-dark-text "/>
                    </button>
                    <button
                        className="text-lg focus:outline-none bg-green-200 hover:bg-blue-400 rounded-full p-1 sm:p-3 transition-colors duration-200 dark:bg-gray-400 dark:hover:bg-dark-prior "
                        onClick={() => setShowNewChatPopup(true)}
                    >

                        <img
                            src={NewChatIma}
                            alt="New Chat"
                            className="w-6 h-6"
                            />
                    </button>
                </div>

            </div>
            <Popup
                isOpen={isPopupOpen}
                onClose={() => setIsPopupOpen(false)}
                promptData={{
                    promptId,
                    commentCount: currentCommentCount,
                    promptName,
                    promptDetail,
                    recommendId,
                    userId,
                    likeCount: currentLikeCount,
                }}
                onCommentChange={handleCommentChangeFromPopup}
            />
            <PopupEditPrompt
                isOpen={popupOpen}
                onClose={() => setPopupOpen(false)}
                saveSessionToPrompt={FetchUpdatePrompt}
                initialData={{
                    promptName: promptName,
                    promptDetail: promptDetail,
                    recomendId: recommendId||"",
                    categoryId: categoryId,
                }}
                deletePrompt={handleDeletePrompt}
            />
            {showNewChatPopup &&
                <NewChatPopup onClose={() => setShowNewChatPopup(false)} promptId={promptId}/>}
        </div>
    );
};

export default PromptCard;
