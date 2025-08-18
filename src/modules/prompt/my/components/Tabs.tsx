import React, { useState, useEffect } from 'react';
import CategoryPrompt, { Category } from "../../../../services/prompt/CategoryPrompt.tsx";

interface TabsProps {
    onCategoryChange: (categoryId: string | null) => void;
}

const Tabs: React.FC<TabsProps> = ({ onCategoryChange }) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await CategoryPrompt();
                if (data) {
                    setCategories(data);
                }
            } catch (error) {
                console.error("Error fetching categories:", error);
                setError("Failed to load categories. Please try again later.");
            }
        };

        fetchCategories();
    }, []);

    const handleTabClick = (categoryId: string | null) => {
        setSelectedCategory(categoryId);
        onCategoryChange(categoryId);
    };

    return (
        <div
            className="flex space-x-4 border-b mb-4 dark:text-dark-prior overflow-auto scrollbar-hide hover:scrollbar-show">
            {error ? (
                <p className="text-red-500">{error}</p>
            ) : (
                <>
                    <button
                        className={`py-2 px-4 rounded-lg ${
                            selectedCategory === null
                                ? "bg-blue-500 text-white font-bold dark:bg-dark-prior dark:text-dark-background"
                                : "hover:bg-blue-100 dark:hover:bg-dark-prior dark:hover:text-dark-background"
                        }`}
                        onClick={() => handleTabClick(null)}
                        aria-selected={selectedCategory === null}
                    >
                        All
                    </button>

                    {categories.map((category) => (
                        <button
                            key={category.categoryId}
                            className={`py-2 px-4 rounded-lg ${
                                selectedCategory === category.categoryId
                                    ? "bg-blue-500 text-white font-bold dark:bg-dark-prior dark:text-dark-background"
                                    : "hover:bg-blue-100 dark:hover:bg-dark-prior dark:hover:text-dark-background"
                            }`}
                            onClick={() => handleTabClick(category.categoryId)}
                            aria-selected={selectedCategory === category.categoryId}
                        >
                            {category.categoryId}
                        </button>
                    ))}
                    <button
                        className={`py-2 px-4 rounded-lg ${
                            selectedCategory === "favorite"
                                ? "bg-blue-500 text-white font-bold dark:bg-dark-prior dark:text-dark-background"
                                : "hover:bg-blue-100 dark:hover:bg-dark-prior dark:hover:text-dark-background"
                        }`}
                        onClick={() => handleTabClick("favorite")}
                        aria-selected={selectedCategory === "favorite"}
                    >
                        Favorite
                    </button>
                    <button
                        className={`py-2 px-4 rounded-lg ${
                            selectedCategory === "public"
                                ? "bg-blue-500 text-white font-bold dark:bg-dark-prior dark:text-dark-background"
                                : "hover:bg-blue-100 dark:hover:bg-dark-prior dark:hover:text-dark-background"
                        }`}
                        onClick={() => handleTabClick("public")}
                        aria-selected={selectedCategory === "public"}
                    >
                        Public
                    </button>
                </>
            )}
        </div>
    );
};

export default Tabs;
