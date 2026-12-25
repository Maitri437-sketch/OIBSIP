import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box, Image as ImageIcon, RotateCw } from 'lucide-react';
import PizzaModel from './PizzaModel';
import PizzaFallback3D from './PizzaFallback3D';
import SceneErrorBoundary from './SceneErrorBoundary';

function detectWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Interactive 3D Hero Stage with automatic WebGL detection, error boundary,
 * and a user toggle between the live Three.js model and studio photography.
 */
const PizzaScene = () => {
  const [webglReady, setWebglReady] = useState(true);
  const [mode, setMode] = useState('3d');

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  const show3D = webglReady && mode === '3d';

  return (
    <div className="relative h-[340px] w-full sm:h-[430px] lg:h-[510px]">
      {/* Ambient background glow behind pizza */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-gradient-to-tr from-ember-600/25 via-tomato-600/15 to-amber-300/10 blur-[80px] sm:h-96 sm:w-96" />
      </div>

      <SceneErrorBoundary>
        {show3D ? (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 3.3, 5.4], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          >
            {/* Studio three-point lighting (100% offline, zero external HDR fetches) */}
            <ambientLight intensity={0.62} color="#fff4e4" />
            <hemisphereLight args={['#ffe4c4', '#26140c', 0.85]} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={2.1}
              color="#fff2dc"
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <pointLight position={[-4.5, 2.5, -2]} intensity={1.6} color="#f97316" />
            <pointLight position={[4, -1.5, -3.5]} intensity={1.1} color="#ef4444" />

            <Suspense fallback={null}>
              <PizzaModel />
            </Suspense>

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 2.25}
              autoRotate={false}
              dampingFactor={0.07}
            />
          </Canvas>
        ) : (
          <PizzaFallback3D
            caption={webglReady ? 'Move cursor to tilt studio view' : 'WebGL unavailable — Studio 3D view'}
          />
        )}
      </SceneErrorBoundary>

      {/* Interactive control pill */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full glass-panel p-1 sm:bottom-5">
        {webglReady && (
          <button
            type="button"
            onClick={() => setMode('3d')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === '3d'
                ? 'bg-ember-gradient text-cream-50 shadow-ember'
                : 'text-cream-300 hover:text-cream-50'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            Live 3D
          </button>
        )}
        <button
          type="button"
          onClick={() => setMode('photo')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            mode === 'photo' || !webglReady
              ? 'bg-ember-gradient text-cream-50 shadow-ember'
              : 'text-cream-300 hover:text-cream-50'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Studio View
        </button>
      </div>

      {show3D && (
        <div className="pointer-events-none absolute right-2 top-3 hidden items-center gap-1.5 rounded-full glass-pill px-3 py-1.5 text-[11px] font-medium text-cream-300 sm:flex">
          <RotateCw className="h-3 w-3 text-ember-400" />
          Drag to rotate 360°
        </div>
      )}
    </div>
  );
};

export default PizzaScene;
