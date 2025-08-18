import React, {useEffect, useState} from "react";
import {  FaCopy, FaTimes,FaCheck  } from "react-icons/fa";

interface SharePopupProps {
    shareId: string;
    onClose: () => void;
}

const GenarateNewShareLink: React.FC<SharePopupProps> = ({ shareId, onClose }) => {
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const baseUrl = `${window.location.origin}/share`;

    useEffect(() => {
        setGeneratedLink(`${baseUrl}/${shareId}`);
    }, []);


    const copyToClipboard = () => {
        if (generatedLink) {
            navigator.clipboard.writeText(generatedLink);
            setCopied(true);

            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 dark:bg-black dark:bg-opacity-90 ">
            <div className="bg-white p-6 rounded-lg shadow-lg w-96 dark:bg-dark-background">
                <div className="flex justify-between items-center mb-4 ">
                    <h2 className="text-lg font-semibold text-dark-background dark:text-dark-text">Create Share Link</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                        <FaTimes size={20} />
                    </button>
                </div>
                {generatedLink &&
                    <div className="flex items-center gap-2 border p-2 rounded-md bg-gray-100 dark:bg-gray-300">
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
                }


            </div>
        </div>
    );
};

export default GenarateNewShareLink;
