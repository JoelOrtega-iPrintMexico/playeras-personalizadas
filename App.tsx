import React, { Suspense } from 'react';
// Fix: Import types for @react-three/fiber JSX elements to manually extend JSX.IntrinsicElements
// Fix: Correctly import `ThreeElements` type from '@react-three/fiber' as component prop types like `AmbientLightProps` are not directly exported.
import { Canvas, type ThreeElements } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF } from '@react-three/drei';
import { TShirt } from './components/TShirt';
import UI from './components/UI';
import Loader from './components/Loader';

// Fix: Manually extend JSX namespace for @react-three/fiber components to resolve TypeScript errors.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: ThreeElements['ambientLight'];
      directionalLight: ThreeElements['directionalLight'];
    }
  }
}

const App: React.FC = () => {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black">
      <UI />
      
      <video
        key="background-video"
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
        src="https://cdn.shopify.com/videos/c/o/v/0e1001a04b404c5c89a7c2824773c99d.mp4"
      />
      
      <Canvas
        shadows
        camera={{ position: [0, 0, 1.2], fov: 45 }}
        gl={{ preserveDrawingBuffer: true }}
        className="w-full h-full z-1"
      >
        <ambientLight intensity={0.5} />
        <directionalLight
            intensity={1.0}
            position={[5, 5, 10]}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
        />
        
        <Suspense fallback={<Loader />}>
            <TShirt />
            <Environment preset="city" />
        </Suspense>
        
        <OrbitControls 
            minDistance={0.5} 
            maxDistance={2.5} 
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
    </main>
  );
};

// Preload the model for faster initial load
useGLTF.preload('https://cdn.shopify.com/3d/models/a6bc29149af68f8a/t-shirt.glb');

export default App;
