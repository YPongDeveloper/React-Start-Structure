import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {Alert, Snackbar} from "@mui/material";

interface PasswordPopupProps {
    userId: string;
    onSubmit: (data: { userId: string;  newPassword: string }) => void;
    onClose: () => void;
}

const PasswordPopup: React.FC<PasswordPopupProps> = ({ userId, onSubmit, onClose }) => {

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = () => {
        if(newPassword!==confirmPassword){
            setAlertMessage("New Passwords and Confirm Password don't match.");
            setTypeAlert("warning");
            setAlertOpen(true);
            return;
        }


        onSubmit({ userId, newPassword });
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 dark:bg-black dark:bg-opacity-90">
            <div className="bg-white rounded-lg shadow-lg w-96 p-6 dark:bg-dark-background ">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 dark:text-dark-text">Change Password</h2>

                <label htmlFor="newPassword"
                       className="block text-sm font-medium  dark:text-dark-text text-gray-700">
                    New Password
                </label>
                <div className="mb-4 relative flex items-center">

                    <input
                        id="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-dark-primary dark:text-dark-text shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-3 text-gray-500 dark:text-dark-text"
                    >
                        {showNewPassword ? <FaEyeSlash size={20}/> : <FaEye size={20}/>}
                    </button>
                </div>
                <label htmlFor="newPassword"
                       className="block text-sm font-medium  dark:text-dark-text text-gray-700">
                    Confirm Password
                </label>
                <div className="mb-4 relative flex items-center">

                    <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-dark-primary dark:text-dark-text shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-500 dark:text-dark-text"
                    >
                        {showConfirmPassword ? <FaEyeSlash size={20}/> : <FaEye size={20}/>}
                    </button>
                </div>
                <div className="flex justify-end space-x-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!newPassword || !confirmPassword}
                        className={`px-4 py-2 rounded-md text-white focus:outline-none 
        ${!newPassword || !confirmPassword ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"}
    `}
                    >
                        Save
                    </button>


                </div>
            </div>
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

export default PasswordPopup;
