'use client';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { createContext, useContext, useRef, useMemo, Suspense, useState, useEffect, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { TextureLoader } from 'three';
import { useTheme } from 'next-themes';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

/* ─── Helpers ──────────────────────────────────────────────────────────── */

function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi   = (90 - lat)  * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  );
}

/* ─── Earth with HD texture ──────────────────────────────────────────── */

function Earth({ isLight }: { isLight: boolean }) {

  const [colorMap, specularMap, normalMap, nightMap] = useLoader(TextureLoader, [
    '/earth.jpg',
    '/earth_specular.jpg',
    '/earth_normal.jpg',
    '/earth_night.jpg',
  ]);

  useEffect(() => {
    colorMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.needsUpdate = nightMap.needsUpdate = true;
  }, [colorMap, nightMap]);

  return (
    <group>
      {/* Main globe */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[2, 128, 128]} />
        {isLight ? (
          <meshPhongMaterial
            map={colorMap}
            specularMap={specularMap}
            normalMap={normalMap}
            normalScale={new THREE.Vector2(0.05, 0.05)}
            specular={new THREE.Color('#4a90d9')}
            shininess={35}
          />
        ) : (
          <meshStandardMaterial
            map={colorMap}
            normalMap={normalMap}
            normalScale={new THREE.Vector2(0.05, 0.05)}
            emissiveMap={nightMap}
            emissive={new THREE.Color('#ffffff')}
            emissiveIntensity={1.8}
            roughness={0.7}
            metalness={0.1}
          />
        )}
      </mesh>

      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[2.045, 64, 64]} />
        <meshStandardMaterial
          color="#4a90ff"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* The illuminated atmospheric edge follows the camera during rotation. */}
      <mesh>
        <sphereGeometry args={[2.035, 64, 48]} />
        <shaderMaterial
          transparent depthWrite={false} side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          vertexShader={`
            varying float edge;
            varying float west;
            void main() {
              vec4 p = modelViewMatrix * vec4(position, 1.0);
              vec3 n = normalize(normalMatrix * normal);
              west = smoothstep(0.05, 0.95, -n.x);
              edge = pow(max(0.0, 1.0 - abs(dot(n, normalize(-p.xyz)))), 3.0);
              gl_Position = projectionMatrix * p;
            }
          `}
          fragmentShader={`
            varying float edge;
            varying float west;
            void main() {
              gl_FragColor = vec4(mix(vec3(0.35, 0.32, 1.0), vec3(1.0, 0.52, 0.32), west), edge * 0.72);
            }
          `}
        />
      </mesh>
    </group>
  );
}

/* ─── Animated particle on a route ─────────────────────────────── */

// One time source keeps routes and orbit in phase after a pause or tab switch.
const SceneClock = createContext<{ current: number }>({ current: 0 });

function MovingParticle({ curve, color, speed, offset = 0 }: {
  curve: THREE.CatmullRomCurve3;
  color: string; speed: number; offset?: number;
}) {
  const ref = useRef<THREE.Mesh>(null!);
  const elapsed = useContext(SceneClock);
  useFrame(() => {
    const t = (elapsed.current * speed + offset) % 1;
    curve.getPoint(t, ref.current.position);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.014, 8, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/* ─── Arc curve between two coords ──────────────────────────────────── */

function Arc({ from, to, color, pColor }: {
  from: [number, number]; to: [number, number];
  color: string; pColor: string;
}) {
  const curve = useMemo(() => {
    // Follow the shortest path above the surface, including on long routes.
    const start = latLonToVec3(from[0], from[1], 1);
    const end = latLonToVec3(to[0], to[1], 1);
    const axis = new THREE.Vector3().crossVectors(start, end).normalize();
    const angle = start.angleTo(end);
    const height = Math.min(0.85, angle * 0.75);
    return new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => {
      const t = i / 32;
      return start.clone().applyAxisAngle(axis, angle * t)
        .multiplyScalar(2.025 + height * Math.sin(Math.PI * t));
    }));
  }, [from, to]);

  const lineObj = useMemo(() => {
    const pts  = curve.getPoints(100);
    const geo  = new THREE.BufferGeometry().setFromPoints(pts);
    const mat  = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.43 });
    return new THREE.Line(geo, mat);
  }, [curve, color]);

  useEffect(() => () => {
    lineObj.geometry.dispose();
    lineObj.material.dispose();
  }, [lineObj]);

  return (
    <>
      <primitive object={lineObj} />
      <MovingParticle curve={curve} color={pColor} speed={0.16} offset={0}    />
      <MovingParticle curve={curve} color={pColor} speed={0.16} offset={0.33} />
      <MovingParticle curve={curve} color={pColor} speed={0.16} offset={0.66} />
    </>
  );
}

