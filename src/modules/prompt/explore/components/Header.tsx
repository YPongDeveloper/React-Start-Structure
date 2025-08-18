import React from 'react';

const Header: React.FC = () => {
    return (
        <div className="flex justify-between items-center px-4 py-2 bg-white shadow">
            <input
                type="text"
                placeholder="Search"
                className="w-full max-w-md px-4 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-green-300"
            />
        </div>
    );
};

export default Header;
