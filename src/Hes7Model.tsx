import { useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { frontBezelTexture, topTexture } from './textures'

const WHITE = '#f0f0ee'
const WHITE_DARK = '#e4e4e0'
const GREY = '#2a2c30'
const GREY_MID = '#35383d'
const GREY_DARK = '#1c1e21'
const METAL = '#9aa0a6'

type PortSpec = {
  label: string
  color: string
  y: number
  pinCount: number
  warning?: boolean
  pneumatic?: boolean
}

const LEFT_PORTS: PortSpec[] = [
  { label: 'ECG', color: '#d8d6d2', y: 0.38, pinCount: 12 },
  { label: 'SpO2', color: '#2f7fd4', y: 0.08, pinCount: 10 },
  { label: 'NIBP', color: '#2f9e4f', y: -0.22, pinCount: 0, pneumatic: true, warning: true },
  { label: 'T1', color: '#9a4a2e', y: -0.52, pinCount: 8 },
]

function PortLabel({ label }: { label: string }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 140
    const ctx = c.getContext('2d')!
    // Transparent canvas: only dark silkscreen ink (printed on plastic).
    ctx.clearRect(0, 0, 256, 140)
    const ink = '#2c2c2a'
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.textAlign = 'center'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (label === 'ECG') {
      ctx.beginPath()
      ctx.moveTo(50, 42)
      ctx.lineTo(90, 42)
      ctx.lineTo(105, 18)
      ctx.lineTo(125, 68)
      ctx.lineTo(145, 42)
      ctx.lineTo(206, 42)
      ctx.stroke()
    } else if (label === 'SpO2') {
      ctx.beginPath()
      ctx.ellipse(128, 42, 34, 18, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else if (label === 'NIBP') {
      ctx.beginPath()
      ctx.arc(128, 40, 20, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(128, 40, 8, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.moveTo(128, 12)
      ctx.lineTo(128, 48)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(128, 62, 14, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.font = '700 44px "DM Sans", sans-serif'
    ctx.fillText(label, 128, 122)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.premultiplyAlpha = true
    return t
  }, [label])
  return (
    <mesh
      position={[-0.011, 0.125, 0]}
      rotation={[0, -Math.PI / 2, 0]}
      renderOrder={2}
    >
      <planeGeometry args={[0.26, 0.14]} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.15}
        depthWrite={false}
        roughness={0.62}
        metalness={0.02}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  )
}

type RearMarkKind = 'power' | 'data' | 't2'

/** Silkscreen marks next to rear aux ports (white ink on dark grey). */
function RearPortMark({ kind }: { kind: RearMarkKind }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 256, 256)
    const ink = '#f2f2f0'
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.textAlign = 'center'

    if (kind === 'power') {
      // Compact DC polarity (marks sit ABOVE the horizontal port row)
      ctx.font = '700 36px "DM Sans", sans-serif'
      ctx.fillText('5V 4A', 128, 48)
      ctx.beginPath()
      ctx.arc(128, 140, 36, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(128, 140, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(84, 140)
      ctx.lineTo(68, 140)
      ctx.moveTo(172, 140)
      ctx.lineTo(188, 140)
      ctx.stroke()
      ctx.font = '700 32px "DM Sans", sans-serif'
      ctx.fillText('−', 52, 150)
      ctx.fillText('+', 212, 150)
      ctx.beginPath()
      ctx.moveTo(138, 140)
      ctx.lineTo(200, 140)
      ctx.stroke()
    } else if (kind === 'data') {
      // Circle with bidirectional arrow through center
      ctx.beginPath()
      ctx.arc(128, 128, 36, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(48, 128)
      ctx.lineTo(208, 128)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(48, 128)
      ctx.lineTo(68, 112)
      ctx.moveTo(48, 128)
      ctx.lineTo(68, 144)
      ctx.moveTo(208, 128)
      ctx.lineTo(188, 112)
      ctx.moveTo(208, 128)
      ctx.lineTo(188, 144)
      ctx.stroke()
    } else {
      // Yellow warning + T2 + Type BF (stacked for above-port placement)
      ctx.fillStyle = '#e6c200'
      ctx.strokeStyle = '#111'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(128, 16)
      ctx.lineTo(186, 112)
      ctx.lineTo(70, 112)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#111'
      ctx.font = '800 56px "DM Sans", sans-serif'
      ctx.fillText('!', 128, 96)
      ctx.fillStyle = ink
      ctx.font = '700 40px "DM Sans", sans-serif'
      ctx.fillText('T2', 128, 152)
      ctx.strokeStyle = ink
      ctx.lineWidth = 5
      ctx.strokeRect(94, 168, 68, 56)
      ctx.beginPath()
      ctx.arc(128, 186, 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(121, 194, 14, 16)
      ctx.fillRect(112, 198, 8, 14)
      ctx.fillRect(136, 198, 8, 14)
    }

    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.premultiplyAlpha = true
    return t
  }, [kind])

  // Sit just above each port on the rear face
  return (
    <mesh position={[0, 0.09, -0.012]} rotation={[0, Math.PI, 0]} renderOrder={2}>
      <planeGeometry args={[0.12, 0.12]} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.12}
        depthWrite={false}
        roughness={0.7}
        metalness={0.02}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  )
}

function ClinicalPort({
  color,
  pinCount,
  pneumatic,
  warning,
}: {
  color: string
  pinCount: number
  pneumatic?: boolean
  warning?: boolean
}) {
  const pins = useMemo(() => {
    if (pneumatic || pinCount <= 0) return []
    const arr: [number, number][] = []
    const outer = pinCount > 8 ? Math.ceil(pinCount * 0.55) : pinCount
    const inner = pinCount - outer
    for (let i = 0; i < outer; i++) {
      const a = (i / outer) * Math.PI * 2 - Math.PI / 2
      arr.push([Math.cos(a) * 0.032, Math.sin(a) * 0.032])
    }
    for (let i = 0; i < inner; i++) {
      const a = (i / Math.max(inner, 1)) * Math.PI * 2
      arr.push([Math.cos(a) * 0.014, Math.sin(a) * 0.014])
    }
    return arr
  }, [pinCount, pneumatic])

  // Port faces -X (outward left). Cylinder axis along X.
  return (
    <group>
      {/* flush collar inset into wall */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.078, 0.078, 0.022, 32]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.12} />
      </mesh>
      <mesh position={[-0.006, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.058, 0.055, 0.028, 32]} />
        <meshStandardMaterial color="#121212" roughness={0.85} />
      </mesh>
      {pneumatic ? (
        <mesh position={[-0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.034, 0.04, 24]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.7} />
        </mesh>
      ) : (
        pins.map(([pz, py], i) => (
          <mesh key={i} position={[-0.012, py, pz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.004, 0.004, 0.022, 8]} />
            <meshStandardMaterial color="#d0d4d8" metalness={0.85} roughness={0.22} />
          </mesh>
        ))
      )}
      {warning && (
        <mesh position={[-0.012, -0.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <circleGeometry args={[0.02, 3]} />
          <meshStandardMaterial color="#e6c200" roughness={0.45} />
        </mesh>
      )}
    </group>
  )
}

/** Full right-recess silkscreen strip — faces +X so it stays visible in profile. */
function RightIoLegend() {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    // Tall strip matching the recess (Y up in texture = top of panel)
    c.width = 256
    c.height = 1024
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 256, 1024)

    const ink = '#2a2a28'
    const drawAt = (cy: number, draw: (x: number, y: number) => void) => {
      ctx.save()
      ctx.translate(128, cy)
      draw(0, 0)
      ctx.restore()
    }

    const stroke = (w = 5) => {
      ctx.strokeStyle = ink
      ctx.fillStyle = ink
      ctx.lineWidth = w
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    }

    // Y positions mapped from panel layout (0 = top of texture)
    // Panel local y: 0.40 sim, 0.34 sd, 0.22 usb, 0.10 micro, -0.02 usb, -0.16 eth
    // Texture: top=0 … bottom=1024, panel y 0.48→-0.48 ≈ map
    const yOf = (localY: number) => ((0.48 - localY) / 0.96) * 1024

    // SIM
    drawAt(yOf(0.4), () => {
      stroke(6)
      ctx.beginPath()
      ctx.moveTo(-28, -36)
      ctx.lineTo(8, -36)
      ctx.lineTo(22, -22)
      ctx.lineTo(22, 36)
      ctx.lineTo(-28, 36)
      ctx.closePath()
      ctx.stroke()
      ctx.strokeRect(-16, -8, 24, 28)
      ctx.beginPath()
      ctx.moveTo(-3, -48)
      ctx.lineTo(-3, -36)
      ctx.moveTo(-14, -42)
      ctx.lineTo(-3, -30)
      ctx.lineTo(8, -42)
      ctx.stroke()
    })

    // microSD
    drawAt(yOf(0.34), () => {
      stroke(6)
      ctx.strokeRect(-22, -30, 36, 52)
      ctx.beginPath()
      ctx.moveTo(14, -30)
      ctx.lineTo(28, -16)
      ctx.lineTo(28, 22)
      ctx.lineTo(14, 22)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-4, -46)
      ctx.lineTo(-4, -30)
      ctx.moveTo(-16, -38)
      ctx.lineTo(-4, -26)
      ctx.lineTo(8, -38)
      ctx.stroke()
    })

    const usbTrident = () => {
      stroke(6)
      ctx.beginPath()
      ctx.moveTo(0, 40)
      ctx.lineTo(0, -8)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, -22, 12, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 8)
      ctx.lineTo(-26, -14)
      ctx.moveTo(0, 8)
      ctx.lineTo(26, -14)
      ctx.stroke()
      ctx.fillRect(-34, -24, 14, 14)
      ctx.beginPath()
      ctx.moveTo(26, -28)
      ctx.lineTo(38, -14)
      ctx.lineTo(14, -14)
      ctx.closePath()
      ctx.fill()
    }

    drawAt(yOf(0.22), usbTrident)
    drawAt(yOf(0.1), usbTrident)
    drawAt(yOf(-0.02), usbTrident)

    // Ethernet
    drawAt(yOf(-0.16), () => {
      stroke(6)
      ctx.strokeRect(-16, -40, 32, 24)
      ctx.strokeRect(-40, 8, 28, 22)
      ctx.strokeRect(12, 8, 28, 22)
      ctx.beginPath()
      ctx.moveTo(0, -16)
      ctx.lineTo(0, 0)
      ctx.moveTo(0, 0)
      ctx.lineTo(-26, 8)
      ctx.moveTo(0, 0)
      ctx.lineTo(26, 8)
      ctx.stroke()
    })

    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.premultiplyAlpha = true
    return t
  }, [])

  return (
    <mesh position={[0.012, 0, 0.042]} rotation={[0, Math.PI / 2, 0]} renderOrder={3}>
      {/* width = Z span on side face, height = Y */}
      <planeGeometry args={[0.055, 0.92]} />
      <meshBasicMaterial
        map={map}
        transparent
        alphaTest={0.08}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

/** Thin card slot (SIM / microSD) opening on +X face */
function CardSlot({ width = 0.036 }: { width?: number }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.012, 0.008, width]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
      </mesh>
      <mesh position={[0.003, 0, 0]}>
        <boxGeometry args={[0.004, 0.004, width * 0.7]} />
        <meshStandardMaterial color="#333" metalness={0.4} roughness={0.45} />
      </mesh>
    </group>
  )
}

