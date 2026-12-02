import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei'
import Hes7Model from './Hes7Model'

export default function App() {
  const [autoRotate, setAutoRotate] = useState(true)

  return (
    <div className="app">
      <div className="chrome">
        <div className="chrome__top">
          <header className="brand">
            <p className="brand__eyebrow">TostaMel · Visor de producto</p>
            <h1 className="brand__title">Konsung HES-7</h1>
            <p className="brand__caption">
              Monitor paciente multiparamétrico. Orbita y acerca el modelo 3D
              procedural con detalle de puertos, botones y módulo posterior.
            </p>
          </header>
          <div className="controls">
            <button
              type="button"
              className="btn"
              aria-pressed={autoRotate}
              onClick={() => setAutoRotate((v) => !v)}
            >
              {autoRotate ? 'Pausar rotación' : 'Rotación automática'}
            </button>
          </div>
        </div>
        <div className="chrome__bottom">
          <p className="hint">Arrastrá para orbitar · rueda o pellizco para zoom</p>
          <div className="legend" aria-hidden>
            <span className="swatch" style={{ background: '#d4d2ce' }} />
            <span>ECG</span>
            <span className="swatch" style={{ background: '#2f7fd4' }} />
            <span>SpO2</span>
            <span className="swatch" style={{ background: '#2f9e4f' }} />
            <span>NIBP</span>
            <span className="swatch" style={{ background: '#9a4a2e' }} />
            <span>T1</span>
          </div>
        </div>
      </div>

      <div className="canvas-wrap">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [2.8, 1.4, 3.6], fov: 35, near: 0.1, far: 40 }}
          gl={{ antialias: true, toneMappingExposure: 1.05 }}
        >
          <color attach="background" args={['#1a1d22']} />
          <ambientLight intensity={0.45} />
          <directionalLight
            castShadow
            position={[4, 6, 3]}
            intensity={1.35}
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0002}
          />
          <directionalLight position={[-3, 2, -2]} intensity={0.35} color="#b8c4d4" />
          <spotLight position={[0, 5, 2]} intensity={0.4} angle={0.5} penumbra={0.8} />

          <Suspense fallback={null}>
            <Hes7Model />
            <ContactShadows
              position={[0, -0.72, 0]}
              opacity={0.55}
              scale={8}
              blur={2.4}
              far={4}
            />
            <Environment preset="warehouse" environmentIntensity={0.45} />
          </Suspense>

          <OrbitControls
            makeDefault
            autoRotate={autoRotate}
            autoRotateSpeed={0.7}
            enableDamping
            dampingFactor={0.08}
            minDistance={2.2}
            maxDistance={9}
            minPolarAngle={0.25}
            maxPolarAngle={Math.PI / 2 + 0.15}
            target={[0, 0.1, 0]}
          />
        </Canvas>
      </div>
    </div>
  )
}
