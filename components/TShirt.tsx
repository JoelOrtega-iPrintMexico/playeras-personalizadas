import React, { useRef, useMemo } from 'react';
import { useSnapshot } from 'valtio';
// Fix: Import types for @react-three/fiber JSX elements to manually extend JSX.IntrinsicElements
// Fix: Correctly import `ThreeElements` type from '@react-three/fiber' as component prop types like `GroupProps` are not directly exported.
import { useFrame, type ThreeElements } from '@react-three/fiber';
import { useGLTF, Decal, useTexture, PivotControls } from '@react-three/drei';
import * as THREE from 'three';
import state from '../store/index';

// Fix: Manually extend JSX namespace for @react-three/fiber components to resolve TypeScript errors.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: ThreeElements['group'];
      mesh: ThreeElements['mesh'];
      meshStandardMaterial: ThreeElements['meshStandardMaterial'];
      boxGeometry: ThreeElements['boxGeometry'];
      meshBasicMaterial: ThreeElements['meshBasicMaterial'];
    }
  }
}

const DraggableDecal: React.FC = () => {
    const snap = useSnapshot(state);
    const decalMeshRef = useRef<THREE.Mesh>(null!);

    const handleDrag = (matrix: THREE.Matrix4) => {
        const position = new THREE.Vector3();
        const quaternion = new THREE.Quaternion();
        const scale = new THREE.Vector3();
        matrix.decompose(position, quaternion, scale);
        
        const euler = new THREE.Euler().setFromQuaternion(quaternion);
        
        state.decalPosition = position.toArray() as [number, number, number];
        state.decalRotation = [euler.x, euler.y, euler.z];
        state.decalScale = scale.x; // Assuming uniform scale
    };

    const matrix = useMemo(() => {
        const position = new THREE.Vector3(...snap.decalPosition);
        const euler = new THREE.Euler(...snap.decalRotation);
        const quaternion = new THREE.Quaternion().setFromEuler(euler);
        const scale = new THREE.Vector3(snap.decalScale, snap.decalScale, snap.decalScale);
        return new THREE.Matrix4().compose(position, quaternion, scale);
    }, [snap.decalPosition, snap.decalRotation, snap.decalScale]);

    return (
        <PivotControls
            anchor={[0, 0, 0]}
            depthTest={false}
            onDrag={handleDrag}
            matrix={matrix}
            lineWidth={2}
            visible={!!snap.decal}
            activeAxes={[true, true, false]} // Disable Z-axis movement for decals
        >
            {/* Invisible mesh for the gizmo to attach to */}
            <mesh ref={decalMeshRef}>
                <boxGeometry args={[1, 1, 0.001]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
        </PivotControls>
    );
}

export const TShirt: React.FC = () => {
  const snap = useSnapshot(state);
  const { nodes, materials } = useGLTF('https://cdn.shopify.com/3d/models/a6bc29149af68f8a/t-shirt.glb');
  const decalTexture = useTexture(snap.decal);

  const groupRef = useRef<THREE.Group>(null!);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.25;
    }
  });

  // Find the main mesh and material robustly from the loaded GLTF scene.
  const { tShirtMesh, tShirtMaterial } = useMemo(() => {
    let mesh: THREE.Mesh | null = null;
    for (const nodeKey in nodes) {
      // Find the first SkinnedMesh or Mesh in the scene
      if (nodes[nodeKey].type === 'SkinnedMesh' || nodes[nodeKey].type === 'Mesh') {
        mesh = nodes[nodeKey] as THREE.Mesh;
        break; // Stop after finding the first one
      }
    }

    let material: THREE.Material | null = null;
    // Try to find the material by its expected name, otherwise fall back to the first one.
    if(materials.lambert1) {
        material = materials.lambert1;
    } else if (Object.keys(materials).length > 0) {
        material = materials[Object.keys(materials)[0]];
    }

    return { tShirtMesh: mesh, tShirtMaterial: material };
  }, [nodes, materials]);

  // If the model hasn't loaded or contains no mesh/material, render nothing.
  if (!tShirtMesh || !tShirtMaterial) {
    return null;
  }

  return (
    <group ref={groupRef}>
      <mesh
        castShadow
        receiveShadow
        geometry={tShirtMesh.geometry}
        material={tShirtMaterial}
        material-roughness={1}
        dispose={null}
      >
        <meshStandardMaterial 
            color={snap.color} 
            roughness={0.6}
            metalness={0.1}
        />
        {snap.decal && (
          <Decal
            position={[...snap.decalPosition]}
            rotation={[...snap.decalRotation]}
            scale={snap.decalScale}
            map={decalTexture}
          />
        )}
      </mesh>
      <DraggableDecal />
    </group>
  );
};