/** Single USB-A receptacle (opening faces +X) */
function UsbA() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.016, 0.014, 0.048]} />
        <meshStandardMaterial color="#121212" roughness={0.55} />
      </mesh>
      <mesh position={[0.003, 0.002, 0]}>
        <boxGeometry args={[0.008, 0.005, 0.032]} />
        <meshStandardMaterial color={METAL} metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  )
}

function DualUsbA() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.018, 0.038, 0.056]} />
        <meshStandardMaterial color="#0e0e0e" roughness={0.6} />
      </mesh>
      <group position={[0.002, 0.009, 0]}>
        <UsbA />
      </group>
      <group position={[0.002, -0.009, 0]}>
        <UsbA />
      </group>
    </group>
  )
}

/** Micro-USB (trapezoid opening) */
function MicroUsb() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.014, 0.01, 0.034]} />
        <meshStandardMaterial color="#151515" roughness={0.55} />
      </mesh>
      <mesh position={[0.003, 0, 0]}>
        <boxGeometry args={[0.006, 0.005, 0.022]} />
        <meshStandardMaterial color={METAL} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** RJ45 Ethernet */
function EthernetPort() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.022, 0.036, 0.052]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.55} />
      </mesh>
      <mesh position={[0.005, 0.004, 0]}>
        <boxGeometry args={[0.01, 0.018, 0.034]} />
        <meshStandardMaterial color={METAL} metalness={0.55} roughness={0.35} />
      </mesh>
      {/* latch cut */}
      <mesh position={[0.006, -0.012, 0]}>
        <boxGeometry args={[0.008, 0.008, 0.018]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
    </group>
  )
}

