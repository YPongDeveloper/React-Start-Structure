import React, { useState, useEffect } from "react";
import {loadTokens} from "../../services/authentication/LoadToken.tsx";
import TokenIcon from "../../assets/images/token.png";
import PopupNewPassword from "../../components/PopupNewPassword.tsx";
import ChangePasswordByUser from "../../services/setting/ChangePasswordByUser.tsx";
import {FaTrash,FaShareAlt} from "react-icons/fa";
import ShareList, {shareList} from "../../services/share/ShareList.tsx";
import DeleteShareId from "../../services/share/DeleteShareId.tsx";
import PopupConfirmDelete from "../../components/PopupConfirmDelete.tsx";
import GenarateNewShareLink from "../../components/GenarateNewShareLink.tsx";
import {useNavigate} from "react-router-dom";
import {Alert, Snackbar} from "@mui/material";
import UserImage from "../../assets/images/userLogo.png";

const Setting: React.FC = () => {
    const navigate = useNavigate();
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [tokenLimit, setTokenLimit] = useState<number | null>(null);
    const [tokenUsage, setTokenUsage] = useState<number | null>(null);
    const [isPopupChangePassword, setIsPopupChangePassword] = useState<boolean>(false);
    const [shareList,setShareList] = useState<boolean>(false);
    const [shareListData, setShareListData] = useState<shareList[]>([]);
    const [shareId, setShareId] = useState<string>("");
    const [isPopupDeleteShare, setIsPopupDeleteShare] = useState(false);
    const [isPopupShareLink, setIsPopupShareLink] = useState<boolean>(false);
    const userId = localStorage.getItem("userId");
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        if (!isDarkMode) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    };
    const handleDeleteShare=async (shareId: string)=> {
        const result = await DeleteShareId(shareId);
        if(result){
            setAlertMessage("Deleted Share Successfully!.");
            setTypeAlert("success");
            setAlertOpen(true);
        }else{
            setAlertMessage("Unable to delete Share Successfully!");
            setTypeAlert("error")
            setAlertOpen(true);
        }
        setIsPopupDeleteShare(false);
        FetchShareList();
    }
    const FetchShareList = async () =>{
        const shareLData = await ShareList();
        if(shareLData){
            setShareListData(shareLData);
            console.log("Share List Info",shareList);
        }
    }
     const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        navigate("/login");

    };
    const FetchToken = async () => {
        const tokenData = await loadTokens();
        if (tokenData) {
            console.log("Token Data:", tokenData);
            setTokenLimit(tokenData.tokenLimit);
            setTokenUsage(tokenData.tokenUsage);
        } else {
            console.error("Failed to load tokens");
        }
    }
    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark") {
            setIsDarkMode(true);
            document.documentElement.classList.add("dark");
        }
    }, []);
    const handleShowConfirmPopup = () => {
        setIsConfirmOpen(true); // เปิด Popup Confirm
    };

    const handleCloseConfirmPopup = () => {
        setIsConfirmOpen(false);
    };
    useEffect(() => {
        FetchToken();
        FetchShareList();
        localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    }, [isDarkMode]);
   const handleChangePasswordSubmit = async (data: { userId: string; password: string; newPassword: string })=> {
       const result = await ChangePasswordByUser(data.password,data.newPassword);
       if(result==="200"){
           setAlertMessage("Change Password Successfully!");
           setTypeAlert("success");
           setAlertOpen(true);
       }else{
           setAlertMessage(result);
           console.log("result error",result);
           setTypeAlert("error");
           setAlertOpen(true);
       }
       setIsPopupChangePassword(false)
       console.log("Change Password:");
    }
    return (
        <div className="min-h-screen bg-gray-100 flex  items-center justify-center px-4 dark:bg-dark-primary">

            <button
                onClick={handleShowConfirmPopup}
                className="absolute top-4 right-4 flex items-center gap-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-300 shadow"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="w-5 h-5"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-9A2.25 2.25 0 002.25 5.25v13.5A2.25 2.25 0 004.5 21h9a2.25 2.25 0 002.25-2.25V15m6-3h-12m3-3l3 3-3 3"
                    />
                </svg>
                Logout
            </button>

            <div
                className="sm:w-[600px] sm:h-[500px] bg-white dark:bg-dark-background dark:text-dark-text p-6 rounded-lg shadow-lg">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold dark:text-dark-text">Setting</h1>
                    <button
                        onClick={toggleDarkMode}
                        className="p-2 bg-gray-200 dark:bg-gray-700 rounded-full transition-colors duration-300"
                    >
                        {isDarkMode ? "☀️" : "🌙"}
                    </button>
                </div>
                <div className="flex w-full max-w-2xl mt-6 dark:text-dark-text border-b border-gray-300">
                    <button className={`px-4 py-2 text-sm font-medium text-black-600 border-b-2  ${
                        shareList ? "hover:text-blue-600" : "border-blue-600"
                    }`}
                            onClick={() => setShareList(false)}
                    >
                        Token
                    </button>
                    <button
                        className={`px-4 py-2 text-sm font-medium text-black-600 border-b-2 ${
                            shareList ? 'border-blue-600' : 'hover:text-blue-600 '
                        }`}
                        onClick={() => setShareList(true)}
                    >
                        Share List
                    </button>
                </div>
                {!shareList &&
                    <div className="mb-6 py-3 pt-8">
                        <div
                            className="bg-green-100 dark:bg-dark-prior p-4 rounded-lg flex items-center justify-between shadow">
                            <div className="flex items-center gap-2">
                                <img
                                    src={TokenIcon}
                                    alt="Token Icon"
                                    className="w-8 h-8"
                                />
                                <div
                                    className="text-xl font-bold text-green-600 dark:text-dark-background">{tokenUsage !== null ? tokenUsage.toLocaleString() : "Loading..."}/{tokenLimit !== null ? tokenLimit.toLocaleString() : "Loading..."}</div>
                            </div>

                        </div>
                    </div>

                }
                {!shareList && <div
                    className="bg-orange-200 dark:bg-dark-primary p-4 mt-4 mb-4 rounded-lg flex items-center justify-between shadow">
                    <div className="flex items-center gap-2">
                        <img src={UserImage} alt="Token Icon" className="sm:w-8 sm:h-8 w-5 h-5"/>
                        <div className="sm:text-xl font-bold text-green-600 dark:text-dark-text">
                            USER : {userId !== null ? userId : "Loading..."}
                        </div>
                    </div>

                </div>}
                {!shareList &&
                    <div className="space-y-4">

                        <button
                            className="text-sm text-blue-500 dark:text-blue-300 mt-2 underline hover:text-blue-950 dark:hover:text-blue-600"
                            onClick={() => setIsPopupChangePassword(true)}
                        >
                            Change Password
                        </button>
                    </div>
                }
                {shareList && (
                    <div className="w-full h-2xl max-w-2xl mt-6 max-h-2xl">
                        <div className="overflow-x-auto bg-white shadow rounded-lg max-h-64 overflow-y-auto">
                            {shareListData.length > 0 ? (
                                <table className="min-w-full table-auto dark:bg-dark-primary">
                                    <thead className="bg-gray-100 dark:bg-dark-prior dark:text-dark-background sticky top-0 z-10">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Session Name</th>
                                        <th className="px-4 py-2 text-left">CreateDate</th>
                                        <th className="px-4 py-2 text-left">Session</th>
                                        <th className="px-4 py-2 text-center">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {shareListData
                                        .slice()
                                        .sort((a, b) => new Date(b.createDate).getTime() - new Date(a.createDate).getTime())
                                        .map((share, index) => (
                                            <tr key={index} className="border-b">
                                                <td className="px-4 py-2">{share.chatName}</td>
                                                <td className="px-4 py-2">
                                                    {new Date(share.createDate).toLocaleString("en-US", {
                                                        year: "numeric",
                                                        month: "2-digit",
                                                        day: "2-digit",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        hour12: false,
                                                    })}
                                                </td>
                                                <td className="px-4 py-2">{share.shareId}</td>
                                                <td className="px-4 py-2 flex justify-center items-center">
                                                    <div className="relative">
                                                        <button
                                                            className="text-gray-600 hover:text-orange-800 dark:text-dark-text mr-4"
                                                            onClick={() => {
                                                                setShareId(share.shareId);
                                                                setIsPopupShareLink(true);
                                                            }}
                                                        >
                                                            <FaShareAlt size={20} />
                                                        </button>
                                                        <button
                                                            className="text-gray-600 hover:text-red-800 dark:text-dark-text"
                                                            onClick={() => {
                                                                setShareId(share.shareId);
                                                                setIsPopupDeleteShare(true);
                                                            }}
                                                        >
                                                            <FaTrash size={20} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-center py-4 text-gray-500 dark:text-dark-text dark:bg-dark-background">
                                    No result Share List.
                                </div>
                            )}
                        </div>
                    </div>
                )}


            </div>
            {
                isPopupChangePassword && userId &&
                <PopupNewPassword
                    userId={userId}
                    onSubmit={handleChangePasswordSubmit}
                    onClose={() => setIsPopupChangePassword(false)}
                />
            }
            {shareId?.trim() !== "" && (
                <PopupConfirmDelete
                    isOpen={isPopupDeleteShare}
                    onClose={() => setIsPopupDeleteShare(false)}
                    onConfirm={() => handleDeleteShare(shareId)}
                />
            )}
            {isPopupShareLink&& shareId?.trim() !== ""&&(
                <GenarateNewShareLink
                    shareId={shareId}
                    onClose={() => setIsPopupShareLink(false)}
                  />
            )
            }
            {isConfirmOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-black dark:bg-opacity-90">
                    <div className="bg-white p-6 rounded-lg w-80 text-center dark:bg-dark-background">
                        <p className="text-lg mb-4 dark:text-dark-text">Are you sure you want to log out?</p>
                        <div className="flex justify-around">
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-700"
                            >
                                Yes
                            </button>
                            <button
                                onClick={handleCloseConfirmPopup}
                                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                            >
                                No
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

export default Setting;
