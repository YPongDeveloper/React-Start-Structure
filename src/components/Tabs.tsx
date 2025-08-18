import React from 'react';

const Tabs: React.FC = () => {
    const tabs = ["Top Picks", "Category 1", "Category 2", "Category 3", "Category 4"];

    return (
        <div className="flex space-x-4 px-4 py-2 overflow-x-auto border-b">
            {tabs.map((tab, index) => (
                <button
                    key={index}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-600 focus:text-green-600"
                >
                    {tab}
                </button>
            ))}
        </div>
    );
};

export default Tabs;
