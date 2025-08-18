import React, { useState, useEffect } from 'react';
import Tabs from './components/Tabs.tsx';
import PromptCard from './components/PromptCard.tsx';
import SearchBar from './components/SearchBar.tsx';
import PromptInfoList, { Prompt } from '../../../services/prompt/PromptList.tsx';

const ExplorePrompt: React.FC = () => {
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);


    useEffect(() => {
        fetchPrompts();
    }, []);
    const fetchPrompts = async () => {
        try {
            const data = await PromptInfoList(true);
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

    const handleSearch = (query: string) => {
        const lowerCaseQuery = query.toLowerCase();
        const results = prompts.filter((prompt) =>
            prompt.promptName.toLowerCase().includes(lowerCaseQuery) &&
            (selectedCategory ? prompt.categoryId === selectedCategory : true)
        );
        setFilteredPrompts(results);
    };

    const handleCategoryChange =async (categoryId: string | null) => {
       await fetchPrompts();
        setSelectedCategory(categoryId);

        const results = prompts.filter(
            (prompt) =>
                (categoryId ? prompt.categoryId === categoryId : true) &&
                prompt.promptName.toLowerCase().includes('')
        );

        setFilteredPrompts(results);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center pr-4 dark:bg-dark-primary">
            <div className="flex flex-col items-center justify-start p-4">
                <h1 className="text-[32px] font-bold text-black mb-6 dark:text-dark-text">Explore Prompt</h1>
                <div
                    className="w-[300px] h-[460px]
                    sm:w-[600px] sm:h-[600px] max-w-4xl bg-white shadow-lg rounded-lg p-6 dark:bg-dark-background"
                >
                    <div className="p-4">
                        <SearchBar onSearch={handleSearch}/>
                    </div>
                    <Tabs onCategoryChange={handleCategoryChange}/>

                    <div
                        className="p-4"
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
                                        <PromptCard key={prompt.promptId} {...prompt} />
                                    ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-500">No results found.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExplorePrompt;
