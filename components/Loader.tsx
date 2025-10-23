import React from 'react';
import { Html } from '@react-three/drei';

const Loader: React.FC = () => {
  return (
    <Html center>
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-violet-400"></div>
        <p className="text-white text-lg mt-4 font-semibold">Loading Customizer...</p>
        <p className="text-gray-300 text-sm mt-1">Please wait a moment.</p>
      </div>
    </Html>
  );
};

export default Loader;
