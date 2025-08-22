import React from 'react';
import '../index.css';
// import { RootRoute } from './route/root-route';

const App: React.FC = () => {
  return (
      <div className="p-6">
        <h1 className="text-4xl font-bold text-blue-600 underline">
          Hello TailwindCSS 🎉
        </h1>

        {/* ปุ่ม */}
        <div className="flex gap-4 mt-6">
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            ปุ่มสีฟ้า
          </button>
          <button className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
            ปุ่มสีเขียว
          </button>
          <button className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
            ปุ่มสีแดง
          </button>
        </div>

        {/* การ์ด */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="p-6 bg-white shadow rounded-xl text-center">
            <h2 className="text-xl font-semibold text-gray-800">การ์ด 1</h2>
            <p className="text-gray-600">ทดสอบการ์ดใน TailwindCSS</p>
          </div>
          <div className="p-6 bg-white shadow rounded-xl text-center">
            <h2 className="text-xl font-semibold text-gray-800">การ์ด 2</h2>
            <p className="text-gray-600">ลองปรับสี ขนาด ขอบ</p>
          </div>
          <div className="p-6 bg-white shadow rounded-xl text-center">
            <h2 className="text-xl font-semibold text-gray-800">การ์ด 3</h2>
            <p className="text-gray-600">เล่นกับ flex / grid ได้เลย</p>
          </div>
        </div>
      </div>
  );
};

export default App;
