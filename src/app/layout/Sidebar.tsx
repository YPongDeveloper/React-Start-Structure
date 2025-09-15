import React from "react";
import { Home, Pill, Bed, User } from "lucide-react"; // ใช้ icon จาก lucide-react

const Sidebar: React.FC = () => {
    return (
        <div className="h-screen w-[12%] bg-gray-50 flex flex-col justify-between items-center py-6 border-r border-gray-200">
            {/* โลโก้ */}
            <div className="text-blue-700 font-bold text-lg">Logo</div>

            {/* เมนู */}
            <div className="flex flex-col space-y-6 gap-32">
                <button className="p-3 hover:bg-blue-100 rounded-xl">
                    <Home size={32} />
                </button>
                <button className="p-3 hover:bg-blue-100 rounded-xl">
                    <Pill size={32} />
                </button>
                <button className="p-3 hover:bg-blue-100 rounded-xl">
                    <Bed size={32} />
                </button>
            </div>

            {/* โปรไฟล์ */}
            <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                <User size={28} />
            </div>
        </div>
    );
};

export default Sidebar;
