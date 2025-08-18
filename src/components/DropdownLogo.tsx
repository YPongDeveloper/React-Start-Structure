import React, { useState, useEffect, useRef } from "react";

import SharePopup from "./SharePopup.tsx";
import PopupRename from "./PopupRename.tsx";
import RenameSessionChat from "../services/chat/RenameSessionChat.tsx";
import DeleteSessionChat from "../services/chat/DeleteSessionChat.tsx";
import {useNavigate, useParams} from "react-router-dom";
import FetchChatSections from "../services/chat/FetchChatSections.tsx";

interface DropdownProps {
    isOpen: boolean;
    chatName:string;
    anchorRef: React.RefObject<HTMLButtonElement>;
    onClose: () => void;
    chatId: string;
    reSection:() => void;
    alertFunction: (messageAlert: string, type: 'error' | 'warning' | 'info' | 'success') => void;
}

const Dropdown: React.FC<DropdownProps> = ({ isOpen, anchorRef, onClose,chatId,chatName,reSection,alertFunction }) => {
    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const navigate = useNavigate();
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const {  id } = useParams<{ id?: string; PageName?: string }>();
    const [sharePopup, setSharePopup] = useState(false);
    const [renamePopup , setRenamePopup] = useState(false);
    const [isLastChat,setIsLastChat] = useState<boolean>(false);
    const [showConfirm , setShowConfirm] = useState(false);
    useEffect(() => {
        fetchLastSection();
    }, []);
    const fetchLastSection = async () => {
        const section = await FetchChatSections();
        if (!(section && section.length > 1)) {
            console.log("last chat");
            setIsLastChat(true);
        }
    }
    useEffect(() => {
        if (isOpen && anchorRef.current) {
            const rect = anchorRef.current.getBoundingClientRect();
            const dropdownWidth = dropdownRef.current?.offsetWidth || 150;
            const dropdownHeight = dropdownRef.current?.offsetHeight || 100;

            let left = rect.right + 5;
            let top = rect.top;

            if (left + dropdownWidth > window.innerWidth) {
                left = rect.left - dropdownWidth - 5;
            }

            if (top + dropdownHeight > window.innerHeight) {
                top = window.innerHeight - dropdownHeight - 5;
            }

            setPosition({ top, left });
        }
    }, [isOpen, anchorRef]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                anchorRef.current &&
                !anchorRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, onClose, anchorRef]);


    const handleRename = async (newName: string) => {
        setRenamePopup(false);
        const result = await RenameSessionChat(chatId,newName);
        if(!result) {
            alertFunction("Failed to rename chat session","error");
        }
        reSection();
        onClose();
    };
    const handleConfirmDelete = async () => {
        setShowConfirm(false);
        const result=await DeleteSessionChat(chatId);
        if(!result) {
            alertFunction("Failed to delete chat session","error");
        }
        fetchLastSection();
        reSection();

        if(id===chatId){
            navigate("/home/" + 0);
        }
        if(isLastChat){
            window.location.reload();
        }
        onClose();
    }
    const handleCancelDelete = ()=>{
        setShowConfirm(false);
        onClose();
    }
    if (!isOpen) return null;

    return (
        <div
            ref={dropdownRef}
            className="fixed w-40 bg-white dark:bg-dark-primary dark:text-dark-text border border-gray-300 rounded-md shadow-lg z-[9999] transition-all"
            style={{
                top: `${position.top}px`,
                left: `${position.left}px`,
            }}
        >
            <button
                onClick={()=>setSharePopup((true))}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-500">Share</button>
            <button
                onClick={()=>setRenamePopup(true)}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-500">Rename</button>
            <button
                onClick={()=>setShowConfirm(true)}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 dark:text-red-400 dark:hover:bg-gray-500">Delete</button>
            {sharePopup && <SharePopup chatId={chatId} onClose={() => { setSharePopup(false); onClose(); }} />}
            {renamePopup && (
                <PopupRename
                    initialName={chatName}
                    onCancel={() => {
                        setRenamePopup(false);
                        onClose();
                    }}
                    onConfirm={handleRename}
                />
            )}

            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-50 dark:bg-black dark:bg-opacity-90">
                    <div className="bg-white rounded-lg p-6 shadow-lg w-96 dark:bg-dark-primary">
                        <h3 className="text-lg font-bold mb-4">Confirm Delete</h3>
                        <p className="mb-4">Are you sure you want to delete this session?</p>
                        <div className="flex justify-center gap-16">
                            <button
                                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                                onClick={handleConfirmDelete}
                            >
                                Confirm
                            </button>
                            <button
                                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                                onClick={handleCancelDelete}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dropdown;
