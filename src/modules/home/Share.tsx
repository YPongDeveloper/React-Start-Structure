import React, {useState, useRef, useEffect, useCallback} from "react";
import { MdAttachFile } from "react-icons/md";
import { FaArrowDown } from "react-icons/fa";
import ImageIcon from "@mui/icons-material/Image";
import RefreshIcon from '@mui/icons-material/Refresh';
import { ChatMessage } from "../../model/MessageChatHistoryResponse.tsx";
import PdfIcon from "../../assets/images/pdf.png";
import inputFileIcon from '../../assets/images/inputFile.png';
import {useNavigate} from "react-router-dom";
import SharePopup from "../../components/SharePopup.tsx";
import {Alert, Snackbar} from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ShareHistory from "../../services/share/ShareHistory.tsx";
import SendMessageShare from "../../services/share/SendMessageShare.tsx";
import {ChatResponse} from "../../model/ChatResponse.tsx";
import {sendPdfRequest} from "../../services/chat/SendPdf.tsx";
import MessageShare from "../../components/MessageShare.tsx";
interface HomeProps {
    id?: string | undefined;
}

const Share: React.FC<HomeProps> = ({ id }) => {
    const navigate = useNavigate();
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [currentMessage, setCurrentMessage] = useState<string | null>(null);
    const [selectedFileBase64, setSelectedFileBase64] = useState<string | null>(null);
    const [isBotTyping, setIsBotTyping] = useState<boolean>(false);
    const [chatResponse, setChatResponse] = useState<ChatResponse | null>(null);
    const chatResponseRef = useRef<ChatResponse | null>(null);
    const [ProviderGroup, setProviderGroup] = useState<string>("ChatGPT");
    const [modelInfo,setModelInfo] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const fileInputPdfRef = useRef<HTMLInputElement | null>(null);
    const [pdfFile, setPdfFile] = useState<string | null>(null);
    const [sendPdfFile,setSendPdfFile] = useState<File | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [showScrollButton, setShowScrollButton] = useState<boolean>(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null)
    const [isPopupShareChat, setPopupShareChat] = useState(false);
    const [instruction, setInstruction] = useState<string>("");
    const [isImageUploadable, setIsImageUploadable] = useState(false);
    const [isPdfUploadable, setIsPdfUploadable] = useState(false);
    const [isButtonDisabled, setIsButtonDisabled] = useState<boolean>(false);
    const [isError, setIsError] = useState<boolean>(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [popupFile,setPopupFile] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [sectionId, setSectionId] = useState<string | null>(null);
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    const [previousSectionId, setPreviousSectionId] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        if (id != null || id != undefined) {
            setIsBotTyping(false);
            chatHistory();
            setCurrentMessage("");
            setSelectedFileBase64(null);
            setPdfFile(null);
            setIsError(false);
        }
    }, [id]);
    useEffect(() => {
        if (sectionId !== null && sectionId !== previousSectionId) {
            navigate("/chat/" + sectionId);
            setPreviousSectionId(sectionId);
        }

    }, [ sectionId, previousSectionId]);
    useEffect(() => {
        if (chatMessages.length === 1 && chatMessages[0].role === "user") {
            setIsBotTyping(true);
            return;
        }

        if (chatMessages.length > 0) {
            const lastMessage = chatMessages[chatMessages.length - 1];

            if (lastMessage.role === "user" ) {
                setIsBotTyping(true);
                setIsButtonDisabled(true);
            }else if(lastMessage.message.trim()===""){
                setIsButtonDisabled(true);
            }else if (lastMessage.role === "bot" ) {
                setIsButtonDisabled(false);
            }
        }
    }, [chatMessages]);
    useEffect(() => {
        console.log("Updated ChatResponse:", chatResponse);
        setChatResponse(chatResponse);
        chatResponseRef.current = chatResponse;
    }, [chatResponse]);

    useEffect(() => {
        function handleClickOutside(event:MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        }

        if (dropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownOpen]);
    useEffect(() => {
        const handlePaste = (event: ClipboardEvent) => {
            const items = event.clipboardData?.items;
            if (items) {
                for (const item of items) {
                    if (item.type.startsWith("image/")) {
                        const file = item.getAsFile();
                        if (file && fileInputRef.current) {
                            const dataTransfer = new DataTransfer();
                            dataTransfer.items.add(file);
                            fileInputRef.current.files = dataTransfer.files;

                            const changeEvent = new Event("change", { bubbles: true });
                            fileInputRef.current.dispatchEvent(changeEvent);
                        }
                    }
                }
            }
        };

        document.addEventListener("paste", handlePaste);

        return () => {
            document.removeEventListener("paste", handlePaste);
        };
    }, []);


    useEffect(() => {
        if (isBotTyping) {
            setIsButtonDisabled(true);
            const timer = setTimeout(() => {
                setIsError(true);
                setIsBotTyping(false);
            }, 14000);

            return () => clearTimeout(timer);
        }
    }, [isBotTyping]);

    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    };


    const handleScroll = () => {
        if (chatContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
            setShowScrollButton(scrollHeight - scrollTop > clientHeight + 100);
        }
    };

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.addEventListener("scroll", handleScroll);
        }
        return () => {
            if (chatContainerRef.current) {
                chatContainerRef.current.removeEventListener("scroll", handleScroll);
            }
        };
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    const chatHistory = async () => {
        const chatMessages = await ShareHistory(id);
        if (!chatMessages) {
            setAlertMessage("Failed to fetch messages.");
            setTypeAlert("error");
            setAlertOpen(true);
            return
        }
        setChatResponse(chatMessages as ChatResponse);
        setChatMessages(chatMessages.data || []);
        setModelInfo(chatMessages.model ?? "");
        setIsPdfUploadable(chatMessages.isPdfUploadable === "Y");
        setIsImageUploadable(chatMessages.isImageUploadable === "Y");
        setProviderGroup(chatMessages.providerName || "");
        setInstruction(chatMessages.instruction || "");
    };


    const handleSend = async () => {

        try {
            if (selectedFileBase64&&currentMessage) {
                setIsButtonDisabled(true);
                const base64 = selectedFileBase64.split(',')[1];
                const responseChatId = await SendMessageShare(id,  base64,currentMessage, undefined);
                if(!responseChatId){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                    setSelectedFileBase64(null);
                    setCurrentMessage("");
                    setSectionId(responseChatId);
                }
            }else if (selectedFileBase64) {
                setIsButtonDisabled(true);
                const base64 = selectedFileBase64.split(',')[1];
                const responseChatId = await SendMessageShare(id,  base64,undefined, undefined);
                if(!responseChatId){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                    setSelectedFileBase64(null);
                    setSectionId(responseChatId);
                }
            }else if(sendPdfFile&&currentMessage){
                setIsButtonDisabled(true);
                const responseId = await sendPdfRequest(undefined,undefined,id,currentMessage,sendPdfFile);
                if(responseId==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                    setSectionId(responseId);
                }

            }else if(sendPdfFile){
                setIsButtonDisabled(true);
                const responseId = await sendPdfRequest(undefined,undefined,id,undefined,sendPdfFile);
                if(responseId==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                    setSectionId(responseId);
                }
                console.log("Pdf File is Here : ",pdfFile);
            } else if (currentMessage) {
                setIsBotTyping(true);
                const responseChatId = await SendMessageShare(id, undefined, currentMessage, undefined);
                if(!responseChatId){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                    setCurrentMessage("");
                    setSectionId(responseChatId);
                }
            } else {
                setAlertMessage("Please enter a message or upload an image to send.");
                setTypeAlert("warning");
                setAlertOpen(true);
            }

        } catch (error) {
            setIsBotTyping(false);
            console.error("Error sending message: ", error);
        }
    };

    const handleResendMessage = async () => {
        window.location.reload();
    };

    const handleFileUpload = (file: File) => {
        const currentChatResponse = chatResponseRef.current;

        if (!currentChatResponse) {
            console.log("ChatResponse is null, waiting for update...");
            return;
        }

        if (file.type === "image/png" || file.type === "image/jpeg") {
            if(currentChatResponse.isImageUploadable === "Y"){
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result as string;
                    setSelectedFileBase64(base64);
                    setPdfFile(null);
                };
                reader.readAsDataURL(file);
            }else{
                setAlertMessage("This model does not support sending files in JPG or PNG.");
                setTypeAlert("warning");
                setAlertOpen(true);
                return;
            }

        } else if (file.type === "application/pdf") {
            if(currentChatResponse.isPdfUploadable === "Y"){
                setSendPdfFile(file);
                const url = URL.createObjectURL(file);
                setPdfFile(url);
                setSelectedFileBase64(null);
                console.log("Selected PDF:", file.name);
            }else{
                setAlertMessage("This model does not support sending files in PDF.");
                setTypeAlert("warning");
                setAlertOpen(true);
                return;
            }
        } else {
            setAlertMessage("Please select a PNG, JPG, or PDF file to upload.");
            setTypeAlert("warning");
            setAlertOpen(true);
        }
        setDragging(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
    };
    let timeoutId: NodeJS.Timeout;

    const handleDragEnter = () => {
        setDragging(true);
        setPopupFile(true);
        console.log("Dragging started", true);

        if (timeoutId) {
            clearTimeout(timeoutId);
        }
    };

    const handleDragLeave = () => {
        setDragging(false);
        timeoutId = setTimeout(() => {
            setPopupFile(false);
            console.log("Dragging ended", false);
        }, 8000);
    };
    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(false);
        setPopupFile(false);
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    }, []);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleClearPdf = () => {
        setPdfFile(null);
        if (fileInputPdfRef.current) {
            fileInputPdfRef.current.value = "";
        }
    };
    const handleClearImage = () => {
        setSelectedFileBase64(null);
        setCurrentMessage("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };


    useEffect(() => {
        const hasErrorMessage = chatMessages.some(msg =>
            msg.role === "bot" && msg.message.includes("Fail to send message, please try again.")
        );
        setIsError(hasErrorMessage);
    }, [chatMessages]);


    return (
        <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col h-screen justify-between py-4 pr-4 pl-5 2xl:pl-0 bg-gray-100 dark:bg-dark-primary ${dragging ? "bg-black" : ""}`}>
            <header
                className="text-2xl  font-bold xl:text-start md:text-center flex flex-col items-center justify-between gap-2">
                <div className="flex w-full justify-between items-center">
                    <div>
                        <div
                            className="flex sm:flex-row flex-col items-start sm:items-center gap-5 dark:text-dark-text">
                            <span>{ProviderGroup}</span>
                            <span
                                className="sm:text-lg text-sm whitespace-nowrap">{modelInfo}</span>
                        </div>
                    </div>


                </div>
                <div className="relative w-full">
                    {instruction && instruction.trim() !== "" && (
                        <details className="relative w-full pb-2">
                            <summary
                                className="cursor-pointer font-semibold text-sm sm:text-xl bg-gray-300 dark:bg-dark-background dark:text-dark-text p-2 rounded-md w-full text-left flex justify-between ">
                                <span>System Instruction</span>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();

                                    }}
                                    className="text-red-500 hover:text-red-700 text-3xl font-bold ml-2"
                                >
                                    &times;
                                </button>
                            </summary>
                            <div
                                className="absolute left-0 right-0 top-full border p-4 rounded-md bg-gray-200 dark:bg-dark-primary shadow-lg z-10 overflow-auto max-h-60">
                     <pre className="whitespace-pre-wrap text-sm">
                     {instruction.split("\n").map((line, index) => {
                         const isAI = line.startsWith("AI:");
                         const isUser = line.startsWith("USER:");

                         return (
                             <div
                                 key={index}
                                 className={`w-full ${
                                     isAI ? "text-left text-red-400" : isUser ? "text-right text-green-600" : ""
                                 }`}
                             >
                                 {line}
                             </div>
                         );
                     })}
                     </pre>
                            </div>
                        </details>
                    )}
                </div>

            </header>

            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="flex-grow overflow-y-auto  space-y-2 mb-4 w-full bg-white dark:bg-dark-background shadow-md rounded-lg justify-center"

                ref={chatContainerRef}>
                {showScrollButton && (
                    <button
                        onClick={scrollToBottom}
                        className="z-50 absolute bottom-32 left-1/2 transform -translate-x-1/2 p-2 bg-green-400 text-white rounded-full shadow-lg hover:bg-dark-secondary dark:bg-dark-secondary dark:hover:bg-dark-prior"
                        aria-label="Scroll to bottom"
                    >
                    <FaArrowDown/>
                    </button>
                )}
                <div
                    className="flex flex-col  items-center sm:px-1 md:px-2 lg:px-8 xl:px-20 2xl:px-0 overflow-x-hidden">
                    {chatMessages.map((msg, index) => (
                        <MessageShare key={msg.requestId || index} message={msg} providerName={ProviderGroup}/>
                    ))}

                    {isBotTyping && (
                        <div className="flex justify-start py-2">
                            <div className="p-2 bg-gray-200 rounded-md border border-gray-300 shadow-md flex items-center space-x-1">
                                <div
                                    className="w-3 h-3 bg-gray-500 rounded-full animate-wave"
                                ></div>
                                <div
                                    className="w-3 h-3 bg-gray-500 rounded-full animate-wave"
                                    style={{ animationDelay: "0.2s" }}
                                ></div>
                                <div
                                    className="w-3 h-3 bg-gray-500 rounded-full animate-wave"
                                    style={{ animationDelay: "0.4s" }}
                                ></div>
                            </div>
                        </div>
                    )}
                </div>


            </div>

            {!isError&& (
                <footer
                    className="flex items-center  space-x-4 p-2 bg-white dark:bg-dark-background b rounded-md shadow relative  ">
                    <label
                        className="flex items-center justify-self-center cursor-pointer"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                    >
                        <MdAttachFile
                            className="text-gray-600 hover:text-dark-secondary dark:text-dark-text dark:hover:text-dark-prior text-2xl"/>
                    </label>

                    {dropdownOpen && (
                        <div ref={dropdownRef}
                             className="absolute bottom-12 left-0 bg-white dark:bg-dark-background border rounded shadow-md z-10">
                            <ul className="flex flex-col p-2">
                                {isImageUploadable && (<li
                                    className="cursor-pointer dark:text-dark-text dark:hover:bg-dark-secondary hover:bg-gray-100 px-2 py-2 gap-3"
                                    onClick={() => {
                                        setDropdownOpen(false);
                                        fileInputRef.current?.click();
                                    }}
                                >
                                    <div
                                        className="gap-1 flex flex-row"
                                    >
                                        <ImageIcon className="text-gray-600 dark:text-gray-300"/>
                                        Image
                                    </div>

                                </li>)}
                                {isPdfUploadable && (<li
                                    className="cursor-pointer dark:text-dark-text dark:hover:bg-dark-secondary hover:bg-gray-100 px-2 py-2 gap-3"
                                    onClick={() => {
                                        setDropdownOpen(false);
                                        fileInputPdfRef.current?.click()
                                    }}
                                >
                                    <PictureAsPdfIcon className="text-gray-600 dark:text-gray-300"/>
                                    PDF
                                </li>)}
                            </ul>
                        </div>
                    )}

                    <input
                        type="file"
                        accept="image/png, image/jpeg"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleInputChange}
                    />
                    <input
                        type="file"
                        ref={fileInputPdfRef}
                        accept="application/pdf"
                        onChange={handleInputChange}
                        style={{display: "none"}}
                    />
                    {selectedFileBase64 && (
                        <div className="relative">
                            <img
                                src={selectedFileBase64}
                                alt="Selected"
                                className="w-16 h-16 object-cover rounded-md cursor-pointer hover:bg-dark-prior"
                                onClick={() => {
                                    const newTab = window.open();
                                    if (newTab) {
                                        newTab.document.write(`<img src="${selectedFileBase64}" style="max-width:100%;" />`);
                                    } else {
                                        setAlertMessage("Pop-up blocked! Please allow pop-ups for this site.");
                                        setTypeAlert("warning");
                                        setAlertOpen(true);
                                    }
                                }}
                            />
                            <button
                                onClick={handleClearImage}
                                className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full px-1 hover:bg-dark-secondary"
                            >
                                x
                            </button>
                        </div>
                    )}
                    {pdfFile && (
                        <div className="relative">
                            <img
                                src={PdfIcon}
                                alt="Selected"
                                className="w-16 h-16 object-cover bg-white dark:bg-dark-background p-2 rounded-md hover:bg-dark-prior dark:hover:bg-dark-prior cursor-pointer"
                                onClick={()=> window.open(pdfFile,"_blank")}
                            />
                            <button
                                onClick={handleClearPdf}
                                className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full px-1 hover:bg-dark-secondary"
                            >
                                x
                            </button>
                        </div>
                    )}
                    <textarea
                        ref={textareaRef}
                        value={currentMessage || ""}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = "auto";
                            target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey && !isButtonDisabled) {
                                e.preventDefault();
                                handleSend();

                                setTimeout(() => {
                                    e.currentTarget.style.height = "auto";
                                }, 0);
                            }
                        }}
                        placeholder="Message Prior Chat Ai..."
                        className="flex-grow content-center p-2 dark:text-dark-text dark:bg-dark-background resize-none border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 min-h-[40px] max-h-[150px] overflow-y-auto"
                    />


                    <button
                        onClick={handleSend}
                        disabled={isButtonDisabled}
                        className={`px-1 py-1 sm:px-4 sm:py-2 text-white rounded-md ${
                            isButtonDisabled ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-400"
                        }`}
                    >
                        {isButtonDisabled ? "Sending" : "Send"}
                    </button>

                </footer>)}
            {isError && (
                <footer
                    className="flex justify-center items-center z-10 space-x-4 p-5 bg-white dark:bg-dark-background b rounded-md shadow relative flex-col gap-3 ">
                    <label className="dark:text-dark-text">There was an error generating a request send.</label>
                    <button
                        onClick={handleResendMessage}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-md ml-2 flex flex-row gap-3"
                    >
                        <RefreshIcon className="text-white text-xl"/>
                        Regenerate
                    </button>
                </footer>
            )}


            {popupFile && (
                <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-70 flex items-center justify-center z-10">
                    <div className="text-white items-center flex flex-col gap-3">
                        <img src={inputFileIcon} alt="Upload" className="w-72 h-52"/>
                        <h1 className="text-4xl font-bold">Add anything</h1>
                        <p>Drop JPG or PNG here to add it to the conversation</p>
                    </div>
                </div>
            )}
            {isPopupShareChat && id &&
                <SharePopup chatId={id} onClose={() => setPopupShareChat(false)}/>}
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

export default Share;