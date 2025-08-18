import React, { useState } from 'react';
import { FiSearch, FiX } from "react-icons/fi";

interface SearchBarProps {
    onSearch: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [query, setQuery] = useState('');

    const handleSearch = () => {
        onSearch(query.trim());
    };

    const handleClear = () => {
        setQuery('');
        onSearch('');
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="flex items-center w-full max-w-lg bg-white rounded-lg shadow-md px-2">
            <FiSearch className="text-gray-500 mx-2 text-lg" />
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search by title..."
                className="w-full p-2 text-sm bg-transparent focus:outline-none"
            />
            {query && (
                <button
                    onClick={handleClear}
                    className="text-gray-500 hover:text-red-500 transition"
                >
                    <FiX className="text-lg mx-2" />
                </button>
            )}
            <button
                onClick={handleSearch}
                className="px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-r-lg hover:bg-green-600 transition"
            >
                Search
            </button>
        </div>
    );
};

export default SearchBar;
