import { ChatMessage } from "../model/MessageChatHistoryResponse.tsx";
import ChatGPT from "../assets/images/ChatGPT.png";
import Gemini from "../assets/images/gemini.png";
import CodeBlock from "./CodeBlock.tsx";
import PdfIcon from "../assets/images/pdf.png";
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import { useEffect, useState } from "react";
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ResendMessage from "../services/chat/ResendMessage.tsx";
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useParams } from "react-router-dom";
import ImageModal from "./ImageModal.tsx";

interface MessageProps {
    message: ChatMessage;
    providerName: string;
    onChange: () => void;
}

const Message: React.FC<MessageProps> = ({ message, providerName, onChange }) => {
    const isChatBot = message.role === "bot";
    const [isHovered, setIsHovered] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedMessage, setEditedMessage] = useState(message.message);
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const { id } = useParams<{ id?: string; }>();

    const handleCopy = async () => {
        if (message.messageType === "image") {
            try {
                const response = await fetch(`data:image/png;base64,${message.message}`);
                const blob = await response.blob();

                const clipboardItem = new ClipboardItem({ [blob.type]: blob });
                await navigator.clipboard.write([clipboardItem]);

                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            } catch (error) {
                console.error("Error copying image:", error);
            }
        } else {
            navigator.clipboard.writeText(message.message);
        }
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }
    const providerImage =
        providerName === "ChatGPT" ? ChatGPT : providerName === "Gemini" ? Gemini : null;
    const openImageModal = (src: string) => {
        setImageSrc(src);
        setIsImageModalOpen(true); // Open the modal
    };

    const closeImageModal = () => {
        setIsImageModalOpen(false); // Close the modal
        setImageSrc(null); // Reset the image source
    };

    const renderMessageWithBackticks = (text: string) => {
        const parts = text.split("```");

        return parts.map((part, index) => {
            if (index % 2 === 1) {
                const [language, ...codeParts] = part.split("\n");
                const code = codeParts.join("\n");
                const lang = language || undefined;

                return (
                    <div key={index} className="py-2">
                        <CodeBlock code={code} language={lang} />
                    </div>
                );
            }

            const tableRegex = /\|(.+?)\|\n(\|[-:|\s]+\|\n)(\|.+?\|(\n|$))+/g;
            const matches = [...part.matchAll(tableRegex)];

            if (matches.length > 0) {
                let lastIndex = 0;
                const elements: JSX.Element[] = [];

                matches.forEach((match, matchIndex) => {
                    const tableStart = match.index ?? 0;

                    if (tableStart > lastIndex) {
                        elements.push(<span key={`text-${matchIndex}`}>{part.substring(lastIndex, tableStart)}</span>);
                    }

                    elements.push(<div key={`table-${matchIndex}`}>{renderMarkdownTable(match[0])}</div>);

                    lastIndex = tableStart + match[0].length;
                });

                if (lastIndex < part.length) {
                    elements.push(<span key={`text-last`}>{part.substring(lastIndex)}</span>);
                }

                return elements;
            }

            const boldParts = part.split("**");
            return boldParts.map((boldPart, boldIndex) => {
                if (boldIndex % 2 === 1) {
                    return <strong key={`bold-${index}-${boldIndex}`} className="dark:text-dark-text">{boldPart}</strong>;
                }

                const inlineCodeParts = boldPart.split("`");
                return inlineCodeParts.map((bt, btIndex) => {
                    // ตรวจสอบว่ามี "*" หรือไม่
                    const hasAsterisk = bt.includes("*");

                    if (btIndex % 2 === 1) {
                        return (
                            <span
                                className="px-2 bg-gray-200 dark:bg-gray-600 dark:text-dark-text"
                                key={`inline-code-${index}-${boldIndex}-${btIndex}`}
                            >
                {hasAsterisk ? bt.replace(/\*/g, "•") : bt} {/* แทนที่ * ด้วย • */}
            </span>
                        );
                    }

                    return hasAsterisk ? bt.replace(/\*/g, "•") : bt; // สำหรับข้อความปกติ
                });

            });
        });
    };

    const renderMarkdownTable = (text: string) => {

        const rows = text.trim().split("\n").filter(row => row.startsWith("|"));

        if (rows.length < 2) return text; // ถ้าไม่มีหัวตารางหรือแถวข้อมูล ให้ออกเลย

        const headers = rows[0].split("|").map(cell => cell.trim()).filter(cell => cell);
        const dataRows = rows.slice(2).map(row => row.split("|").map(cell => cell.trim()).filter(cell => cell));
        const downloadCSV = () => {
            const csvContent = [
                headers.join(","), // Header row
                ...dataRows.map(row => row.join(",")) // Data rows
            ].join("\n");

            const BOM = "\uFEFF"; // UTF-8 BOM
            const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });

            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.setAttribute("download", "table_data.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };

        return (
            <div className="relative">

                <div className="max-w-full overflow-x-auto border border-gray-300 rounded-md">
                    <table className="border-collapse border border-gray-400 my-2 w-full">
                        <thead>
                        <tr>
                            {headers.map((header, i) => (
                                <th
                                    key={`header-${i}`}
                                    className="border border-gray-400 px-2 py-1 bg-gray-200 dark:bg-gray-700 text-left whitespace-nowrap"
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {dataRows.map((row, rowIndex) => (
                            <tr key={`row-${rowIndex}`}>
                                {row.map((cell, cellIndex) => (
                                    <td
                                        key={`cell-${rowIndex}-${cellIndex}`}
                                        className="border border-gray-400 px-2 py-1 text-left whitespace-nowrap"
                                    >
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* ปุ่ม Download CSV แยกออกจากตาราง */}
                <div className="flex justify-start mt-2">
                    <button
                        onClick={downloadCSV}
                        className="bg-dark-prior text-white dark:text-dark-background  flex items-center justify-center hover:bg-dark-secondary shadow-md p-3 rounded-3xl"
                    >
                            Downloard .CSV
                    </button>
                </div>
            </div>
        );
    };


    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditedMessage(message.message); // Reset to the original message
    };
    useEffect(() => {
        setIsEditing(false);
    }, [id]);
    const handleSubmit = async () => {
        const requestIdAsInt = parseInt(message.requestId, 10);
        const resend = await ResendMessage(id, undefined, [editedMessage],["text"], requestIdAsInt);
        if (resend != "500") {
            console.log("Successfully resending message");
        }
        onChange(); // Send the edited message back to the parent
        setIsEditing(false);
    };
    return (
        <div
            className={`flex w-full py-2 max-w-1xl md:max-w-2xl xl:max-w-4xl 2xl:max-w-6xl rounded-lg gap-3 ${isChatBot ? "justify-start" : "justify-end pr-2 flex items-start "
            } my-2 relative`}
            onMouseEnter={() =>  setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {!isChatBot && isHovered && !isEditing &&(
                <div className="flex flex-col ">
                    {message.messageType === "text"&& <button
                        onClick={handleCopy}
                        className="p-1  rounded-3xl hover:bg-gray-200 dark:hover:bg-dark-prior dark:text-dark-text dark:hover:text-dark-background "
                    >
                        {isCopied ? <CheckCircleOutlineIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
                    </button>}
                    {message.messageType === "text" && (
                        <button
                            onClick={handleEdit}
                            className="p-1 rounded-3xl hover:bg-gray-200 dark:hover:bg-dark-prior dark:text-dark-text dark:hover:text-dark-background"
                        >
                            <DriveFileRenameOutlineIcon fontSize="small" />
                        </button>
                    )}

                </div>
            ) }
            <div
                className={`flex items-start p-4 rounded-3xl gap-3 ${isChatBot
                    ? "text-black self-start max-w-[100%]"
                    : `bg-[#F3F3F3] dark:bg-dark-primary text-black self-end ${isEditing ? 'w-full' : 'max-w-[var(--user-chat-width,65%)]'}`
                    }`}
            >
                {providerImage && isChatBot && (
                    <img
                        src={providerImage}
                        alt={providerName}
                        className="h-8 w-8 mb-2"
                    />
                )}
                {isEditing  ? (
                    <div className="flex flex-col gap-2 w-full items-end">
                        <textarea
                            value={editedMessage}
                            onChange={(e) => setEditedMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit();
                                }
                            }}
                            rows={4}
                            className="w-full p-2 dark:bg-dark-primary bg-gray-100 dark:text-dark-text resize-none border border-transparent dark:focus:border-dark-primary focus:outline-none"
                        />
                        <div className="flex gap-2">
                            <button
                                onClick={handleCancel}
                                className="px-4 py-2 bg-white dark:bg-black dark:text-white dark:border-none dark:hover:bg-gray-800 rounded-3xl border border-gray-300 hover:bg-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-4 py-2 bg-black dark:bg-white dark:text-dark-background dark:hover:bg-gray-200 dark:border-none text-white rounded-3xl border border-gray-300 hover:bg-gray-800"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                ) : (
                    <p
                        className={`text-left dark:text-dark-text text-xs sm:text-sm md:text-base ${isChatBot ? "max-w-[75%] md:max-w-[90%] sm:max-w-[85%] lg:max-w-[90%] xl:max-w-[95%] 2xl:max-w-[100%]" : ""
                            } lg:text-lg xl:text-2xl whitespace-pre-wrap break-words overflow-hidden ${isChatBot && message.message.includes("Fail to send message, please try again.") ? "text-red-500 dark:text-red-500" : ""
                            }`}
                    >
                        {isChatBot ? (
                            message.messageType === "image" ? (
                                <img
                                    src={`data:image/png;base64,${message.message}`}
                                    className="max-w-[120px] max-h-[120px] rounded-lg shadow-md"
                                    alt="Image"
                                    onClick={() => openImageModal(`data:image/png;base64,${message.message}`)}
                                />
                            ) : message.messageType === "pdf" || message.messageType === "pdfNew" ? (
                                <a
                                    href={message.messageType === "pdf" ? message.message : message.message.split('--')[0]}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex flex-col items-center text-center"
                                >
                                    <img
                                        src={PdfIcon}
                                        className="max-w-[120px] max-h-[120px] rounded-lg shadow-md"
                                        alt="PDF File"
                                    />
                                    <span className="mt-2 text-sm text-gray-600 dark:text-dark-text">
                                          {message.message.split('--')[1]}
                                     </span>
                                </a>
                            ) : (
                                renderMessageWithBackticks(message.message)
                            )
                        ) : (
                            <>
                                {message.messageType === "image" ? (
                                    <img
                                        src={`data:image/png;base64,${message.message}`}
                                        className="max-w-[120px] max-h-[120px] rounded-lg shadow-md"
                                        alt="Image"
                                        onClick={() => openImageModal(`data:image/png;base64,${message.message}`)}
                                    />
                                ) : message.messageType === "pdf" || message.messageType === "pdfNew" ? (
                                    <a
                                        href={message.messageType === "pdf" ? message.message : message.message.split('--')[0]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex flex-col items-center text-center"
                                    >
                                        <img
                                            src={PdfIcon}
                                            className="max-w-[90px] max-h-[80px] rounded-lg shadow-md"
                                            alt="PDF File"
                                        />
                                        <span className="mt-2 text-sm text-gray-600 dark:text-dark-text">
                                           {message.message.split('--')[1]}
                                        </span>
                                    </a>
                                ) : (
                                    message.message
                                )}
                            </>
                        )}

                        {(isChatBot &&isHovered)? (<div className="flex">
                            <button
                                onClick={handleCopy}
                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-prior dark:text-dark-text dark:hover:text-dark-background"
                            >
                                {isCopied ? <CheckCircleOutlineIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
                            </button>
                        </div>):(isChatBot&&<div className="flex pb-12"></div>)}

                    </p>

                )}

            </div>
            {isImageModalOpen && (
                <ImageModal imageSrc={imageSrc} onClose={closeImageModal} /> // Use ImageModal here
            )}
        </div>

    );
};

export default Message;
