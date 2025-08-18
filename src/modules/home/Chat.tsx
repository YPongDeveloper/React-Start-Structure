import React, {useState, useRef, useEffect, useCallback} from "react";
import { MdAttachFile } from "react-icons/md";
import { FaArrowDown } from "react-icons/fa";
import AssistantIcon from '@mui/icons-material/Assistant';
import ImageIcon from "@mui/icons-material/Image";
import { FaSave,FaShareAlt } from "react-icons/fa";
import RefreshIcon from '@mui/icons-material/Refresh';
import { ChatMessage } from "../../model/MessageChatHistoryResponse.tsx";
import PdfIcon from "../../assets/images/pdf.png";
import FetchChatHistory from "../../services/chat/FetchChatHistory.tsx";
import SendMessage from "../../services/chat/SendMessage.tsx";
import { Client } from "@stomp/stompjs";
import inputFileIcon from '../../assets/images/inputFile.png';
import SaveToPromptButton from "../../components/SaveToPromptButton";
import PopupSavePrompt from "../../components/PopupSavePrompt.tsx";
import SavePrompt from "../../services/prompt/SavePrompt.tsx";
import DeleteSessionChat from "../../services/chat/DeleteSessionChat.tsx";
import {useNavigate} from "react-router-dom";
import Message from "../../components/Message.tsx";
import PopupRename from "../../components/PopupRename.tsx";
import RenameSessionChat from "../../services/chat/RenameSessionChat.tsx";
import InsertPromptPopup from "../../components/InsertPromptPopup.tsx";
import SharePopup from "../../components/SharePopup.tsx";
import {apiRequest} from "../../services/api/api.ts";
import {SectionData} from "../../model/SectionData.ts";
import {Alert, Snackbar} from "@mui/material";
import InsertPromptToChat from "../../services/chat/InsertPromptToChat.tsx";
import ResendMessage from "../../services/chat/ResendMessage.tsx";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import {sendPdfRequest} from "../../services/chat/SendPdf.tsx";
import {ChatResponse} from "../../model/ChatResponse.tsx";
import DeleteInstruction from "../../services/chat/DeleteInstruction.tsx";
import PopUpDeleteInstruction from "../../components/PopUpDeleteInstructionProps.tsx";
import {brokerURL} from "../../utils/config.ts";
interface HomeProps {
    id?: string | undefined;
}

