import React, { useState } from "react";
import {Alert, Snackbar} from "@mui/material";

interface PopupRenameProps {
    initialName: string;
    onCancel: () => void;
    onConfirm: (newName: string) => void;
}

const PopupRename: React.FC<PopupRenameProps> = ({ initialName, onCancel, onConfirm }) => {
    const [newName, setNewName] = useState(initialName);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const handleConfirm = () => {
        if (newName.trim() === "") {
            setAlertMessage("Name cannot be empty.");
            setTypeAlert("warning");
            setAlertOpen(true);
            return;
        }
        onConfirm(newName);
    };

    return (
        <div className=" fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dark:bg-black dark:bg-opacity-90">
            <div className="bg-white p-6 rounded-lg shadow-lg w-80 dark:bg-dark-primary">
                <h2 className="text-lg font-bold mb-4">Rename</h2>
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full border border-gray-300 rounded p-2 mb-4 focus:outline-none focus:ring focus:ring-blue-300 dark:text-dark-primary"
                    placeholder="Enter new name"
                />
                <div className="flex justify-center gap-8 space-x-2">
                    <button
                        onClick={handleConfirm}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                        Confirm
                    </button>
                    <button
                        onClick={onCancel}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                        Cancel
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

export default PopupRename;
