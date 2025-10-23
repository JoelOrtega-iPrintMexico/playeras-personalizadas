
import React from 'react';
import { useSnapshot } from 'valtio';
import { HexColorPicker } from 'react-colorful';
import state from '../store/index';

const UI: React.FC = () => {
  const snap = useSnapshot(state);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === 'string') {
          state.decal = event.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-6">
      <div className="w-56 p-4 bg-black bg-opacity-60 rounded-xl shadow-2xl backdrop-blur-md border border-gray-700">
        <h3 className="text-white text-lg font-semibold mb-3 text-center">T-Shirt Color</h3>
        <HexColorPicker
          className="!w-full !h-36"
          color={snap.color}
          onChange={(newColor) => (state.color = newColor)}
        />
      </div>

      <div className="p-4 bg-black bg-opacity-60 rounded-xl shadow-2xl backdrop-blur-md border border-gray-700 text-white">
        <h3 className="text-lg font-semibold mb-3 text-center">Upload Logo</h3>
        <input
          type="file"
          id="decal-upload"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-200 file:text-violet-700 hover:file:bg-violet-300 cursor-pointer"
        />
      </div>
    </div>
  );
};

export default UI;
