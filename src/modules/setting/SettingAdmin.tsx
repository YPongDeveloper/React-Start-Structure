import React, { useEffect, useState } from "react";
import UserImage from "../../assets/images/userLogo.png";
import TokenIcon from "../../assets/images/token.png";
import {FaKey, FaTrash, FaPencilAlt, FaShareAlt} from 'react-icons/fa';
import { loadTokens } from "../../services/authentication/LoadToken.tsx";
import UserList, {userInfoList} from "../../services/setting/UserList.tsx";
import PopupUpdateToken from "../../components/PopupUpdateToken.tsx";
import UpdateTokenLimit from "../../services/setting/UpdateTokenLimit.tsx";
import PasswordPopup from "../../components/PasswordPopup.tsx";
import ChangePasswordByAdmin from "../../services/setting/ChangePasswordByAdmin.tsx";
import ChangePasswordByUser from "../../services/setting/ChangePasswordByUser.tsx";
import PopupNewPassword from "../../components/PopupNewPassword.tsx";
import ShareList, {shareList} from "../../services/share/ShareList.tsx";
import GenarateNewShareLink from "../../components/GenarateNewShareLink.tsx";
import PopupConfirmDelete from "../../components/PopupConfirmDelete.tsx";
import DeleteShareId from "../../services/share/DeleteShareId.tsx";
import {useNavigate} from "react-router-dom";
import { Snackbar, Alert } from "@mui/material";