/* ─── City marker ─────────────────────────────────────────────────────── */

function Marker({ lat, lon, color, big }: typeof MARKERS[number]) {
  return (
    <group position={latLonToVec3(lat, lon, 2.1)}>
      <mesh>
        <sphereGeometry args={[big ? 0.027 : 0.016, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[big ? 0.048 : 0.023, big ? 0.054 : 0.027, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ─── Skills orbiting the Earth ─────────────────────────────────────── */

const SKILLS = [
  { label: 'React',   color: '#61dafb', a: 0   },
  { label: 'Laravel', color: '#ff2d20', a: 72  },
  { label: 'Python',  color: '#3776ab', a: 144 },
  { label: 'Java',    color: '#f89820', a: 216 },
  { label: 'Node.js', color: '#68a063', a: 288 },
];

const orbitSpeed = 0.13;
const orbitAxis = new THREE.Vector3(0, 1, 0);
const skills = SKILLS.map(skill => {
  const angle = THREE.MathUtils.degToRad(skill.a);
  return { ...skill, point: new THREE.Vector3(3.4 * Math.cos(angle), 0.4, 3.4 * Math.sin(angle)) };
});

function SkillsOrbit() {
  const ref = useRef<THREE.Group>(null!);
  const elapsed = useContext(SceneClock);
  useFrame(() => { ref.current.rotation.y = elapsed.current * orbitSpeed; });
  return (
    <group ref={ref}>
      {skills.map(({ label, color, point }) => (
        <mesh key={label} position={point}>
          <sphereGeometry args={[0.021, 10, 10]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  );
}

const MOROCCO: [number, number] = [31.79, -7.09];

const ARCS = [
  { to: [48.86,   2.35] as [number, number], color: '#818cf8', pColor: '#c4b5fd' }, // Paris
  { to: [40.71, -74.01] as [number, number], color: '#22d3ee', pColor: '#67e8f9' }, // NYC
  { to: [52.52,  13.41] as [number, number], color: '#86efac', pColor: '#bbf7d0' }, // Berlin
  { to: [35.68, 139.65] as [number, number], color: '#fda4af', pColor: '#fecdd3' }, // Tokyo
  { to: [51.51,  -0.13] as [number, number], color: '#fcd34d', pColor: '#fef08a' }, // London
  { to: [37.34,-121.89] as [number, number], color: '#f9a8d4', pColor: '#fbcfe8' }, // San Jose
];

const MARKERS = [
  { lat: 31.79, lon:  -7.09, color: '#a855f7', label: 'Étudiants Marocains',    flag: 'MA', big: true, isStudent: true },
  { lat: 48.86, lon:   2.35, color: '#818cf8', label: 'Paris',    flag: 'FR' },
  { lat: 40.71, lon: -74.01, color: '#22d3ee', label: 'New York', flag: 'US' },
  { lat: 52.52, lon:  13.41, color: '#86efac', label: 'Berlin',   flag: 'DE' },
  { lat: 35.68, lon: 139.65, color: '#fda4af', label: 'Tokyo',    flag: 'JP' },
  { lat: 51.51, lon:  -0.13, color: '#fcd34d', label: 'London',   flag: 'GB' },
  { lat: 37.34, lon:-121.89, color: '#f9a8d4', label: 'San Jose', flag: 'US' },
];

const badges = [
  ...MARKERS.map(m => ({
    label: m.flag + ' ' + m.label, color: m.color, student: !!m.isStudent,
    orbit: false, radius3D: m.big ? 0.027 : 0.016, point: latLonToVec3(m.lat, m.lon, 2.1),
  })),
  ...skills.map(s => ({ ...s, student: false, orbit: true, radius3D: 0.021 })),
];

type Box = { x: number; y: number; w: number; h: number };
type LabelLayer = React.RefObject<HTMLDivElement>;

// Read sizes only on layout changes. The Morocco pin is also the featured offer link.
function measureLayer(layer: HTMLDivElement) {
  const stage = layer.closest('.globe-stage')!;
  const company = stage.querySelector<HTMLElement>('.company-badge')!;
  const obstacles = Array.from(stage.querySelectorAll<HTMLElement>('.globe-toggle'));
  const pins = badges.map((badge, i) => ({
    ...badge, node: badge.student ? company : layer.children[i] as HTMLElement, width: 0, height: 0, shown: false,
    depth: 0, priority: 0, cx: 0, cy: 0, radius: 0, projected: new THREE.Vector3(),
  }));
  const reserved: Box[] = [];
  function measure() {
    for (const pin of pins) {
      pin.width = pin.node.offsetWidth;
      pin.height = pin.node.offsetHeight;
    }
    reserved.length = 0;
    for (const el of obstacles) {
      reserved.push({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    }
  }
  return { pins, reserved, measure, visibleHeight: 0, view: new THREE.Vector3(), elements: [layer, ...obstacles, ...pins.map(p => p.node)] };
}

// Resolve all labels together in CSS pixels, after OrbitControls updates the camera.
function placeBadges(layout: ReturnType<typeof measureLayer>, camera: THREE.Camera,
  side: number, visibleHeight: number, time: number) {
  const { pins, reserved, view } = layout;
  const occupied = reserved.slice();
  const edgeInset = THREE.MathUtils.clamp(side * 0.025, 16, 36);
  const fadeWidth = THREE.MathUtils.clamp(side * 0.1, 32, 112);
  const focalLength = side * camera.projectionMatrix.elements[5] / 2;
  camera.updateMatrixWorld();
  for (const pin of pins) {
    const world = pin.projected.copy(pin.point);
    if (pin.orbit) world.applyAxisAngle(orbitAxis, time * orbitSpeed);
    pin.depth = world.dot(view.subVectors(camera.position, world).normalize()) / world.length();
    // Project the marker's radius too. Nearby dots get larger when zooming in.
    world.applyMatrix4(camera.matrixWorldInverse);
    pin.radius = focalLength * pin.radius3D / Math.max(0.1, -world.z);
    world.applyMatrix4(camera.projectionMatrix);
    pin.cx = (world.x + 1) * side / 2;
    pin.cy = (1 - world.y) * side / 2;
    // A small lead prevents adjacent European cities from flickering at a tie.
    pin.priority = (pin.student ? 3 : pin.orbit ? 0 : 1.5) + pin.depth + (pin.shown ? 0.07 : 0);
  }
  pins.sort((a, b) => b.priority - a.priority);
  for (const pin of pins) {
    // Retain the orbiting lights, but reserve captions for cities and companies.
    if (pin.orbit) continue;
    const { projected, depth, node, cx, cy } = pin;
    const front = THREE.MathUtils.smoothstep(depth, 0.04, 0.8);
    const scale = 0.82 + 0.18 * front;
    const w = pin.width * scale, h = pin.height * scale;
    const x = cx - w / 2;
    // Lift a city caption over the adjacent dots of a tight cluster (Paris/London).
    let lift = 0;
    if (!pin.student && !pin.orbit && front > 0) {
      for (const neighbor of pins) {
        if (neighbor === pin || neighbor.orbit || neighbor.depth <= 0) continue;
        const distance = Math.hypot(cx - neighbor.cx, cy - neighbor.cy);
        const proximity = 1 - THREE.MathUtils.smoothstep(distance, 44, 66);
        lift = Math.max(lift, (cy - neighbor.cy + neighbor.radius - pin.radius + 8) * proximity);
      }
    }
    const y = cy - h - pin.radius - (pin.student ? 13 : 6) - lift;

    // Fade the full label before its leading edge reaches the frame or another pin.
    const clearance = Math.min(x, side - x - w);
    const edge = THREE.MathUtils.smoothstep(clearance, edgeInset, edgeInset + fadeWidth);
    const vertical = THREE.MathUtils.smoothstep(Math.min(y, visibleHeight - y - h), 16, 50);
    const facing = THREE.MathUtils.smoothstep(depth, 0.04, 0.32);
    let opacity = Math.abs(projected.z) < 1 ? (0.32 + 0.68 * front) * facing * edge * vertical : 0;
    if (opacity > 0) {
      for (const r of occupied) {
        const gap = Math.max(x - r.x - r.w, r.x - x - w, y - r.y - r.h, r.y - y - h);
        opacity = Math.min(opacity, THREE.MathUtils.smoothstep(gap, 7, 19));
      }
      for (const dot of pins) {
        if (dot === pin || dot.depth < -0.15 || Math.abs(dot.projected.z) >= 1) continue;
        const dx = Math.max(x - dot.cx, dot.cx - x - w, 0);
        const dy = Math.max(y - dot.cy, dot.cy - y - h, 0);
        const clearance = Math.hypot(dx, dy) - dot.radius;
        opacity = Math.min(opacity, THREE.MathUtils.smoothstep(clearance, 3, 13));
      }
    }
    if (pin.student) {
      node.dataset.anchored = 'true';
      node.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    }
    if (opacity > 0) {
      occupied.push({ x, y, w, h });
      const tx = x + (w - pin.width) / 2, ty = y + (h - pin.height) / 2;
      node.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + scale + ')';
      node.style.opacity = String(opacity);
    } else if (pin.shown) {
      node.style.opacity = '0';
    }
    pin.shown = opacity > 0;
  }
}

// Project into a square throughout. Shift the lens to preserve the original
// horizon in the visible top strip without changing either axis's scale.
function frameHorizon(camera: THREE.PerspectiveCamera, side: number, visibleHeight: number) {
  const radius = THREE.MathUtils.clamp(side * 0.47, visibleHeight * 0.92, visibleHeight * 1.55);
  const center = radius + visibleHeight * 0.15;
  const distance = Math.hypot(7, 0.46, 1.4);
  const focal = radius * Math.sqrt(distance * distance - 4) / 2;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(side / (2 * focal)));
  camera.setViewOffset(side, side, 0, side / 2 - center, side, side);
}

function GlobeProjection({ layer }: { layer: LabelLayer }) {
  const elapsed = useContext(SceneClock);
  const layout = useRef<ReturnType<typeof measureLayer> | undefined>(undefined);
  const { camera, gl, invalidate, size: { width: side } } = useThree();

  useLayoutEffect(() => {
    const viewport = layer.current;
    if (!viewport || !side || !(camera instanceof THREE.PerspectiveCamera)) return;
    const bounds = measureLayer(viewport);
    layout.current = bounds;
    const resize = () => {
      bounds.measure();
      // Layout dimensions exclude the parallax transform on the outer stage.
      const height = Math.min(side, viewport.offsetHeight);
      if (height !== bounds.visibleHeight) {
        bounds.visibleHeight = height;
        frameHorizon(camera, side, height);
        // Avoid shading the part of the square hidden by the horizon crop.
        gl.setScissor(0, side - height, side, height);
        gl.setScissorTest(true);
      }
      invalidate();
    };
    const observer = new ResizeObserver(resize);
    bounds.elements.forEach(element => observer.observe(element));
    resize();
    return () => {
      observer.disconnect();
      gl.setScissorTest(false);
      bounds.pins.forEach(({ node, student }) => {
        if (student) {
          delete node.dataset.anchored;
          node.removeAttribute('style');
        } else node.style.opacity = '0';
      });
      layout.current = undefined;
    };
  }, [layer, camera, gl, side, invalidate]);

  useFrame(() => {
    const bounds = layout.current;
    if (bounds) placeBadges(bounds, camera, side, bounds.visibleHeight, elapsed.current);
  });
  return null;
}

function Scene({ labels, isLight, moving, zoom, onReady }: { labels: LabelLayer; isLight: boolean; moving: boolean; zoom: boolean; onReady: (value: boolean) => void }) {
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    if (moving) elapsed.current += Math.min(delta, 0.05);
  }, -1);
  useEffect(() => {
    onReady(true);
    return () => onReady(false);
  }, [onReady]);

  return (
    <SceneClock.Provider value={elapsed}>
      {/* Lighting */}
      {isLight ? (
        <>
          <ambientLight intensity={1.8} />
          <directionalLight position={[5, 3, 5]} intensity={4.0} color="#ffffff" castShadow />
          <pointLight position={[-8, -4, -8]} intensity={2.5} color="#ffffff" />
          <pointLight position={[0, 8, 0]} intensity={1.5} color="#ffffff" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.15} />
          <directionalLight position={[5, 3, 5]} intensity={1.2} color="#ffffff" castShadow />
          <pointLight position={[-8, -4, -8]} intensity={2.0} color="#4a90d9" />
          <pointLight position={[0, 8, 0]} intensity={0.4} color="#ffffff" />
        </>
      )}

      {/* Night sky */}
      {!isLight && (
        <Stars radius={90} depth={60} count={4500} factor={3} saturation={0.1} fade speed={0.8} />
      )}

      {/* Earth */}
      <Earth isLight={isLight} />

      {/* Arcs from Morocco */}
      {ARCS.map((a, i) => (
        <Arc key={i} from={MOROCCO} to={a.to} color={a.color} pColor={a.pColor} />
      ))}

      {/* City Markers */}
      {MARKERS.map((m, i) => (
        <Marker key={i} {...m} />
      ))}

      {/* Skills in orbit */}
      <SkillsOrbit />
      <GlobeProjection layer={labels} />

      {/* Controls */}
      <OrbitControls
        enableZoom={zoom}
        enablePan={false}
        autoRotate={moving}
        autoRotateSpeed={0.22}
        minDistance={5.3}
        maxDistance={11}
      />
    </SceneClock.Provider>
  );
}

/* ─── Main export ────────────────────────────────────────────────────── */

export default function Globe3D({ onReady, reading }: { reading: boolean; onReady: (value: boolean) => void }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState<boolean | null>(null);
  const stop = paused ?? !!reduced;
  const moving = !stop && !reading;
  const [zoom, setZoom] = useState(false);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current || !window.IntersectionObserver) return;
    let visible = true;
    const update = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(host.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = !mounted || resolvedTheme !== 'dark';

  return (
    <div ref={host} className={zoom ? "globe-window globe-zoom" : "globe-window"}
      onPointerDown={e => { if (e.target instanceof HTMLCanvasElement) setZoom(true); }}
      onPointerLeave={() => setZoom(false)}
      onKeyDown={e => { if (e.key === 'Escape') setZoom(false); }}>
      <div className="globe-mask">
        <div className="globe-view aspect-square">
          <Canvas
            resize={{ scroll: false, offsetSize: true }}
            frameloop={active && moving ? "always" : "demand"}
            dpr={[1, 1.5]}
            fallback={<div className="absolute inset-[15%] rounded-full bg-cover bg-center" style={{ backgroundImage: "url(/earth.jpg)" }} />}
            camera={{ position: [7, 0.46, 1.4], aspect: 1, fov: 45 }}
            gl={{ antialias: true, alpha: true }}
            className="relative z-0"
          >
            <Suspense fallback={null}>
              <Scene labels={labels} isLight={isLight} zoom={zoom} moving={active && moving} onReady={onReady} />
            </Suspense>
          </Canvas>
        </div>
      </div>

      <div ref={labels} className="globe-labels" aria-hidden="true">
        {badges.map(({ label, color, student, orbit }) => (
          <div key={label} className="orbit-badge" hidden={orbit || student}>
            {!student && !orbit && (
              <span className="orbit-caption">
                <span style={{ color }}>{label.slice(0, 2)}</span> {label.slice(3)}
              </span>
            )}
          </div>
        ))}
      </div>

      <button type="button" className="globe-toggle"
        onClick={() => setPaused(!stop)}
        aria-label={stop ? 'Animer le globe' : 'Mettre le globe en pause'}>
        <span aria-hidden="true">{stop ? <Play size={16}/> : <Pause size={16}/>}</span>
      </button>

    </div>
  );
}