function CableClip() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.055, 0.2, 0.035]} />
        <meshStandardMaterial color={GREY_DARK} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.085, -0.02]}>
        <boxGeometry args={[0.055, 0.03, 0.025]} />
        <meshStandardMaterial color={GREY_DARK} roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.085, -0.02]}>
        <boxGeometry args={[0.055, 0.03, 0.025]} />
        <meshStandardMaterial color={GREY_DARK} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.027, 0.027, 0.055, 12]} />
        <meshStandardMaterial color={GREY_DARK} roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.027, 0.027, 0.055, 12]} />
        <meshStandardMaterial color={GREY_DARK} roughness={0.72} />
      </mesh>
    </group>
  )
}

function Screw({ dark = false }: { dark?: boolean }) {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.016, 0.016, 0.006, 16]} />
        <meshStandardMaterial
          color={dark ? '#2a2a2a' : '#b8b8b4'}
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.022, 0.002, 0.004]} />
        <meshStandardMaterial color={dark ? '#111' : '#777'} />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[0, -Math.PI / 4, 0]}>
        <boxGeometry args={[0.022, 0.002, 0.004]} />
        <meshStandardMaterial color={dark ? '#111' : '#777'} />
      </mesh>
    </group>
  )
}

type FrontGlyph = 'power' | 'camera' | 'text'

