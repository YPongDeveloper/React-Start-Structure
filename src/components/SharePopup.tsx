import React, { useState } from "react";
import { FaLink, FaCopy, FaTimes, FaCheck } from "react-icons/fa";
import CreateShareChat from "../services/share/CreateShareChat.tsx";

interface SharePopupProps {
    chatId: string;
    onClose: () => void;
}

const SharePopup: React.FC<SharePopupProps> = ({ chatId, onClose }) => {
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const baseUrl = `${window.location.origin}/share`;

    const generateLink = async () => {
        const shareId = await CreateShareChat(chatId);
        setGeneratedLink(`${baseUrl}/${shareId}`);
    };

    const copyToClipboard = () => {
        if (generatedLink) {
            navigator.clipboard.writeText(generatedLink);
            setCopied(true);

            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 dark:bg-opacity-90">
            <div className="bg-white p-6 rounded-lg shadow-lg w-96 dark:bg-dark-background">
                <div className="flex justify-between items-center mb-4 ">
                    <h2 className="text-lg font-semibold dark:text-dark-text">Create Share Link</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                        <FaTimes size={20} />
                    </button>
                </div>

                {generatedLink ? (
                    <div className="flex items-center gap-2 border p-2 rounded-md bg-gray-100">
                        <input
                            type="text"
                            value={generatedLink}
                            readOnly
                            className="flex-grow bg-transparent outline-none text-dark-background"
                        />
                        <button onClick={copyToClipboard}
                                className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
                            {copied ? <FaCheck size={18}/> : <FaCopy size={18}/>}
                            {copied ? "Copied" : ""}
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 border p-2 rounded-md bg-gray-100">
                        <input
                            type="text"
                            value=""
                            placeholder="สร้างลิงก์แชร์"
                            readOnly
                            className="flex-grow bg-transparent outline-none"
                        />
                        <button onClick={generateLink} className="text-green-600 hover:text-green-800">
                            <FaLink size={18} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SharePopup;
