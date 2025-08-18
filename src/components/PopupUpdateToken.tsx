import React, { useState } from "react";
import {Alert, Snackbar} from "@mui/material";

interface PopupTokenProps {
    initialToken: number;
    initialUsage:number;
    onCancel: () => void;
    onConfirm: (newToken: number) => void;
}

const PopupUpdateToken: React.FC<PopupTokenProps> = ({ initialToken, onCancel, onConfirm,initialUsage }) => {
    const [newToken, setNewToken] = useState(initialToken);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    const handleConfirm = () => {
        if (newToken === null || newToken === undefined || isNaN(newToken)) {
            setAlertMessage("Token cannot be empty or invalid.");
            setTypeAlert("warning");
            setAlertOpen(true);
            return;
        }
        if (newToken < initialUsage) {
            setAlertMessage(`New token value cannot be less than Token usage. (${initialUsage})`);
            setTypeAlert("error");
            setAlertOpen(true);
            return;
        }

        onConfirm(newToken);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 dark:bg-opacity-90 dark:bg-black">
            <div className="bg-white p-6 rounded-lg shadow-xl w-80 relative dark:bg-dark-background dark:text-dark-text">
                <h2 className="text-lg font-bold mb-4">Update Token</h2>
                <input
                    type="number"
                    value={newToken}
                    onChange={(e) => {
                        const value = e.target.value.trim();
                        if (value === "" || parseInt(value) === 0) {
                            setNewToken(0);
                        } else {
                            let numericValue = Number(value);
                            if (numericValue > 100000000) {
                                numericValue = 100000000 - 1;
                            }
                            if (numericValue <= 100000000) {
                                setNewToken(numericValue);
                            }
                        }
                    }}
                    className="w-full border border-gray-300 rounded p-2 mb-4 focus:outline-none focus:ring focus:ring-blue-300 dark:bg-dark-primary"
                    placeholder="Enter new token"
                    max={100000000}
                />


                <div className="flex justify-end space-x-2">
                    <button
                        onClick={onCancel}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                        Confirm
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

export default PopupUpdateToken;