function FrontButton({
  label,
  width = 0.13,
  glyph = 'text',
}: {
  label?: string
  width?: number
  glyph?: FrontGlyph
}) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 64
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#ebebe8'
    ctx.fillRect(0, 0, 128, 64)
    ctx.strokeStyle = '#bdbdb8'
    ctx.lineWidth = 3
    ctx.strokeRect(3, 3, 122, 58)
    ctx.fillStyle = '#222'
    ctx.strokeStyle = '#222'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (glyph === 'power') {
      ctx.beginPath()
      ctx.arc(64, 34, 16, -Math.PI * 0.72, Math.PI * 0.72)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(64, 16)
      ctx.lineTo(64, 32)
      ctx.stroke()
    } else if (glyph === 'camera') {
      // camera body
      ctx.strokeRect(38, 22, 52, 28)
      ctx.beginPath()
      ctx.arc(64, 36, 10, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillRect(78, 18, 8, 6)
    } else {
      ctx.font = `700 ${label && label.length > 3 ? 22 : 28}px "DM Sans", sans-serif`
      ctx.fillText(label ?? '', 64, 34)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [label, glyph])

  return (
    <mesh castShadow>
      <boxGeometry args={[width, 0.065, 0.012]} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  )
}

function FrontPowerGlyph() {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 128, 128)
    ctx.strokeStyle = '#222'
    ctx.lineWidth = 7
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(64, 68, 30, -Math.PI * 0.75, Math.PI * 0.75)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(64, 28)
    ctx.lineTo(64, 62)
    ctx.stroke()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.premultiplyAlpha = true
    return t
  }, [])
  return (
    <mesh position={[0, 0, 0.007]} renderOrder={3}>
      <planeGeometry args={[0.055, 0.055]} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.12}
        depthWrite={false}
        roughness={0.55}
      />
    </mesh>
  )
}

/** Battery icon + status LED pill, silkscreened on the bezel */
function BatteryStatus() {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 96
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 256, 96)
    const ink = '#2a2a28'
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    ctx.lineWidth = 5
    // battery outline
    ctx.beginPath()
    ctx.roundRect(24, 30, 70, 36, 4)
    ctx.stroke()
    ctx.fillRect(94, 40, 8, 16)
    ctx.fillRect(32, 38, 40, 20)
    // status LED pill
    ctx.beginPath()
    ctx.roundRect(120, 36, 100, 24, 12)
    ctx.stroke()
    ctx.globalAlpha = 0.35
    ctx.fillStyle = '#3d9e5a'
    ctx.beginPath()
    ctx.roundRect(126, 40, 50, 16, 8)
    ctx.fill()
    ctx.globalAlpha = 1
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.premultiplyAlpha = true
    return t
  }, [])
  return (
    <mesh position={[0, 0.012, 0.001]} renderOrder={2}>
      <planeGeometry args={[0.2, 0.075]} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.12}
        depthWrite={false}
        roughness={0.6}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  )
}

