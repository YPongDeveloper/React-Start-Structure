import React, { useState } from 'react';
import { FiSearch, FiX } from "react-icons/fi";

interface SearchBarProps {
    onSearch: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [query, setQuery] = useState('');

    const handleClear = () => {
        setQuery('');
        onSearch('');
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);
        onSearch(value.trim());  // เรียกค้นหาทันทีเมื่อมีการเปลี่ยนแปลง
    };

    return (
        <div className="flex items-center w-full max-w-lg bg-white rounded-lg shadow-md dark:bg-dark-primary">
            <FiSearch className="text-gray-500 mx-2 text-lg dark:text-dark-text" />
            <input
                type="text"
                value={query}
                onChange={handleChange}  // เรียกค้นหาทุกครั้งที่มีการเปลี่ยนแปลง
                placeholder="Search by title..."
                className="w-full p-2 text-sm bg-transparent dark:text-dark-text focus:outline-none"
            />
            {query && (
                <button
                    onClick={handleClear}
                    className="text-gray-500 hover:text-red-500 transition dark:text-dark-text dark:hover:text-red-500"
                >
                    <FiX className="text-lg mx-2" />
                </button>
            )}
        </div>
    );
};

export default SearchBar;
