import React, {useState, useEffect, useRef} from "react";
import GearIcon from "../../assets/images/gear.png";
import UserIcon from "../../assets/images/userLogo.png";
import TokenIcon from "../../assets/images/token.png";
import ActionKeyIcon from "../../assets/images/actionKey.png";
import DocIcon from "../../assets/images/textSnippet.png";
import fetchProviderList from "../../services/chat/providerListServices.tsx";
import { SectionChat } from "../../model/SectionChat.ts";
import { ProviderList } from "../../model/ProviderListResponse.tsx"
import { useNavigate, useParams } from "react-router-dom";
import RecommentIdPrompt from "../../services/prompt/RecommentIdPrompt.tsx";
import { Client } from "@stomp/stompjs";
import { loadTokens } from "../../services/authentication/LoadToken.tsx";
import { MoreHorizontal } from 'lucide-react';
import Dropdown from "../../components/DropdownLogo.tsx";
import {Alert, Snackbar} from "@mui/material";
import FetchChatHistory from "../../services/chat/FetchChatSections.tsx";
import { brokerURL } from  "../../utils/config.ts"

const Sidebar: React.FC = () => {
    const navigate = useNavigate();
    const {  id,PageName } = useParams<{ id?: string; PageName?: string }>();
    const [sections, setSections] = useState<SectionChat[]>([]);
    const [provider, setProvider] = useState<ProviderList[]>([]);
    const [groupedSections, setGroupedSections] = useState<Record<string, SectionChat[]>>({});
    const [tokenLimit, setTokenLimit] = useState<number | null>(null);
    const [tokenUsage, setTokenUsage] = useState<number | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
    const [sectionId, setSectionId] = useState<string | null>(null);
    const [animatedChatName, setAnimatedChatName] = useState<string | null>(null);
    const [displayedChatName, setDisplayedChatName] = useState<string>("");
    const [chatName,setChatName] = useState<string | null>(null);
    const accessToken = localStorage.getItem("accessToken");
    const [hoveredChatId, setHoveredChatId] = useState<string | null>(null);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        // เพิ่ม event listener สำหรับการคลิก
        document.addEventListener("mousedown", handleClickOutside);

        // ลบ event listener เมื่อ component ถูก unmount
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);
    const toggleDropdown = (chatId: string) => {
        setOpenDropdownId(openDropdownId === chatId ? null : chatId);
    };

    const sendMessaeFetch = async () => {
        const res = await RecommentIdPrompt();
        console.log("Category List is :", res);

    }
    const alertFuntion = (message: string,type:"error" | "warning" | "info" | "success") => {
        setAlertMessage(message);
        setTypeAlert(type);
        setAlertOpen(true);
    }
    useEffect(() => {
        if (animatedChatName && typeof animatedChatName === "string") {
            console.log("animatedChatName exists:", animatedChatName);

            let index = 0;
            setDisplayedChatName("");

            const interval = setInterval(() => {
                if (index < animatedChatName.length) {
                    setDisplayedChatName((prev) => prev + animatedChatName.charAt(index));
                    index++;
                } else {
                    clearInterval(interval);
                }
            }, 300);

            return () => clearInterval(interval);
        }
    }, [animatedChatName]);


    useEffect(() => {
        setIsOpen(false);
    }, [id,PageName]);

    useEffect(() => {
        fetchChatSections();
        if (id != null || id != undefined) {
            console.log("ID in Sidebar Change :", id);
            setSelectedChatId(id);
            FetchToken();
    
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
    
                    stompClient.subscribe(`/topic/${id}/chat-name`, (message) => {
                        try {
                            console.log("Received chat name:", message.body);
                            const messageContent = JSON.parse(message.body);
    
                            if (messageContent.content) {
                                const newChatName = messageContent.content;
    
                                setSections((prevSections) =>
                                    prevSections.map((section) =>
                                        section.chatId === id
                                            ? { ...section, chatName: newChatName }
                                            : section
                                    )
                                );
                                setAnimatedChatName(newChatName);
    
                                setTimeout(() => {
                                    setAnimatedChatName(null);
                                }, 2000);
                                console.log("Chat name updated:", id, newChatName);
                            }
                        } catch (error) {
                            console.error("Error parsing message:", error);
                        }
                    });
    
                    stompClient.subscribe(`/topic/${id}/token-usage`, (message) => {
                        try {
                            const tokenContent = JSON.parse(message.body);
                            console.log("Received token:", tokenContent.content);
    
                            if (tokenContent.content) {
                                setTokenUsage(tokenContent.content);
                            }
                        } catch (error) {
                            console.error("Error parsing token message:", error);
                        }
                    });
                },
                onStompError: (frame) => {
                    console.error("STOMP Error:", frame);
                },
                onWebSocketError: () => {
                    retryCount++;
                    console.warn(`STOMP connection failed. Retrying ${retryCount}/${MAX_RETRIES}...`);
                    if (retryCount >= MAX_RETRIES) {
                        console.error("connection failed after max retries. Please refresh the page.");
                        setAlertMessage("Connection failed. Please refresh the page.");
                        setTypeAlert("warning");
                        setAlertOpen(true);
                        stompClient.deactivate();
                    }
                }
            });
    
            stompClient.activate();
    
            return () => {
                if (stompClient.connected) {
                    stompClient.deactivate();
                    console.log("STOMP Client deactivated.");
                }
            };
        }
    }, [id]);
    


    const fetchProvider = async () => {
        const providers = await fetchProviderList();
        if (providers) {
            setProvider(providers);
            console.log("ProviderList is ", providers);

            providers.forEach((item) => {
                localStorage.setItem(
                    `logo_${item.chatModelGroupId}`,
                    item.logoImage
                );
            });
        }
    };

    const fetchChatSections = async () => {
        const sectionData = await FetchChatHistory();
        if (sectionData && sectionData.length > 0) {
            setSections(sectionData);
            console.log("Section List:", sectionData);
        } else {
            console.error("Failed to fetch chat sections or no sections available");
        }

    };

    useEffect(() => {
        const handleResize = () => {
            const screenWidth = window.innerWidth;

            if (screenWidth >= 1024) {
                setIsSidebarOpen(true);
            } else if (screenWidth > 768 && screenWidth < 1024) {
                setIsSidebarOpen(false);
            } else {
                setIsSidebarOpen(false);
            }

        };
        handleResize();

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    const FetchToken = async () => {
        const tokenData = await loadTokens();
        if (tokenData) {
            console.log("Token Data:", tokenData);
            setTokenLimit(tokenData.tokenLimit);
            setTokenUsage(tokenData.tokenUsage);
            console.log("Token Usage:", tokenData.tokenUsage);

        } else {
            console.error("Failed to load tokens");
        }
    }

    useEffect(() => {
        console.log("loadToken");
        FetchToken();
        fetchChatSections();
        fetchProvider();
    }, []);

    useEffect(() => {
        if (sections.length > 0) {
            const grouped = sections.reduce((acc: Record<string, SectionChat[]>, section: SectionChat) => {
                const sectionDate = new Date(section.createDate);
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(today.getDate() - 1);

                const oneWeekAgo = new Date(today);
                oneWeekAgo.setDate(today.getDate() - 7);

                const oneMonthAgo = new Date(today);
                oneMonthAgo.setMonth(today.getMonth() - 1);

                let dateKey = '';

                if (sectionDate.toDateString() === today.toDateString()) {
                    dateKey = 'Today';
                } else if (sectionDate.toDateString() === yesterday.toDateString()) {
                    dateKey = 'Yesterday';
                } else if (sectionDate >= oneWeekAgo) {
                    dateKey = 'Within 1 week';
                } else if (sectionDate > oneMonthAgo) {
                    dateKey = 'Within 1 month';
                } else {
                    dateKey = 'More than 1 month ago';
                }

                if (!acc[dateKey]) {
                    acc[dateKey] = [];
                }

                acc[dateKey].push(section);
                return acc;
            }, {});

            const sortedKeys = [
                'Today',
                'Yesterday',
                'Within 1 week',
                'Within 1 month',
                'More than 1 month ago',
            ];

            const sortedGrouped: Record<string, SectionChat[]> = {};
            sortedKeys.forEach((key) => {
                if (grouped[key]) {
                    grouped[key].sort((a, b) => new Date(b.createDate).getTime() - new Date(a.createDate).getTime());
                    sortedGrouped[key] = grouped[key];
                }
            });

            setGroupedSections(sortedGrouped);
        }
    }, [sections]);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const openPopup = () => {
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setIsPopupOpen(false);
    };

    const handleBrandSelection = (brandId: number) => {
        setSelectedChatId(null);
        sendMessaeFetch();
        console.log("Selected brand:", brandId);
        navigate("/home/" + brandId);
        closePopup();
    };

    const showSection = (chatId: string) => {
        console.log(`Section clicked: ${chatId}`);
        setSelectedChatId(chatId);
        navigate("/chat/" + chatId);
    };

    const showPage = (page: string) => {
        setSelectedChatId(null);
        if (page == "setting") {
            if (localStorage.getItem("role") === "SUPER_ADMIN") {
                page = "admin";
                navigate("/" + page + "/user");
            }
        }
        console.log(`Page clicked: ${page}`);
        navigate("/" + page + "/user");
    };

    return (
        <div className={`flex h-full 
            ${isSidebarOpen ? "w-82  lg:w-80 xl:w-80 2xl:w-[22rem] dark:bg-dark-primary bg-gray-100 " : ""} 
            `}>
            <aside
                className={`z-20 fixed dark:bg-dark-background  top-0 left-0 h-full w-80 lg:w-80 xl:w-80 sm:w-80 bg-white text-black shadow-lg transform transition-transform duration-300 flex flex-col justify-between gap-3
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} `}
            >
                <div className="px-4 py-2 hidden sm:block">
                    <div className="flex items-center gap-4  "
                         onClick={() => handleBrandSelection(0)}
                    >
                        <h1 className="text-[32px] font-bold dark:text-dark-text text-black font-sans hover:text-blue-600 cursor-pointer dark:hover:text-dark-prior">Prior
                            Chat</h1>

                        <img
                            src={UserIcon}
                            alt="User Icon"
                            className="w-8 h-8 rounded-full dark:bg-dark-text"
                        />
                    </div>
                    <div className="mt-2 flex items-center dark:text-dark-text gap-2 py-1">
                        <img
                            src={TokenIcon}
                            alt="Token Icon"
                            className="w-8 h-8"
                        />
                        <span>{tokenUsage !== null ? tokenUsage.toLocaleString() : "Loading..."}/{tokenLimit !== null ? tokenLimit.toLocaleString() : "Loading..."}</span>
                    </div>
                </div>
                <hr className=" border-gray-700 dark:border-dark-text hidden sm:block"/>
                <div className="mt-4 space-y-2">
                    <div className="flex items-center px-6">
                        <button
                            className="w-full p-4 text-left font-semibold hover:bg-dark-prior bg-gray-400 text-white text-center dark:bg-dark-primary dark:hover:bg-dark-prior rounded-[8px] hover:text-black"
                            onClick={openPopup}
                        >
                            New Chat

                        </button>
                    </div>

                    <div className="flex items-center px-4 py-2 ">

                        <button
                            className={` dark:hover:bg-dark-primary dark:text-dark-text w-52 rounded-lg   ${PageName == "explore-prompt" ? "bg-dark-primary text-dark-text hover:bg-dark-secondary" : "hover:bg-dark-primary hover:text-dark-text"}`}
                            onClick={() => showPage("explore-prompt")}
                        >
                            <div className="flex items-center px-6 py-1">
                                <img
                                    src={ActionKeyIcon}
                                    alt="Action Icon"
                                    className="w-5 h-5 mr-3"
                                />
                                <span>Explore Prompt</span>
                            </div>
                        </button>
                    </div>

                    <div className="flex items-center px-4 py-2 ">
                        <button
                            className={`w-52 dark:hover:bg-dark-primary dark:text-dark-text rounded-lg ${PageName == "my-prompt" ? "bg-dark-primary text-dark-text hover:bg-dark-secondary" : "hover:bg-dark-primary hover:text-dark-text"}`}
                            onClick={() => showPage("my-prompt")}
                        >
                            <div className="flex items-center px-6 py-1">
                                <img
                                    src={DocIcon}
                                    alt="Doc Icon"
                                    className="w-5 h-5 mr-3"
                                />
                                <span>My Prompt</span>
                            </div>
                        </button>
                    </div>
                </div>

                <hr className="my-4 border-gray-700 dark:border-dark-text"/>
                <div
                    className="flex items-start justify-start px-10 py-2 w-50 h-full flex-grow overflow-x-hidden overflow-y-auto relative "
                >
                    <div className="space-y-4 w-full">
                        <div className="flex items-center justify-center w-full h-full">
                            {Object.keys(groupedSections).length === 0 ? (
                                <p className="text-xl text-gray-500">No chat Here</p>
                            ) : (
                                <div className="space-y-4 w-full">
                                    {Object.keys(groupedSections).map((key) => (
                                        <div key={key}>
                                            <div className="justify-start ml-0">
                                                <p className="text-black dark:text-dark-text font-bold text-xl text-left">{key}</p>
                                            </div>

                                            {groupedSections[key].map((section: SectionChat) => (
                                                <div
                                                    key={section.chatId}
                                                    className={`relative text-black cursor-pointer p-3 rounded-lg flex items-center transition duration-300 w-64 ease-in-out transform ${
                                                        selectedChatId === section.chatId
                                                            ? 'bg-dark-prior scale-105 hover:bg-dark-secondary'
                                                            : 'hover:bg-dark-prior hover:scale-105 dark:text-dark-text dark:hover:text-dark-background'
                                                    }`}
                                                    onMouseEnter={() => setHoveredChatId(section.chatId)}
                                                    onMouseLeave={() => setHoveredChatId(null)}
                                                    onClick={() => showSection(section.chatId)}
                                                    title={section.chatName}
                                                >
                                                    <p className="w-9/12 mr-2 text-lg font-medium truncate">
                                                        {selectedChatId === section.chatId && animatedChatName
                                                            ? displayedChatName
                                                            : section.chatName}
                                                    </p>

                                                    <div className="ml-auto relative flex items-center">
                                                        {hoveredChatId === section.chatId ? (
                                                            <button
                                                                ref={buttonRef}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleDropdown(section.chatId);
                                                                    setIsOpen(!isOpen)
                                                                    setChatName(section.chatName);
                                                                    setSectionId(section.chatId);
                                                                }}
                                                                className="p-1"
                                                            >
                                                                <MoreHorizontal
                                                                    className="w-6 h-6 text-gray-600 hover:text-black"/>
                                                            </button>
                                                        ) : (
                                                            <img
                                                                src={localStorage.getItem(`logo_${section.providerId}`) || ""}
                                                                alt="logo"
                                                                className="w-8 h-8 rounded-full object-contain shadow-md"
                                                            />
                                                        )}

                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>


                <div className="px-4 py-4">
                <button
                        className={`flex items-center w-full px-4 py-2 dark:bg-dark-primary  rounded-lg   hover:bg-dark-prior  
                        ${PageName == "setting" || PageName == "admin" ? 
                            "  hover:bg-dark-prior bg-dark-prior text-dark-background hover:text-dark-background dark:text-dark-background dark:bg-dark-prior dark:hover:bg-dark-prior" 
                            : "dark:text-dark-text dark:hover:bg-dark-secondary bg-gray-400"}`}
                        onClick={() => showPage("setting")}
                    >
                        <img
                            src={GearIcon}
                            alt="Gear Icon"
                            className="w-5 h-5 mr-3 "
                        />
                        <span>Settings</span>
                    </button>
                </div>
            </aside>
            {isPopupOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[999] dark:bg-black dark:bg-opacity-90"
                    onClick={closePopup}
                >
                    <div
                        className="bg-white rounded-lg p-6 w-[90%] max-w-md flex flex-col items-center space-y-4 dark:bg-dark-background"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-lg font-bold mb-4 dark:text-dark-text">Select a provider</h2>
                        <div className="flex justify-between gap-6">
                            {provider.map((item) => (
                                <button
                                    key={item.chatModelGroupId}
                                    className="flex flex-col items-center space-y-2 hover:bg-gray-200 dark:hover:bg-dark-prior dark:text-dark-text dark:hover:text-dark-background"
                                    onClick={() => handleBrandSelection(item.chatModelGroupId)}
                                >
                                    <img
                                        src={item.logoImage}
                                        alt={item.aiGroupName}
                                        className="w-16 h-16 object-contain rounded-md"
                                    />

                                    <span>{item.aiGroupName}</span>
                                </button>
                            ))}
                        </div>
                        <button
                            className="mt-6 px-4 py-2 bg-gray-700 text-white rounded-md dark:bg-dark-prior dark:text-dark-background dark:hover:bg-dark-secondary hover:bg-red-500"
                            onClick={closePopup}
                        >
                            Cancel
                        </button>
                    </div>

                </div>
            )}
            <button
                className={`fixed top-1/2 left-${isSidebarOpen ? "64" : "0"} z-50 transform -translate-y-1/2 p-2 rounded-r-md bg-gray-800 text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-500 `}
                onClick={toggleSidebar}
            >
                {isSidebarOpen ? "⮜" : "⮞"}
            </button>
            {sectionId && chatName&&
                <Dropdown isOpen={isOpen} anchorRef={buttonRef} onClose={() => setIsOpen(false)} chatId={sectionId} chatName={chatName} reSection={fetchChatSections} alertFunction={alertFuntion} />
            }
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

export default Sidebar;