/** Tiny mic pinhole + glyph — sits near the screen edge (photo: between cam and F1). */
function MicMarker() {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 64
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 64, 64)
    const ink = '#333'
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    ctx.lineWidth = 3
    // tiny capsule mic
    ctx.beginPath()
    ctx.roundRect(26, 10, 12, 22, 6)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(32, 32, 10, 0.15, Math.PI - 0.15)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(32, 42)
    ctx.lineTo(32, 50)
    ctx.moveTo(24, 50)
    ctx.lineTo(40, 50)
    ctx.stroke()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.premultiplyAlpha = true
    return t
  }, [])
  return (
    <group>
      {/* pinhole closest to the screen ( +Y in this strip ) */}
      <mesh position={[0.012, 0.01, 0.003]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.006, 10]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
      {/* tiny glyph toward the outer bezel edge */}
      <mesh position={[-0.01, -0.006, 0.001]} renderOrder={2}>
        <planeGeometry args={[0.028, 0.028]} />
        <meshStandardMaterial
          map={map}
          transparent
          alphaTest={0.12}
          depthWrite={false}
          roughness={0.6}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
    </group>
  )
}

export default function Hes7Model() {
  const group = useRef<THREE.Group>(null)

  const frontMap = useMemo(() => frontBezelTexture(), [])
  const topMap = useMemo(() => topTexture(), [])
  const plateMap = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 288
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#f7f7f5'
    ctx.fillRect(0, 0, 512, 288)
    ctx.fillStyle = '#111'
    ctx.font = '700 38px "DM Sans", sans-serif'
    ctx.fillText('Konsung', 130, 68)
    ctx.font = '500 18px "DM Sans", sans-serif'
    ctx.fillStyle = '#444'
    ctx.fillText('Multi parameters Health', 130, 108)
    ctx.fillText('Examination System', 130, 132)
    ctx.fillStyle = '#111'
    for (let y = 0; y < 11; y++) {
      for (let x = 0; x < 11; x++) {
        if ((x * 3 + y * 7) % 5 !== 0) ctx.fillRect(28 + x * 8, 40 + y * 8, 7, 7)
      }
    }
    ctx.font = '14px "DM Sans", sans-serif'
    ctx.fillStyle = '#666'
    ctx.fillText('CE 1639   ·   IPX1', 130, 200)
    ctx.fillText('HES-7', 130, 228)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])

  const W = 2.15
  const H = 1.4
  const D = 0.2

  return (
    <group ref={group} position={[0, 0.05, 0]}>
      {/* Main white chassis */}
      <RoundedBox args={[W, H, D]} radius={0.055} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color={WHITE} roughness={0.6} metalness={0.02} />
      </RoundedBox>

      {/* Front face: screen + bezel texture (buttons drawn only as 3D meshes) */}
      <mesh position={[0, 0.06, D / 2 + 0.0015]}>
        <planeGeometry args={[W - 0.1, H - 0.16]} />
        <meshStandardMaterial map={frontMap} roughness={0.42} metalness={0.04} />
      </mesh>

      {/* Screen glass */}
      <mesh position={[0, 0.15, D / 2 + 0.004]}>
        <planeGeometry args={[W - 0.26, H - 0.52]} />
        <meshPhysicalMaterial
          color="#050608"
          roughness={0.12}
          metalness={0.08}
          clearcoat={0.55}
          clearcoatRoughness={0.18}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Bottom front controls — left: power/battery/mic, then V±/cam, then functions */}
      <group position={[0, -H / 2 + 0.125, D / 2 + 0.008]}>
        {/* Power (far left, circular like the product) */}
        <group position={[-0.94, 0.01, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.034, 0.034, 0.01, 28]} />
            <meshStandardMaterial color="#e8e8e4" roughness={0.48} />
          </mesh>
          <FrontPowerGlyph />
        </group>
        {/* Battery icon + LED pill (right of power) */}
        <group position={[-0.76, 0.018, 0]}>
          <BatteryStatus />
        </group>
        {/* V- / V+ pair */}
        <group position={[-0.52, 0.01, 0]}>
          <FrontButton label="V-" width={0.09} />
        </group>
        <group position={[-0.41, 0.01, 0]}>
          <FrontButton label="V+" width={0.09} />
        </group>
        {/* Camera */}
        <group position={[-0.28, 0.01, 0]}>
          <FrontButton glyph="camera" width={0.09} />
        </group>
        {/* Mic: between camera and F1, tight against the screen edge */}
        <group position={[-0.06, 0.048, 0]}>
          <MicMarker />
        </group>
        {/* Function keys */}
        {['F1', 'ECG', 'NIBP', 'SPO2', 'GLU'].map((lab, i) => (
          <group key={lab} position={[0.12 + i * 0.155, 0.01, 0]}>
            <FrontButton label={lab} width={0.14} />
          </group>
        ))}
      </group>

      {/* Left clinical ports — flush on -X face */}
      <group position={[-W / 2 + 0.01, 0.02, 0.01]}>
        {LEFT_PORTS.map((p) => (
          <group key={p.label} position={[0, p.y, 0]}>
            <ClinicalPort
              color={p.color}
              pinCount={p.pinCount}
              pneumatic={p.pneumatic}
              warning={p.warning}
            />
            <PortLabel label={p.label} />
          </group>
        ))}
      </group>

      {/* Right I/O recess: SIM, microSD, USB-A×4, micro-USB, Ethernet, speaker */}
      <group position={[W / 2 - 0.01, 0.02, 0.01]}>
        {/* Recess trough — open outward so side view sees the floor + legend */}
        <mesh position={[-0.002, 0, 0]}>
          <boxGeometry args={[0.012, 0.95, 0.14]} />
          <meshStandardMaterial color="#ecece8" roughness={0.62} />
        </mesh>
        {/* Silkscreen legend on the outward (+X) face — visible in profile */}
        <RightIoLegend />

        {/* SIM */}
        <group position={[0.01, 0.4, -0.01]}>
          <CardSlot width={0.04} />
        </group>
        {/* microSD */}
        <group position={[0.01, 0.34, -0.01]}>
          <CardSlot width={0.032} />
        </group>

        {/* Dual USB-A (upper) */}
        <group position={[0.01, 0.22, -0.01]}>
          <DualUsbA />
        </group>
        {/* Micro-USB */}
        <group position={[0.01, 0.1, -0.01]}>
          <MicroUsb />
        </group>
        {/* Dual USB-A (lower) */}
        <group position={[0.01, -0.02, -0.01]}>
          <DualUsbA />
        </group>
        {/* Ethernet RJ45 */}
        <group position={[0.01, -0.16, -0.01]}>
          <EthernetPort />
        </group>

        {/* Speaker grille — circular hole pattern */}
        <group position={[0.008, -0.38, 0]}>
          {[
            [0, 0],
            [-1, 0.7],
            [1, 0.7],
            [-1.5, 0],
            [1.5, 0],
            [-1, -0.7],
            [1, -0.7],
            [0, 1.2],
            [0, -1.2],
            [-0.75, 1.3],
            [0.75, 1.3],
            [-0.75, -1.3],
            [0.75, -1.3],
            [-1.6, 0.85],
            [1.6, 0.85],
            [-1.6, -0.85],
            [1.6, -0.85],
            [0, 1.9],
            [0, -1.9],
          ].map(([cz, cy], i) => (
            <mesh
              key={i}
              position={[0, cy * 0.014, cz * 0.014]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.0042, 0.0042, 0.008, 10]} />
              <meshStandardMaterial color="#9a9a96" roughness={0.75} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Top vent / handle */}
      <mesh position={[0, H / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.12, D]} />
        <meshStandardMaterial map={topMap} roughness={0.58} />
      </mesh>
      <group position={[0, H / 2 + 0.008, 0]}>
        <RoundedBox args={[0.52, 0.035, 0.11]} radius={0.012} smoothness={4}>
          <meshStandardMaterial color={WHITE_DARK} roughness={0.55} />
        </RoundedBox>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[-0.18 + i * 0.045, 0.008, 0]}>
            <boxGeometry args={[0.012, 0.02, 0.085]} />
            <meshStandardMaterial color="#c5c5c0" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* White rear plate (thin) */}
      <mesh position={[0, 0, -D / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W - 0.06, H - 0.06]} />
        <meshStandardMaterial color={WHITE_DARK} roughness={0.62} />
      </mesh>

      {/* Top vent on rear white frame */}
      <group position={[0, H / 2 - 0.08, -D / 2 - 0.004]}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[-0.13 + i * 0.024, 0, 0]}>
            <boxGeometry args={[0.01, 0.045, 0.006]} />
            <meshStandardMaterial color="#c8c8c4" />
          </mesh>
        ))}
      </group>

      {/* Dark rear module — protrudes toward -Z */}
      <group position={[0, -0.04, -D / 2 - 0.16]}>
        <RoundedBox args={[1.65, 1.1, 0.3]} radius={0.045} smoothness={5} castShadow>
          <meshStandardMaterial color={GREY} roughness={0.78} metalness={0.04} />
        </RoundedBox>

        {/* upper shelf for clips (outward face is -Z) */}
        <RoundedBox
          args={[1.5, 0.42, 0.06]}
          radius={0.025}
          smoothness={4}
          position={[0, 0.28, -0.14]}
          castShadow
        >
          <meshStandardMaterial color={GREY_MID} roughness={0.75} />
        </RoundedBox>

        {/* cable clips on outward rear */}
        {[-0.52, -0.17, 0.17, 0.52].map((x) => (
          <group key={x} position={[x, 0.28, -0.2]}>
            <CableClip />
          </group>
        ))}

        {/* Rear aux ports — horizontal row on LEFT; Konsung plate on RIGHT (rear photo) */}
        <group position={[-0.42, -0.32, -0.155]}>
          {/* wide shallow recess */}
          <mesh position={[0.12, 0.02, 0.01]}>
            <boxGeometry args={[0.48, 0.22, 0.02]} />
            <meshStandardMaterial color="#23262a" roughness={0.82} />
          </mesh>
          {/* screw bottom-left of recess */}
          <group position={[-0.08, -0.07, -0.002]} rotation={[Math.PI / 2, 0, 0]}>
            <Screw dark />
          </group>
          {(
            [
              { x: 0, color: '#e07020', mark: 'power' as const },
              { x: 0.12, color: '#c03030', mark: 'data' as const },
              { x: 0.24, color: '#2f7fd4', mark: 't2' as const },
            ] as const
          ).map((p) => (
            <group key={p.mark} position={[p.x, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.02, 24]} />
                <meshStandardMaterial color={p.color} roughness={0.4} />
              </mesh>
              {/* key notch toward bottom of recess */}
              <mesh position={[0, -0.036, -0.006]}>
                <boxGeometry args={[0.01, 0.012, 0.01]} />
                <meshStandardMaterial color={p.color} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, -0.008]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.026, 0.026, 0.016, 24]} />
                <meshStandardMaterial color="#0d0d0d" />
              </mesh>
              {Array.from({ length: 4 }).map((_, i) => {
                const a = (i / 4) * Math.PI * 2 + Math.PI / 4
                const r = 0.011
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(a) * r, Math.sin(a) * r, -0.016]}
                    rotation={[Math.PI / 2, 0, 0]}
                  >
                    <cylinderGeometry args={[0.0028, 0.0028, 0.012, 6]} />
                    <meshStandardMaterial color="#ccc" metalness={0.8} roughness={0.2} />
                  </mesh>
                )
              })}
              <RearPortMark kind={p.mark} />
            </group>
          ))}
        </group>

        {/* Konsung label plate — RIGHT side of dark module */}
        <mesh position={[0.38, -0.3, -0.155]} castShadow>
          <boxGeometry args={[0.55, 0.32, 0.012]} />
          <meshStandardMaterial color="#f5f5f3" roughness={0.48} />
        </mesh>
        <mesh position={[0.38, -0.3, -0.162]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.52, 0.29]} />
          <meshBasicMaterial map={plateMap} />
        </mesh>

        <group position={[0.55, 0.02, -0.155]} rotation={[Math.PI / 2, 0, 0]}>
          <Screw dark />
        </group>
      </group>

      {/* Corner screws on white rear */}
      {[
        [-0.92, 0.58],
        [0.92, 0.58],
        [-0.92, -0.58],
        [0.92, -0.58],
      ].map(([x, y]) => (
        <group key={`${x}-${y}`} position={[x, y, -D / 2 - 0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <Screw />
        </group>
      ))}

      {/* No kickstand: real unit uses a hinged U-frame; omit rather than a floating plate.
          Device rests on front rubber feet for the product viewer. */}
      {[-0.75, 0.75].map((x) => (
        <mesh key={x} position={[x, -H / 2 - 0.01, 0.05]} castShadow>
          <cylinderGeometry args={[0.035, 0.038, 0.018, 16]} />
          <meshStandardMaterial color="#2e2e2e" roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}
