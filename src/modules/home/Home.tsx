import React, {useState, useRef, useEffect, useCallback} from "react";
import { MdAttachFile } from "react-icons/md";
import inputFileIcon from '../../assets/images/inputFile.png';
import SendMessage from "../../services/chat/SendMessage.tsx";
import FetchModelList from "../../services/chat/FetchModelList.tsx";
import { ModelList } from "../../model/ModelListResponse.tsx";
import AssistantIcon from '@mui/icons-material/Assistant';
import ImageIcon from "@mui/icons-material/Image";
import PdfIcon from "../../assets/images/pdf.png";
import { ProviderList } from "../../model/ProviderListResponse.tsx";
import fetchProviderList from "../../services/chat/providerListServices.tsx";
import { useNavigate } from "react-router-dom";
import InsertPromptPopup from "../../components/InsertPromptPopup.tsx";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertPromptToChat from "../../services/chat/InsertPromptToChat.tsx";
import {Alert, Snackbar} from "@mui/material";
import {sendPdfRequest} from "../../services/chat/SendPdf.tsx";
import {ChatResponse} from "../../model/ChatResponse.tsx";
interface HomeProps {
    id?: string | undefined
}

const Home: React.FC<HomeProps> = ({ id }) => {
    const navigate = useNavigate();
    const [dragging, setDragging] = useState(false);
    const [currentMessage, setCurrentMessage] = useState<string | null>(null);
    const [selectedFileBase64, setSelectedFileBase64] = useState<string | null>(null);
    const [chatModels, setChatModels] = useState<ModelList[] | null>([]);
    const [selectedChatModelId, setSelectedChatModelId] = useState<number>(1);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const fileInputPdfRef = useRef<HTMLInputElement | null>(null);
    const [pdfFile, setPdfFile] = useState<string | null>(null);
    const [sendPdfFile, setSendPdfFile] = useState<File | null>(null);
    const [provider, setProvider] = useState<ProviderList[]>([]);
    const [aiGroupName, setAiGroupName] = useState<string>("");
    const [sectionId, setSectionId] = useState<string | null>(null);
    const [previousSectionId, setPreviousSectionId] = useState<string | null>(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null)
    const [showPopup, setShowPopup] = useState(false);
    const [popupFile,setPopupFile] = useState(false);
    const [lockSend,setLockSend] = useState<boolean>(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    const selectedChatModelRef = useRef<ChatResponse | null | undefined>(null);

    useEffect(() => {
        selectedChatModelRef.current = chatModels?.find(
            (model) => model.chatModelInfoId === selectedChatModelId
        ) as ChatResponse | undefined;
    }, [selectedChatModelId, chatModels]);

    useEffect(() => {
        if (!id || id === "0") {
            navigate("/home/1");
            return;
        }
        setCurrentMessage("");
        setSelectedFileBase64(null);
        setPdfFile(null);
        setLockSend(false);
        fetchChatModels();
        if (sectionId !== null && sectionId !== previousSectionId) {
            navigate("/chat/" + sectionId);
            setPreviousSectionId(sectionId);
        }

        if (provider.length === 0) {
            fetchProvider();
        }
    }, [id, sectionId, previousSectionId]);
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
    useEffect(()=>{
        const selectedModel = provider.find((model) => model.chatModelGroupId === Number(id));
        if (selectedModel) {
            setAiGroupName(selectedModel.aiGroupName);
        }
    })

    const fetchChatModels = async (): Promise<ModelList[] | null> => {
        try {
            const models = await FetchModelList(Number(id));
            if (models && models.length > 0) {
                const minChatModelId = models.reduce(
                    (minId, model) => Math.min(minId, model.chatModelInfoId),
                    models[0].chatModelInfoId
                );

                console.log("Models fetched: ", models);
                console.log("Selected Chat Model ID (Min): ", minChatModelId);
                setChatModels(models);
                setSelectedChatModelId(minChatModelId);
                return models;
            }
            console.warn("No models found.");
            return null;
        } catch (error) {
            console.error("Error fetching chat models: ", error);
            return null;
        }
    };

    const fetchProvider = async () => {
        try {
            const result = await fetchProviderList();
            if (result) {
                setProvider(result);
            }
        } catch (e) {
            console.error(e);
        }
    }


    const handleAddPrompt = async (promptId: number) => {
        console.log("Added Prompt ID:", promptId);
        const responseId = await InsertPromptToChat(promptId,selectedChatModelId,undefined);
        setSectionId(responseId);
        console.log("response:", responseId);
    };

    const handleSend = async () => {
        try {
            if (selectedFileBase64&&currentMessage) {
                setLockSend(true);
                const base64 = selectedFileBase64.split(',')[1];
                const responseId = await SendMessage(undefined, base64,currentMessage, selectedChatModelId);
                if(responseId!=="500"){
                    setSectionId(responseId);
                }else {
                    setLockSend(false);
                    setAlertMessage("Send message fail please try again.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }
                console.log("sectionId new Chat is : ", sectionId);
                console.log("SelectedChatModelId", selectedChatModelId);
            }else if (selectedFileBase64) {
                setLockSend(true);
                const base64 = selectedFileBase64.split(',')[1];
                const responseId = await SendMessage(undefined, base64,undefined, selectedChatModelId);
                if(responseId!=="500"){
                    setSectionId(responseId);
                }else{
                    setLockSend(false);
                    setAlertMessage("Send message fail please try again.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }
                console.log("sectionId new Chat is : ", sectionId);
                console.log("SelectedChatModelId", selectedChatModelId);
            } else  if(sendPdfFile&&currentMessage){
                setLockSend(true);
                const responseId = await sendPdfRequest(undefined,selectedChatModelId,undefined,currentMessage,sendPdfFile);
                if(responseId!=="500"){
                    setSectionId(responseId);
                }else{
                    setLockSend(false);
                    setAlertMessage("Send message fail please try again.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }
                console.log("Pdf File is Here : ",pdfFile);
            }else if(sendPdfFile){
                setLockSend(true);
                const responseId = await sendPdfRequest(undefined,selectedChatModelId,undefined,undefined,sendPdfFile);
                if(responseId!=="500"){
                    setSectionId(responseId);
                }else{
                    setLockSend(false);
                    setAlertMessage("Send message fail please try again.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }
                console.log("Pdf File is Here : ",pdfFile);
            }else if (currentMessage) {
                setLockSend(true);
                const responseId = await SendMessage(undefined, undefined, currentMessage, selectedChatModelId);
                if(responseId!=="500"){
                    setSectionId(responseId);
                }else{
                    setLockSend(false);
                    setAlertMessage("Send message fail please try again.");
                    setTypeAlert("error");
                    setAlertOpen(true);
                }
                console.log("sectionId new Chat is : ", sectionId);
                console.log("SelectedChatModelId", selectedChatModelId);
            }else {
                setAlertMessage("Please enter a message or upload an image to send.");
                setTypeAlert("warning");
                setAlertOpen(true);
            }
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    const handleFileUpload = (file: File) => {
        setIsUploading(true);

        const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50MB

        if (file.type === "image/png" || file.type === "image/jpeg") {
            if (selectedChatModelRef.current?.isImageUploadable === "Y") {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result as string;
                    setSelectedFileBase64(base64);
                    setPdfFile(null);
                    setIsUploading(false);
                };
                reader.readAsDataURL(file);
            } else {
                setAlertMessage("This model does not support sending files in JPG or PNG.");
                setTypeAlert("warning");
                setAlertOpen(true);
                setIsUploading(false);
                return;
            }
        } else if (file.type === "application/pdf") {
            if (file.size > MAX_PDF_SIZE) {
                setAlertMessage("File size exceeds the 50MB limit.");
                setTypeAlert("warning");
                setAlertOpen(true);
                setIsUploading(false);
                return;
            }

            if (selectedChatModelRef.current?.isPdfUploadable === "Y") {
                const url = URL.createObjectURL(file);
                setPdfFile(url);
                setSendPdfFile(file);
                setSelectedFileBase64(null);
                setIsUploading(false);
                console.log("Selected PDF:", file.name);
            } else {
                setAlertMessage("This model does not support sending files in PDF.");
                setTypeAlert("warning");
                setAlertOpen(true);
                setIsUploading(false);
                return;
            }
        } else {
            setAlertMessage("Please select a PNG, JPG, or PDF file to upload.");
            setTypeAlert("warning");
            setAlertOpen(true);
            setIsUploading(false);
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

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setPopupFile(false);
        setDragging(false);
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    }, []);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if(e.button===0){
            setPopupFile(true);
        }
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
    const handleChatModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = Number(e.target.value);
        setSelectedChatModelId(newValue);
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

    return (
        <div
            className={`flex flex-col h-screen justify-between py-4 pr-4 pl-1  overflow-hidden bg-gray-100 dark:bg-dark-primary ${dragging ? "bg-black" : ""}`}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >

            <header className="text-2xl font-bold pb-2  sm:text-start text-center  dark:text-dark-text">

                {aiGroupName}
                <select
                    className=" dark:bg-dark-background bg-gray-200  text-center w-56 mx-4 sm:text-lg text-sm rounded-lg cursor-pointer"
                    onChange={handleChatModelChange}
                    value={selectedChatModelId}
                >

                    {chatModels
                        ?.sort((a, b) => a.chatModelInfoId - b.chatModelInfoId)
                        .map((model) => (
                            <option key={model.chatModelInfoId} value={model.chatModelInfoId}>
                                {model.chatModelName}
                            </option>
                        ))}
                </select>

            </header>

            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="flex-grow flex-col dark:bg-dark-background overflow-y-auto p-4 space-y-2 mb-4 bg-white shadow-md rounded-lg flex justify-center items-center">
                <h1 className="dark:text-dark-text text-2xl sm:text-4xl p-10 ">
                    What can I help with?
                </h1>
                <div
                    className="flex items-center dark:bg-dark-primary p-2 bg-gray-200 rounded-md shadow w-12/12 sm:w-9/12 z-10 gap-3 relative">
                    <label
                        className="flex items-center justify-self-center cursor-pointer"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                    >
                        <MdAttachFile
                            className="dark:text-dark-text text-gray-600 dark:hover:text-dark-secondary text-2xl hover:text-dark-secondary"/>
                    </label>

                    {dropdownOpen && (
                        <div ref={dropdownRef}
                             className="absolute bottom-12 left-0 bg-white dark:bg-dark-background   border rounded shadow-md z-10">
                            <ul className="flex flex-col p-2">
                                {selectedChatModelRef.current?.isImageUploadable === "Y" && (<li
                                    className="cursor-pointer dark:text-dark-text dark:hover:bg-dark-secondary hover:bg-gray-100 px-2 py-2 gap-3"
                                    onClick={() => {
                                        setDropdownOpen(false);
                                        fileInputRef.current?.click();
                                    }}
                                >
                                    <ImageIcon className="text-gray-600 dark:text-gray-300"/>
                                    Image
                                </li>)}
                                {selectedChatModelRef.current?.isPdfUploadable === "Y" && (<li
                                    className="cursor-pointer dark:text-dark-text dark:hover:bg-dark-secondary hover:bg-gray-100 px-2 py-2 gap-3"
                                    onClick={() => {
                                        setDropdownOpen(false);
                                        fileInputPdfRef.current?.click()
                                    }}
                                >
                                    <PictureAsPdfIcon className="text-gray-600 dark:text-gray-300 "/>
                                    PDF
                                </li>)}
                            </ul>
                        </div>
                    )}
                    <button
                        className="gap-1 flex flex-row border-2 border-transparent hover:text-dark-secondary dark:hover:text-dark-prior p-2 group"
                        onClick={() => {
                            setShowPopup(true);
                            setDropdownOpen(false);
                        }}
                    >
                        <AssistantIcon className="text-gray-600 dark:text-gray-300  group-hover:text-dark-secondary"/>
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
                        <div className="relative w-16 h-16">
                            <img
                                src={selectedFileBase64}
                                alt="Selected"
                                className="w-16 h-16 object-cover rounded-md cursor-pointer hover:bg-dark-prior"
                                onClick={() => {
                                    const newTab = window.open();
                                    if (newTab) {
                                        newTab.document.write(
                                            `<img src="${selectedFileBase64}" style="max-width:100%;" />`
                                        );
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

                            {isUploading && (
                                <div className="absolute inset-0 bg-white bg-opacity-75 flex justify-center items-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                                </div>
                            )}
                        </div>
                    )}

                    {pdfFile && (
                        <div className="relative w-16 h-16">
                            <img
                                src={PdfIcon}
                                alt="Selected"
                                className="w-16 h-16 object-cover bg-white dark:bg-dark-background p-2 rounded-md hover:bg-dark-prior dark:hover:bg-dark-prior cursor-pointer"
                                onClick={() => window.open(pdfFile, "_blank")}
                            />

                            <button
                                onClick={handleClearPdf}
                                className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full px-1 hover:bg-dark-secondary"
                            >
                                x
                            </button>

                            {isUploading && (
                                <div className="absolute inset-0 bg-white bg-opacity-75 flex justify-center items-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                                </div>
                            )}
                        </div>
                    )}
                    <textarea
                        value={currentMessage || ""}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = "auto";
                            target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Message Prior Chat Ai..."
                        className="flex-grow dark:bg-dark-primary dark:text-dark-text content-center p-2 resize-none border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
                        style={{
                            minHeight: "40px",
                            overflowY: "auto",
                        }}
                    />

                    <button
                        onClick={handleSend}
                        disabled={lockSend}
                        className={`px-1 py-1 sm:px-4 sm:py-2 text-white rounded-md  ${
                            lockSend ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-400"
                        }`}
                    >
                        {lockSend ? "Sending" : "Send"}
                    </button>
                </div>
            </div>
            {popupFile && (
                <div
                    className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-70 flex items-center justify-center z-10">
                    <div className="text-white items-center flex flex-col gap-3">
                        <img src={inputFileIcon} alt="Upload" className="w-72 h-52"/>
                        <h1 className="text-4xl font-bold">Add anything</h1>
                        <p>Drop JPG or PNG here to add it to the conversation</p>
                    </div>
                </div>
            )}

            {showPopup && (
                <InsertPromptPopup
                    onAdd={handleAddPrompt}
                    onClose={() => setShowPopup(false)}
                />
            )}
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

export default Home;