const SettingAdmin: React.FC = () => {
    const navigate = useNavigate();
    const [tokenLimit, setTokenLimit] = useState<number | null>(null);
    const [tokenUsage, setTokenUsage] = useState<number | null>(null);
    const [showUserList, setShowUserList] = useState<string>("token");
    const [users, setUsers] = useState<userInfoList[]>([]);
    const [shareList, setShareList] = useState<shareList[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<userInfoList | null>(null);
    const [sortColumn, setSortColumn] = useState<"userId" | "role" | "tokenLimit" | null>(null);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isPopupShareLink, setIsPopupShareLink] = useState<boolean>(false);
    const [shareId, setShareId] = useState<string>("");
    const [isPopupDeleteShare, setIsPopupDeleteShare] = useState(false);
    const [isPopupChangePassword, setIsPopupChangePassword] = useState<boolean>(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const userId = localStorage.getItem("userId");
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [selectAll, setSelectAll] = useState(false);
    const [isPopupTokenSelect, setIsPopupTokenSelect] = useState<boolean>(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const handleConfirm = async (newToken: number) => {
        if (selectedUser) {
            const result = await UpdateTokenLimit([selectedUser.userId], newToken);
            if(result.success){
                setAlertMessage("Update Token user Successfully");
                setTypeAlert("success");
                setAlertOpen(true);
            }else{
                setAlertMessage("Failed to update user Token");
                setTypeAlert("error");
                setAlertOpen(true);
            }
            FetchUsers();
            setIsOpen(false);
            console.log("Updated token:", newToken);
        }
    };
    const toggleSelect = (userId:string) => {
        setSelectedUsers((prev) =>
            prev.includes(userId)
                ? prev.filter((id) => id !== userId)
                : [...prev, userId]
        );
    };
    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(users.map((user) => user.userId));
        }
        setSelectAll(!selectAll);
    };

    const handleUpdateToken = async (token:number) => {
        setIsPopupTokenSelect(false);
        if(token<1){
            setAlertMessage("Please enter a token!");
            setTypeAlert("warning");
            setAlertOpen(true);
            return;
        }
        try{
            const result = await UpdateTokenLimit(selectedUsers,token);
            if(result.success){
                setAlertMessage("Successfully updated token!");
                setTypeAlert("success");
                setAlertOpen(true);
                FetchUsers();
            }else{
                setAlertMessage("Unable to update token!");
                setTypeAlert("warning");
                setAlertOpen(true);
            }
        }catch(e){
            setAlertMessage("Error to update token!");
            setTypeAlert("error")
            setAlertOpen(true);
            console.error(e);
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

    const handleSort = (column: "userId" | "role" | "tokenLimit") => {
        if (sortColumn === column) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortColumn(column);
            setSortOrder("asc");
        }

        const sortedUsers = [...users].sort((a, b) => {
            let compare = 0;
            if (column === "userId" || column === "role") {
                compare = a[column].localeCompare(b[column]);
            } else if (column === "tokenLimit") {
                compare = a[column] - b[column];
            }
            return sortOrder === "asc" ? compare : -compare;
        });

        setUsers(sortedUsers);
    };
    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        navigate("/login");

    };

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

    const FetchToken = async () => {
        const tokenData = await loadTokens();
        if (tokenData) {
            console.log("Token Data:", tokenData);
            setTokenLimit(tokenData.tokenLimit);
            setTokenUsage(tokenData.tokenUsage);
        } else {
            console.error("Failed to load tokens");
        }
    };


    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark") {
            setIsDarkMode(true);
            document.documentElement.classList.add("dark");
        }
        FetchToken();
        FetchUsers();
    }, []);

    const handlePopupSubmit = async (data: { userId: string;  newPassword: string }) => {
        try{
           const result = await ChangePasswordByAdmin(data.userId,data.newPassword);
           if(result==="200"){
               setAlertMessage("Change Password Successfully!");
               setTypeAlert("success");
               setAlertOpen(true);
           }else{
               setAlertMessage(result);
               setTypeAlert("error");
               setAlertOpen(true);
           }
        }catch(error){
            setIsPopupOpen(false);
            console.log(error);
        }
        setIsPopupOpen(false);
    };

    useEffect(() => {
        FetchToken();
        FetchShareList();
        localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    }, [isDarkMode]);
    const FetchUsers = async () => {
        const fetchedUsers = await UserList();
        if (fetchedUsers) {
            setUsers(fetchedUsers);
            setSortColumn("userId");
            setSortOrder("asc");
            const sortedUsers = [...fetchedUsers].sort((a, b) => a.userId.localeCompare(b.userId));
            setUsers(sortedUsers);
        }
    };
    const FetchShareList = async () =>{
        const shareList = await ShareList();
        if(shareList){
            setShareList(shareList);
            console.log("Share List Info",shareList);
        }
    }
    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        if (!isDarkMode) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    };
    const handleShowConfirmPopup = () => {
        setIsConfirmOpen(true); // เปิด Popup Confirm
    };

    const handleCloseConfirmPopup = () => {
        setIsConfirmOpen(false);
    };
    return (
        <div
            className="flex flex-col items-center dark:text-dark-text justify-center min-h-screen  bg-gray-50 p-4  dark:bg-dark-primary">
            <div className="flex flex-col bg-gray-200 dark:bg-dark-background h-[400px] p-2 sm:p-10 items-center justify-start gap-5
                    w-full sm:w-[500px] md:w-[650px] lg:w-[760px] xl:w-[890px]
                    h-auto sm:h-[490px] md:h-[430px] lg:h-[450px] xl:h-[500px]
                    rounded-lg">
                <div className="flex justify-between w-full max-w-2xl ">
                    <h1 className="text-2xl dark:text-dark-text font-semibold">Setting</h1>
                    <button
                        onClick={toggleDarkMode}
                        className="p-2 bg-gray-500 hover:bg-dark-secondary dark:bg-gray-700 dark:hover:bg-yellow-300 rounded-full transition-colors duration-300"
                    >
                        {isDarkMode ? "☀️" : "🌙"}
                    </button>
                    <button
                        onClick={handleShowConfirmPopup}
                        className="absolute top-4 right-4 flex items-center gap-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-300 shadow"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                             stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round"
                                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-9A2.25 2.25 0 002.25 5.25v13.5A2.25 2.25 0 004.5 21h9a2.25 2.25 0 002.25-2.25V15m6-3h-12m3-3l3 3-3 3"/>
                        </svg>
                        Logout
                    </button>
                </div>

                <div className="flex w-full  max-w-2xl mt-6 dark:text-dark-text border-b border-gray-300">
                    <button className={`px-4 py-2 text-sm font-medium text-black-600 border-b-2  ${
                        showUserList === "token" ? 'border-blue-600' : 'hover:text-blue-600 '
                    }`}
                            onClick={() => setShowUserList("token")}
                    >
                        Token
                    </button>
                    <button className={`px-4 py-2 text-sm font-medium text-black-600 border-b-2  ${
                        showUserList === "userList" ? 'border-blue-600' : 'hover:text-blue-600 '
                    }`}
                            onClick={() => setShowUserList("userList")}
                    >
                        User List
                    </button>
                    <button
                        className={`px-4 py-2 text-sm font-medium text-black-600 border-b-2 ${
                            showUserList === "share" ? "border-blue-600" : "hover:text-blue-600"
                        }`}
                        onClick={() => setShowUserList("share")}
                    >
                        Share List
                    </button>
                </div>

                {showUserList==="token" && (
                    <div className="w-full max-w-2xl">


                        <div className="mb-6 pt-3">
                            <div
                                className="bg-green-100 dark:bg-dark-prior p-4 rounded-lg flex items-center justify-between shadow">
                                <div className="flex items-center gap-2">
                                    <img src={TokenIcon} alt="Token Icon" className="sm:w-8 sm:h-8 w-5 h-5"/>
                                    <div className="sm:text-xl font-bold text-green-600 dark:text-dark-background">
                                        {tokenUsage !== null ? tokenUsage.toLocaleString() : "Loading..."}/{tokenLimit !== null ? tokenLimit.toLocaleString() : "Loading..."}
                                    </div>
                                </div>

                            </div>
                            <div
                                className="bg-orange-200 dark:bg-dark-primary p-4 mt-4 mb-4 rounded-lg flex items-center justify-between shadow">
                                <div className="flex items-center gap-2">
                                    <img src={UserImage} alt="Token Icon" className="sm:w-8 sm:h-8 w-5 h-5"/>
                                    <div className="sm:text-xl font-bold text-green-600 dark:text-dark-text">
                                        USER :  {userId !== null ? userId : "Loading..."}
                                    </div>
                                </div>

                            </div>
                            <button
                                className="text-sm text-blue-500 dark:text-blue-300 mt-2 underline hover:text-blue-950 dark:hover:text-blue-600 pt-4"
                                onClick={() => setIsPopupChangePassword(true)}
                            >
                                Change Password
                            </button>
                        </div>
                    </div>)}

                {showUserList === "userList" && (
                    <div className="w-full h-2xl max-w-2xl  max-h-2xl">

                        <div
                            className=" overflow-x-auto bg-white shadow rounded-lg max-h-[20%] sm:max-h-[50%]  md:max-h-[40%]  lg:max-h-[50%]  xl:max-h-[70%]  2xl:max-h-[70%] overflow-y-auto">
                            <table className="min-w-full table-auto dark:bg-dark-primary">
                                <thead
                                    className="bg-gray-100 dark:bg-dark-prior dark:text-dark-background sticky top-0 z-10">
                                <tr>
                                    <th className="px-4 py-2 hover:text-blue-500 dark:hover:bg-dark-secondary">
                                        <input
                                            type="checkbox"
                                            checked={selectAll}
                                            onChange={handleSelectAll}
                                        />
                                    </th>

                                    <th
                                        className="px-4 py-2 text-left cursor-pointer dark:hover:text-white hover:text-blue-500"
                                        onClick={() => handleSort("userId")}
                                    >
                                        Username
                                        {sortColumn === "userId" && (
                                            <span>{sortOrder === "asc" ? " 🔼" : " 🔽"}</span>
                                        )}
                                    </th>
                                    <th
                                        className="px-4 py-2 text-left cursor-pointer  dark:hover:text-white hover:text-blue-500"
                                        onClick={() => handleSort("role")}
                                    >
                                        Role
                                        {sortColumn === "role" && (
                                            <span>{sortOrder === "asc" ? " 🔼" : " 🔽"}</span>
                                        )}
                                    </th>
                                    <th
                                        className="px-4 py-2 text-left cursor-pointer  dark:hover:text-white hover:text-blue-500"
                                        onClick={() => handleSort("tokenLimit")}
                                    >
                                        Token
                                        {sortColumn === "tokenLimit" && (
                                            <span>{sortOrder === "asc" ? " 🔼" : " 🔽"}</span>
                                        )}
                                    </th>
                                    <th className="px-4 py-2 text-center">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {users.map((user, index) => (
                                    <tr key={index} className="border-b">
                                        <td className="px-4 py-2 text-center">
                                            <input
                                                type="checkbox"
                                                checked={selectedUsers.includes(user.userId)}
                                                onChange={() => toggleSelect(user.userId)}
                                            />
                                        </td>
                                        <td className="px-4 py-2 ">{user.userId}</td>
                                        <td className="px-4 py-2">{user.role}</td>
                                        <td className="px-4 py-2">{user.tokenLimit.toLocaleString()}</td>
                                        <td className="px-4 py-2 flex justify-center items-center gap-4">
                                            <button
                                                className="text-gray-600 hover:text-orange-500 dark:text-dark-text dark:hover:text-green-500"
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsOpen(true);
                                                }}
                                            >
                                                <FaPencilAlt size={15}/>
                                            </button>

                                            <button
                                                className="text-gray-600 hover:text-yellow-500 dark:text-dark-text dark:hover:text-yellow-300"
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsPopupOpen(true);
                                                }}
                                            >
                                                <FaKey size={15}/>
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end mb-2">
                            <button
                                className="my-3 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 dark:bg-dark-prior dark:text-dark-background dark:hover:text-dark-text dark:hover:bg-dark-secondary"
                                onClick={() => {
                                    if (!selectedUsers || selectedUsers.length === 0) {
                                        setAlertMessage("Please Select user!");
                                        setTypeAlert("warning");
                                        setAlertOpen(true);
                                        return;
                                    }else {
                                        setIsPopupTokenSelect(true);
                                    }
                                }}

                            >
                                Update Token
                            </button>

                        </div>
                    </div>
                    
                )}
                {showUserList === "share" && (
                    <div className="w-full h-2xl max-w-2xl mt-6 max-h-2xl ">
                        <div className="overflow-x-auto bg-white shadow rounded-lg max-h-64 overflow-y-auto">
                            {shareList.length > 0 ? (
                                <table className="min-w-full table-auto dark:bg-dark-primary">
                                    <thead
                                        className="bg-gray-100 dark:bg-dark-prior dark:text-dark-background sticky top-0 z-10">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Session Name</th>
                                        <th className="px-4 py-2 text-left">CreateDate</th>
                                        <th className="px-4 py-2 text-left">Session</th>
                                        <th className="px-4 py-2 text-center">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {shareList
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
                                                            className="text-gray-600 hover:text-orange-500 dark:hover:text-orange-500 dark:text-dark-text mr-4"
                                                            onClick={() => {
                                                                setShareId(share.shareId);
                                                                setIsPopupShareLink(true);
                                                            }}
                                                        >
                                                            <FaShareAlt size={20}/>
                                                        </button>
                                                        <button
                                                            className="text-gray-600 hover:text-red-800 dark:hover:text-red-800 dark:text-dark-text"
                                                            onClick={() => {
                                                                setShareId(share.shareId);
                                                                setIsPopupDeleteShare(true);
                                                            }}
                                                        >
                                                            <FaTrash size={20}/>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-center py-4 text-gray-500 bg-gray-200 dark:text-dark-text dark:bg-dark-background ">
                                    No result Share List.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {isPopupTokenSelect && selectedUsers&&(
                <PopupUpdateToken
                    initialToken={1}
                    initialUsage={0}
                    onCancel={()=>setIsPopupTokenSelect(false)}
                    onConfirm={handleUpdateToken}
                    />
            )}
            {isOpen && selectedUser && (
                <PopupUpdateToken
                    initialToken={selectedUser.tokenLimit}
                    initialUsage={selectedUser.tokenUsage}
                    onCancel={() => setIsOpen(false)}
                    onConfirm={handleConfirm}
                />
            )}
            {isPopupOpen && selectedUser && (
                <PasswordPopup
                    userId={selectedUser.userId}
                    onSubmit={handlePopupSubmit}
                    onClose={() => setIsPopupOpen(false)}
                />
            )}
            {
                isPopupChangePassword && userId &&
                <PopupNewPassword
                    userId={userId}
                    onSubmit={handleChangePasswordSubmit}
                    onClose={() => setIsPopupChangePassword(false)}
                />
            }
            {isPopupShareLink && shareId?.trim() !== "" && (
                <GenarateNewShareLink
                    shareId={shareId}
                    onClose={() => setIsPopupShareLink(false)}
                />
            )
            }
            {shareId?.trim() !== "" && (
                <PopupConfirmDelete
                    isOpen={isPopupDeleteShare}
                    onClose={() => setIsPopupDeleteShare(false)}
                    onConfirm={() => handleDeleteShare(shareId)}
                />
            )}
            <Snackbar
                open={alertOpen}
                autoHideDuration={2000}
                onClose={() => setAlertOpen(false)}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert onClose={() => setAlertOpen(false)} severity={typeAlert}>
                    {alertMessage}
                </Alert>
            </Snackbar>
            {isConfirmOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-black dark:bg-opacity-90">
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
        </div>

    );
};

export default SettingAdmin;
