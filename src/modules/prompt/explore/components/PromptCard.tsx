import React, { useState} from 'react';
import Popup from "./Popup.tsx";
import {Prompt} from "../../../../services/prompt/PromptList.tsx";
import LikePrompt from "../../../../services/prompt/LikePrompt.tsx";
import SaveExploreToMyPrompt from "../../../../services/prompt/SaveExploreToMyPrompt.tsx";
import PopupConfirm from "./PopupConfirm.tsx";
import CommentPopup from "./CommentPopup.tsx";
import {Alert, Snackbar} from "@mui/material";
const PromptCard: React.FC<Prompt> = ({
                                          promptId,
                                          commentCount:initialCommentCount,
                                          promptName,
                                          promptDetail,
                                          recommendId,
                                          isOwner,
                                          likeCount: initialLikeCount,
                                          isLike,
                                          userId,
                                      }) => {
    const [isLiked, setIsLiked] = useState(isLike === "Y");
    const [currentLikeCount, setCurrentLikeCount] = useState(initialLikeCount);
    const [currentCommentCount, setCurrentCommentCount] = useState(initialCommentCount);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [isPopupConfirmOpen, setIsPopupConfirmOpen] = useState(false);
    const [commentPopupOpen, setCommentPopupOpen] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const handleLike = async () => {
        const newLikedState = !isLiked;
        setIsLiked(newLikedState);
        setCurrentLikeCount(currentLikeCount + (newLikedState ? 1 : -1));
        await fetchSaveLike(newLikedState);
    };
    const handleLikeChangeFromPopup = (newLikedState: boolean, newLikeCount: number) => {
        setIsLiked(newLikedState);
        setCurrentLikeCount(newLikeCount);
    };
    const handleCommentChangeFromPopup = (newCommentCount: number) => {
        setCurrentCommentCount(newCommentCount);
    };
    const fetchSaveLike = async (likeStatus: boolean) => {
        const status = likeStatus ? "Y" : "N";
        try {
            await LikePrompt(promptId, status);
            console.log(`Like status updated: ${status}`);
        } catch (error) {
            console.error("Failed to update like status:", error);
        }
    };
    const handleCommentClick = () => {
        setCommentPopupOpen(true); // Open the popup when the comment icon is clicked
    };

    const handleAddClick = () => {
        setIsPopupConfirmOpen(true);
    };

    const handleConfirmAdd = async () => {
        console.log("Prompt added to your prompts.");
        setIsPopupConfirmOpen(false);
        const result = await SaveExploreToMyPrompt(promptId);
        if(result){
            setAlertMessage("Prompt added to your prompts.");
            setTypeAlert("success");
            setAlertOpen(true);
        }else{
            setAlertMessage("Fail to added to your prompts.");
            setTypeAlert("error");
            setAlertOpen(true);
        }
    };

    const handleCancelAdd = () => {
        setIsPopupConfirmOpen(false);
    };
    return (
        <div className="flex items-start sm:items-center flex-col sm:flex-row justify-between px-4 py-3 bg-white  rounded-lg shadow-sm dark:bg-dark-primary hover:bg-gray-100 dark:hover:bg-black">
            <div className="flex-1 text-left">
                <button onClick={() => setIsPopupOpen(true)} className="w-full text-left">
                    <h3 className="text-lg font-semibold dark:text-dark-text">{promptName}</h3>
                    <p className="text-sm dark:text-gray-300 text-gray-600 hidden sm:block">
                        {promptDetail && promptDetail.length > 50 ? `${promptDetail.substring(0, 50)}...` : promptDetail}
                    </p>
                    <p className="mt-1 text-sm text-green-600 dark:text-dark-prior  hidden sm:block">Recommend Model: {recommendId}</p>
                </button>
            </div>
            <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500 flex items-center space-x-2 dark:text-dark-text">
         <span className="flex items-center space-x-1 cursor-pointer hover:bg-red-500 p-2 rounded-xl" onClick={handleCommentClick}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"
                 className="w-5 h-5 text-gray-500 dark:text-dark-text">
             <path strokeLinecap="round" strokeLinejoin="round"
                 d="M3.75 3h16.5a2.25 2.25 0 012.25 2.25v11.25a2.25 2.25 0 01-2.25 2.25H6l-4.5 4.5V5.25A2.25 2.25 0 013.75 3z"/>
             </svg>
            <span>{currentCommentCount.toLocaleString()}</span>
        </span>

                    <button onClick={handleLike} className="text-lg focus:outline-none">
                        {isLiked ? (
                            <span
                                className="text-gray-400 hover:bg-gray-400 dark:hover:bg-gray-100 rounded-full p-2 transition duration-200 ease-in-out ">❤️</span>
                        ) : (
                            <span
                                className="text-gray-400 hover:bg-red-500 rounded-full p-2 transition duration-200 ease-in-out">🤍</span>
                        )}
                    </button>
                    <span>{currentLikeCount.toLocaleString()}</span>
                </div>
                <button
                    className={`px-4 py-2 text-sm font-medium text-white 
        ${isOwner === 'Y'
                        ? 'bg-gray-500 cursor-not-allowed' // สีเทาและไม่สามารถคลิกได้
                        : 'bg-green-500 hover:bg-green-600 dark:bg-dark-prior dark:text-dark-background dark:hover:bg-dark-secondary dark:hover:text-dark-text'}
        rounded-full`} // เปลี่ยนจาก rounded-lg เป็น rounded-full เพื่อให้ขอบโค้งมากขึ้น
                    onClick={handleAddClick}
                    disabled={isOwner === 'Y'} // ถ้า isOwner เป็น "Y" จะไม่สามารถกดได้
                >
                    {isOwner === 'Y' ? 'Owner' : 'Add'} {/* เปลี่ยนข้อความเป็น "Owner" ถ้า isOwner เป็น "Y" */}
                </button>
            </div>
            <Popup
                isOpen={isPopupOpen}
                onClose={() => setIsPopupOpen(false)}
                promptData={{
                    promptId,
                    isOwner,
                    commentCount: currentCommentCount,
                    promptName,
                    promptDetail,
                    recommendId,
                    userId,
                    likeCount: currentLikeCount,
                    isLike: isLiked ? "Y" : "N",
                }}
                onLikeChange={handleLikeChangeFromPopup}
                onCommentChange={handleCommentChangeFromPopup}
            />
            <PopupConfirm
                isOpen={isPopupConfirmOpen}
                onClose={handleCancelAdd}
                onConfirm={handleConfirmAdd}
            />
            <CommentPopup
                promptId={promptId}
                isOpen={commentPopupOpen}
                onClose={() => setCommentPopupOpen(false)}
            />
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
export default PromptCard;
