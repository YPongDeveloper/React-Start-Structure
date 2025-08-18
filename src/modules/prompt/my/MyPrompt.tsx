import React, { useState, useEffect } from 'react';
import Tabs from './components/Tabs.tsx';
import PromptCard from './components/PromptCard.tsx';
import SearchBar from './components/SearchBar.tsx';
import PromptInfoList, { Prompt } from '../../../services/prompt/PromptList.tsx';
import {Alert, Snackbar} from "@mui/material";

const MyPrompt: React.FC = () => {

    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");

    useEffect(() => {
        fetchPrompts();
    }, []);
    const fetchPrompts = async () => {
        try {
            const data = await PromptInfoList(false);
            if (data) {
                setPrompts(data);
                setFilteredPrompts(data);
            }
        } catch (error) {
            console.error('Error fetching prompts:', error);
        } finally {
            setLoading(false);
        }
    };
    const alertOpenWindow = (messageAlert: string, type: "error" | "warning" | "info" | "success") => {
        setAlertMessage(messageAlert);
        setTypeAlert(type);
        setAlertOpen(true);
    };
    const handleSearch = (query: string) => {
        const lowerCaseQuery = query.toLowerCase();
        const results = prompts.filter((prompt) =>
            prompt.promptName.toLowerCase().includes(lowerCaseQuery) &&
            (selectedCategory ? prompt.categoryId === selectedCategory : true)

        );
        setFilteredPrompts(results);
    };

    const handleCategoryChange = async (categoryId: string | null) => {
        await fetchPrompts();
        setSelectedCategory(categoryId);

        const results = prompts.filter((prompt) => {
            if (categoryId === "favorite") {
                return prompt.isFavorite === "Y";
            }else if(categoryId === "public") {
                return prompt.isPublic === "Y";
            }
            return categoryId ? prompt.categoryId === categoryId : true;
        });

        setFilteredPrompts(results);
    };


    return (
        <div className="min-h-screen bg-gray-100 flex dark:bg-dark-primary items-center justify-center pr-4">
            <div className="flex flex-col items-center justify-start p-4">
                <h1 className="text-[32px] font-bold text-black mb-6 dark:text-dark-text">My Prompt</h1>

                <div
                    className="w-[300px] h-[460px]
                    sm:w-[600px] sm:h-[600px] max-w-4xl bg-white dark:bg-dark-background shadow-lg rounded-lg p-6">
                    <div className="p-4">
                        <SearchBar onSearch={handleSearch}/>
                    </div>
                    <Tabs onCategoryChange={handleCategoryChange}/>

                    <div className="p-4"
                         style={{
                             height: 'calc(100% - 120px)',
                             overflow: 'hidden',
                         }}
                    >
                        {loading ? (
                            <p className="text-center text-gray-500">Loading...</p>
                        ) : filteredPrompts.length > 0 ? (
                            <div
                                className="space-y-4 overflow-y-auto"
                                style={{
                                    maxHeight: '400px',
                                }}
                            >
                                {filteredPrompts
                                    .sort((a, b) => a.promptId - b.promptId)
                                    .map((prompt) => (
                                        <PromptCard key={prompt.promptId} {...prompt} alertFunction={alertOpenWindow} />
                                    ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-500">No results found.</p>
                        )}
                    </div>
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

export default MyPrompt;