const Chat: React.FC<HomeProps> = ({ id }) => {
    const navigate = useNavigate();
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatResponse, setChatResponse] = useState<ChatResponse | null>(null);
    const chatResponseRef = useRef<ChatResponse | null>(null);
    const [currentMessage, setCurrentMessage] = useState<string | null>(null);
    const [selectedFileBase64, setSelectedFileBase64] = useState<string | null>(null);
    const [isBotTyping, setIsBotTyping] = useState<boolean>(false);
    const [ProviderGroup, setProviderGroup] = useState<string>("ChatGPT");
    const [modelInfo,setModelInfo] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const fileInputPdfRef = useRef<HTMLInputElement | null>(null);
    const [pdfFile, setPdfFile] = useState<string | null>(null);
    const [sendPdfFile, setSendPdfFile] = useState<File | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [showScrollButton, setShowScrollButton] = useState<boolean>(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null)
    const [showConfirm, setShowConfirm] = useState(false);
    const [showPromptPopup, setShowPromptPopup] = useState(false);
    const [isPopupSavePrompt, setPopupSavePrompt] = useState(false);
    const [isPopupShareChat, setPopupShareChat] = useState(false);
    const [isPopupRename, setPopupRename] = useState(false);
    const [chatName,setChatName] = useState("");
    const [instruction, setInstruction] = useState<string>("");
    const [isImageUploadable, setIsImageUploadable] = useState(false);
    const [isPdfUploadable, setIsPdfUploadable] = useState(false);
    const [isButtonDisabled, setIsButtonDisabled] = useState<boolean>(false);
    const [isError, setIsError] = useState<boolean>(false);
    const [isLastChat,setIsLastChat] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [popupDeleteInstruction, setPopupDeleteInstruction] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [popupFile,setPopupFile] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    const accessToken = localStorage.getItem("accessToken");
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        if (id != null || id != undefined) {
            setChatMessages([]);
            setIsBotTyping(false);
            chatHistory();
            setIsButtonDisabled(false);
            setCurrentMessage("");
            setSelectedFileBase64(null);
            setPdfFile(null);
            setIsError(false);
        }
        fetchChatSections();
    }, [id]);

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
    const handleSaveRename =async (newName: string) => {
        await RenameSessionChat(id,newName);
        setPopupRename(false);
        chatHistory();
    };
    let retryCount = 0;
    const MAX_RETRIES = 5;

    const stompClient = new Client({
        brokerURL: `${brokerURL}?token=${accessToken}`,
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        onConnect: (frame) => {
            console.log("STOMP Connected:", frame);
            retryCount = 0;

            if (id) {
                stompClient.subscribe(`/topic/${id}/receive`, (message) => {
                    try {
                        setIsError(false);
                        setIsBotTyping(false);

                        const messageContent = JSON.parse(message.body).content;

                        messageContent.forEach((msg: ChatMessage) => {
                            setChatMessages((prevMessages) => [
                                ...prevMessages,
                                {
                                    role: msg.role,
                                    messageType: msg.messageType,
                                    message: msg.message,
                                    time: msg.time,
                                    requestId: msg.requestId,
                                },
                            ]);
                        });
                        console.log("Received messages:", messageContent);
                    } catch (error) {
                        setIsBotTyping(false);
                        console.error("Error parsing message:", error);
                    }
                });
            }
        },
        onStompError: (frame) => {
            setIsBotTyping(false);
            console.error("STOMP Error:", frame);
        },
        onWebSocketError: () => {
            retryCount++;
            console.warn(`STOMP connection failed. Retrying ${retryCount}/${MAX_RETRIES}...`);
            
            if (retryCount >= MAX_RETRIES) {
                console.error("connection failed after max retries. Please refresh the page.");
                setAlertMessage("connection failed. Please refresh the page.");
                setTypeAlert("warning");
                setAlertOpen(true);
                stompClient.deactivate();
            }
        }
    });

    useEffect(() => {
        if (!id) return;
        stompClient.activate();
        return () => {
            stompClient.deactivate();
        };
    }, [id]);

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

    useEffect(() => {
        console.log("Updated ChatResponse:", chatResponse);
        setChatResponse(chatResponse);
        chatResponseRef.current = chatResponse;
    }, [chatResponse]);

    const chatHistory = async () => {
        const chatMessages = await FetchChatHistory(id);
        if (!chatMessages) {
            setAlertMessage("Failed to fetch messages.");
            setTypeAlert("error");
            setAlertOpen(true);
            return
        };

        setChatResponse(chatMessages as ChatResponse);
        setChatMessages(chatMessages.data || []);
        setModelInfo(chatMessages.model ?? "");
        setIsPdfUploadable(chatMessages.isPdfUploadable === "Y");
        setIsImageUploadable(chatMessages.isImageUploadable === "Y");
        setProviderGroup(chatMessages.providerName || "");
        setChatName(chatMessages.chatName || "");
        setInstruction(chatMessages.instruction || "");
    };

    const handleAddPrompt = async (promptId: number) => {
        console.log("Added Prompt ID:", promptId);
        const result = await InsertPromptToChat(promptId,undefined,id);
        if(!result){
            setAlertMessage("File to insert prompt to chat.");
            setTypeAlert("error");
            setAlertOpen(true);
        }
        chatHistory();
    };

    const handleSend = async () => {

        try {
            if (selectedFileBase64&&currentMessage) {
                setIsButtonDisabled(true);
                const base64 = selectedFileBase64.split(',')[1];
                const response= await SendMessage(id,  base64,currentMessage, undefined);
                if(response==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                }
                setChatMessages((prevMessages) => {
                    const maxValue = prevMessages.reduce((max, msg) => Math.max(max, parseInt(msg.requestId || "0")), 0);

                    return [
                        ...prevMessages,
                        {
                            role: "user",
                            messageType: "image",
                            message: base64,
                            time: new Date().toISOString(),
                            requestId: (maxValue + 1).toString(),
                        },
                    ];
                });

                setChatMessages((prevMessages) => {
                    const maxValue = prevMessages.reduce(
                        (max, msg) => Math.max(max, parseInt(msg.requestId || "0")),
                        0
                    );

                    return [
                        ...prevMessages,
                        {
                            role: "user",
                            messageType: "text",
                            message: currentMessage,
                            time: new Date().toISOString(),
                            requestId: (maxValue + 1).toString(),
                        },
                    ];
                });
                setCurrentMessage("");
                setSelectedFileBase64(null);
            }else if (selectedFileBase64) {
                setIsButtonDisabled(true);
                const base64 = selectedFileBase64.split(',')[1];
                const response = await SendMessage(id,  base64,undefined, undefined);
                if(response==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                }
                setChatMessages((prevMessages) => {
                    const maxValue = prevMessages.reduce(
                        (max, msg) => Math.max(max, parseInt(msg.requestId || "0")),
                        0
                    );

                    return [
                        ...prevMessages,
                        {
                            role: "user",
                            messageType: "image",
                            message: base64,
                            time: new Date().toISOString(),
                            requestId: (maxValue + 1).toString(),
                        },
                    ];
                });
                setCurrentMessage("");
                setSelectedFileBase64(null);
            }else if(sendPdfFile&&currentMessage){
                console.log("PDF Send ");
                setIsButtonDisabled(true);
                const responseId = await sendPdfRequest(id,undefined,undefined,currentMessage,sendPdfFile);
                if(responseId==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                }
                if(pdfFile){
                    setChatMessages((prevMessages) => {
                        const maxValue = prevMessages.reduce((max, msg) => Math.max(max, parseInt(msg.requestId || "0")), 0);

                        return [
                            ...prevMessages,
                            {
                                role: "user",
                                messageType: "pdfNew",
                                message: pdfFile,
                                time: new Date().toISOString(),
                                requestId: (maxValue + 1).toString(),
                            },
                        ];
                    });
                }


                setChatMessages((prevMessages) => {
                    const maxValue = prevMessages.reduce(
                        (max, msg) => Math.max(max, parseInt(msg.requestId || "0")),
                        0
                    );

                    return [
                        ...prevMessages,
                        {
                            role: "user",
                            messageType: "text",
                            message: currentMessage,
                            time: new Date().toISOString(),
                            requestId: (maxValue + 1).toString(),
                        },
                    ];
                });

                setCurrentMessage("");
                setPdfFile(null);
                setSendPdfFile(null);
            }else if(sendPdfFile){
                setIsButtonDisabled(true);
                const responseId = await sendPdfRequest(id,undefined,undefined,undefined,sendPdfFile);
                if(responseId==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                }
                if(pdfFile){
                    setChatMessages((prevMessages) => {
                        const maxValue = prevMessages.reduce((max, msg) => Math.max(max, parseInt(msg.requestId || "0")), 0);

                        return [
                            ...prevMessages,
                            {
                                role: "user",
                                messageType: "pdfNew",
                                message: pdfFile,
                                time: new Date().toISOString(),
                                requestId: (maxValue + 1).toString(),
                            },
                        ];
                    });
                }
                setPdfFile(null);
                setSendPdfFile(null);
                console.log("Pdf File is Here : ",pdfFile);
            } else if (currentMessage) {
                setIsButtonDisabled(true);
                const response = await SendMessage(id,undefined, currentMessage, undefined);
                console.log("SendMessage response:", response);
                if(response==="500"){
                    setIsError(true);
                    setIsBotTyping(false);
                    setAlertMessage("The Message you submitted was can't send something error in api send.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }else{
                    setIsBotTyping(true);
                }
                setChatMessages((prevMessages) => {
                    const maxValue = prevMessages.reduce(
                        (max, msg) => Math.max(max, parseInt(msg.requestId || "0")),
                        0
                    );

                    return [
                        ...prevMessages,
                        {
                            role: "user",
                            messageType: "text",
                            message: currentMessage,
                            time: new Date().toISOString(),
                            requestId: (maxValue + 1).toString(),
                        },
                    ];
                });
                if (textareaRef.current) {
                    textareaRef.current.style.height = "auto";
                }
                console.log("finish")
                setCurrentMessage("");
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
    const fetchChatSections = async () => {
        const sctionData = await apiRequest<SectionData>('/chat/section-list', {
            method: 'GET',
        }, {}, true);

        if (sctionData.code === 200) {
            if (!(sctionData.data.chatSection && sctionData.data.chatSection.length > 1)) {
                console.log("last chat");
                setIsLastChat(true);
            }
        } else {
            console.error('Failed to fetch chat sections');
        }
    };

    const handleResendMessage = async () => {
        if (chatMessages.length === 0) {
            console.log("No messages to resend.");
            return;
        }

        const lastUserMessage = chatMessages.filter(message => message.role === "user").pop() || null;
        if(lastUserMessage&&lastUserMessage.role==="user"){
            const requestIdInt = parseInt(lastUserMessage.requestId,10);
            console.log(requestIdInt);
            const result = await ResendMessage(id,undefined,[lastUserMessage.message],["text"],requestIdInt);
            if(result!=="500"){
                console.log("Resending message:", lastUserMessage);
                chatHistory();
            }
        }
    };


    const handleFileUpload = (file: File) => {
        const currentChatResponse = chatResponseRef.current;

        if (!currentChatResponse) {
            console.log("ChatResponse is null, waiting for update...");
            return;
        }
        if (file.type === "image/png" || file.type === "image/jpeg") {
            if(currentChatResponse.isImageUploadable === "Y"){
                console.log("ChatResponse IsImage Is ",chatResponse);
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result as string;
                    setSelectedFileBase64(base64);
                    setPdfFile(null);
                };
                reader.readAsDataURL(file);
            }else{
                console.log("ChatResponse IsImage Is ",chatResponse);
                setAlertMessage("This model does not support sending files in JPG or PNG.");
                setTypeAlert("warning");
                setAlertOpen(true);
                return;
            }

        } else if (file.type === "application/pdf") {
            if (currentChatResponse.isPdfUploadable === "Y") {
                setSendPdfFile(file);

                const url = URL.createObjectURL(file);
                const fileNameWithoutExtension = file.name.split('.').slice(0, -1).join('.'); // ตัดนามสกุลออก
                const customUrl = `${url}--${fileNameWithoutExtension}`;

                setPdfFile(customUrl);
                setSelectedFileBase64(null);
                console.log("Selected PDF:", file.name);
                console.log("ChatResponse IsImage Is ", currentChatResponse);
            } else {
                console.log("ChatResponse IsImage Is ", currentChatResponse);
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
            if (fileInputRef.current) {
                fileInputRef.current.value = ""; // รีเซ็ตค่า input
            }
            if(fileInputPdfRef.current) {
                fileInputPdfRef.current.value = "";
            }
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
    const saveSessionToPrompt =async (data: {
        promptName: string;
        promptDetail: string;
        recomendId: string;
        category: string;
    }) => {
        console.log("Saved data:", data);
        if(id){
            const result = await SavePrompt(data.promptName,data.promptDetail,id,data.recomendId,data.category)
            if(!result){
                setAlertMessage("File to save chat to prompt.");
                setTypeAlert("error");
                setAlertOpen(true);
            }else{
                setAlertMessage("Success to save chat to prompt.");
                setTypeAlert("success");
                setAlertOpen(true);
            }
        }else{
            console.log("No Session id data:");
        }

    };
    const deletePrompt = async () => {
        if(id){
           const result = await DeleteInstruction(id);
            chatHistory();
           if(result){
               setAlertMessage("Success to delete instruction.");
               console.log("Result is ",result);
               setTypeAlert("success");
               setAlertOpen(true);
           }else{
               setAlertMessage("Fail to delete instruction.");
               console.log("Result is ",result);
               setTypeAlert("error");
               setAlertOpen(true);
           }
        }

    }

    const handleConfirmDelete = async () => {
        setShowConfirm(false);
        if (id) {
            await DeleteSessionChat(id);
            navigate("/home/1");
            if(isLastChat){
                window.location.reload();
            }
        }
    };
    useEffect(() => {
        const hasErrorMessage = chatMessages.some(msg =>
            msg.role === "bot" && msg.message.includes("Fail to send message, please try again.")
        );
        setIsError(hasErrorMessage);
    }, [chatMessages]);

    const handleCancelDelete = () => {
        setShowConfirm(false);
    };
    return (
        <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col h-screen justify-between py-4 pr-4 pl-5 2xl:pl-0  bg-gray-100 dark:bg-dark-primary ${dragging ? "bg-black" : ""}`}>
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


                    <div className="flex items-center gap-3 sm:gap-4">
                        <SaveToPromptButton
                            icon={<FaSave className="sm:w-6 sm:h-6 w-4 h-4" />}
                            onClick={() => {
                                if (chatMessages.length === 0) return;
                                setPopupSavePrompt(true);
                            }}
                            ariaLabel="Save"
                            className={`bg-blue-500 hover:bg-blue-600 text-white rounded-full sm:p-3 shadow-md transition-opacity duration-200 
              ${chatMessages.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                        />


                        <SaveToPromptButton
                            icon={<FaShareAlt className="sm:w-6 sm:h-6 w-4 h-4"/>}
                            onClick={() => setPopupShareChat(true)}
                            ariaLabel="Share"
                            className="bg-blue-500 hover:bg-blue-600 dark:bg-orange-300 dark:text-dark-background dark:hover:bg-blue-100 dark:hover:text-orange-500 text-white rounded-full sm:p-3 shadow-md"
                        />

                    </div>
                </div>
                <div className="relative w-full">
                    {instruction && instruction.trim() !== "" && (
                        <details className="relative w-full pb-2">

                            <summary
                                className="cursor-pointer font-semibold text-sm sm:text-xl  bg-gray-300 dark:bg-dark-background dark:text-dark-text p-2 rounded-md w-full text-left flex justify-between ">
                                <span>System Instruction</span>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setPopupDeleteInstruction(true);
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
                        <Message key={msg.requestId || index} message={msg} providerName={ProviderGroup} onChange={chatHistory}/>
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

                    <button
                        className="gap-1 flex flex-row border-2 border-transparent hover:text-dark-secondary dark:hover:text-dark-prior p-2 group"
                        onClick={() => {
                            setShowPromptPopup(true);
                            setDropdownOpen(false);
                        }}
                    >
                        <AssistantIcon className="text-gray-600 dark:text-gray-300 group-hover:text-dark-secondary"/>
                        <span className="group-hover:text-dark-secondary dark:text-dark-text">Prompt</span>
                    </button>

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
                                onClick={() => window.open(pdfFile.split("--")[0], "_blank")}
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
            {showPromptPopup && (
                <InsertPromptPopup
                    onAdd={handleAddPrompt}
                    onClose={() => setShowPromptPopup(false)}
                />
            )}
                    <PopupSavePrompt
                        isOpen={isPopupSavePrompt}
                        onClose={() => setPopupSavePrompt(false)}
                        saveSessionToPrompt={saveSessionToPrompt}
                    />
                    {showConfirm && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800 bg-opacity-50">
                            <div className="bg-white rounded-lg p-6 shadow-lg w-80">
                                <h3 className="text-lg font-bold mb-4">Confirm Delete</h3>
                                <p className="mb-4">Are you sure you want to delete this session?</p>
                                <div className="flex justify-end gap-4">
                                    <button
                                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                                        onClick={handleCancelDelete}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                                        onClick={handleConfirmDelete}
                                    >
                                        Confirm
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {isPopupRename && (
                        <PopupRename initialName={chatName}
                                     onCancel={() => setPopupRename(false)}
                                     onConfirm={handleSaveRename}
                        />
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
            <PopUpDeleteInstruction
                isOpen={popupDeleteInstruction}
                onClose={() => setPopupDeleteInstruction(false)}
                onConfirm={deletePrompt}
            />
                </div>
            );
            };

            export default Chat;