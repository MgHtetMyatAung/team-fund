"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, useBox, useSphere, useLockConstraint, useContactMaterial, useRaycastAll } from "@react-three/cannon";
import { OrbitControls, PerspectiveCamera, Text, Environment as DreiEnvironment, Stars, Float } from "@react-three/drei";
import { useState, useRef, useEffect, useCallback, useMemo, forwardRef } from "react";
import * as THREE from "three";

// --- Types ---
export interface ToyData {
  id: string; typeId: string; name: string; emoji: string; value: number; gripStrength: number; position: [number, number, number];
}

// --- Machine Environment ---
function MachineBox() {
  const [floor1] = useBox(() => ({ args: [15, 30, 20], position: [2.5, -15, 0], friction: 1, restitution: 0.1 }));
  const [floor2] = useBox(() => ({ args: [5, 30, 15], position: [-7.5, -15, 2.5], friction: 1, restitution: 0.1 }));
  
  const frameMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#111", metalness: 1, roughness: 0.2 }), []);
  const neonMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6366f1", emissive: "#6366f1", emissiveIntensity: 2 }), []);

  return (
    <group>
      <mesh ref={floor1 as any} receiveShadow> <boxGeometry args={[15, 30, 20]} /> <meshStandardMaterial color="#0a0a0a" roughness={1} /> </mesh>
      <mesh ref={floor2 as any} receiveShadow> <boxGeometry args={[5, 30, 15]} /> <meshStandardMaterial color="#0a0a0a" roughness={1} /> </mesh>
      <gridHelper args={[20, 20, "#222", "#111"]} position={[0, 0.01, 0]} />
      {[[-10.2, 10.2], [10.2, 10.2], [10.2, -10.2], [-10.2, -10.2]].map(([x, z], i) => (
        <group key={i} position={[x, 10, z]}>
           <mesh material={frameMaterial}> <boxGeometry args={[0.8, 20, 0.8]} /> </mesh>
           <mesh position={[0, 0, 0]} material={neonMaterial}> <boxGeometry args={[0.9, 18, 0.9]} /> </mesh>
        </group>
      ))}
      <mesh position={[0, 20.2, 0]}> <boxGeometry args={[21, 0.5, 21]} /> <meshStandardMaterial color="#222" metalness={1} /> </mesh>
      <ambientLight intensity={0.7} />
      <spotLight position={[0, 19, 0]} angle={1.1} penumbra={1} intensity={50} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-7.5, 5, -7.5]} intensity={3.5} color="#fbbf24" />
    </group>
  );
}

// --- Toy Component ---
const Toy = forwardRef(({ data, onRefReady, isGrabbedByTarget }: any, forwardedRef) => {
  const [ref, api] = useSphere(() => ({
    mass: 2, args: [0.8], position: data.position, type: 'Dynamic', material: 'toy', friction: 1, 
  }), forwardedRef as any);

  useEffect(() => {
    if (ref.current) onRefReady(ref.current, api, data);
  }, [ref, api, data, onRefReady]);

  useFrame(() => {
    if (ref.current && !isGrabbedByTarget) {
      if (ref.current.position.y < -0.2) {
        api.position.set(ref.current.position.x, 2, ref.current.position.z);
        api.velocity.set(0, 0, 0);
      }
    }
  });

  const toyColor = data.value > 50 ? "#fbbf24" : "#6366f1";

  return (
    <group ref={ref as any}>
       <mesh castShadow receiveShadow> 
         <sphereGeometry args={[0.8, 30, 30]} /> 
         <meshStandardMaterial color={toyColor} metalness={0.7} roughness={0.3} emissive={toyColor} emissiveIntensity={0.2} /> 
       </mesh>
       <Text position={[0, 0, 0.85]} fontSize={1.2} color="white" anchorX="center" anchorY="middle" outlineWidth={0.08} outlineColor="black">{data.emoji}</Text>
    </group>
  );
});

// --- Spider Claw ---
const Claw = forwardRef(({ clawPosition, isHandGrabbing, isGameActive, onGrabAttempt, canPickUp }: any, forwardedRef) => {
  const [baseRef, baseApi] = useSphere(() => ({ 
    type: 'Kinematic', args: [1.5], position: clawPosition, name: "claw-base", friction: 1, material: 'claw' 
  }), forwardedRef as any);

  const [hitboxRef, hitboxApi] = useBox(() => ({
    type: 'Kinematic', args: [3.4, 4.8, 3.4], position: [clawPosition[0], clawPosition[1] - 1.5, clawPosition[2]], name: "claw-hitbox",
    onCollide: (e) => onGrabAttempt(e.contact.bi.name === "claw-hitbox" ? e.body : e.target)
  }));

  useFrame(() => {
    baseApi.position.set(clawPosition[0], clawPosition[1], clawPosition[2]);
    hitboxApi.position.set(clawPosition[0], clawPosition[1] - 1.2, clawPosition[2]);
  });

  return (
    <group>
      {isGameActive && !isHandGrabbing && (
        <group position={[clawPosition[0], 0.1, clawPosition[2]]}>
           <mesh rotation={[-Math.PI / 2, 0, 0]}> <ringGeometry args={[1.5, 1.8, 32]} /> <meshBasicMaterial color={canPickUp ? "#4ade80" : "#6366f1"} transparent opacity={1} /> </mesh>
           <mesh position={[0, clawPosition[1] / 2, 0]}> <cylinderGeometry args={[0.03, 0.03, clawPosition[1]]} /> <meshBasicMaterial color={canPickUp ? "#4ade80" : "#6366f1"} transparent opacity={0.4} /> </mesh>
        </group>
      )}
      <mesh ref={baseRef as any} castShadow> <sphereGeometry args={[1.5, 32, 32]} /> <meshStandardMaterial color="#111" metalness={1} roughness={0.1} /> </mesh>
      <group position={[clawPosition[0], clawPosition[1] - 0.5, clawPosition[2]]}>
         {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
           <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
              <mesh position={[1, 0, 0]} rotation={[0, 0, Math.PI / 6]} castShadow> <cylinderGeometry args={[0.15, 0.1, 1.8]} /> <meshStandardMaterial color="#111" metalness={1} roughness={0.2} /> </mesh>
              <mesh position={[1.8, isHandGrabbing ? -1.3 : -1.5, 0]} rotation={[0, 0, isHandGrabbing ? -1.2 : -0.2]} castShadow>
                <cylinderGeometry args={[0.1, 0.05, 2.2]} />
                <meshStandardMaterial color="#333" metalness={1} roughness={0} emissive={isHandGrabbing ? "#4ade80" : "#000"} emissiveIntensity={0.8} />
              </mesh>
           </group>
         ))}
      </group>
      <mesh position={[clawPosition[0], 10, clawPosition[2]]}> <cylinderGeometry args={[0.08, 0.08, 20]} /> <meshStandardMaterial color="#222" /> </mesh>
    </group>
  );
});

function ContactManager() {
  useContactMaterial('claw', 'toy', { friction: 1.0, restitution: 0.1 });
  return null;
}

function SceneContent({ toys: initialPromotionToys, onWin, onDrop, isGameActive, onGameStateChange }: any) {
  const [clawPos, setClawPos] = useState<[number, number, number]>([0, 8, 0]);
  const [isLowering, setIsLowering] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [grabbedToy, setGrabbedToy] = useState<any>(null);
  const [showWinText, setShowWinText] = useState(false);
  const [vCanPickUp, setVCanPickUp] = useState(false);
  const [bottomPauseTimer, setBottomPauseTimer] = useState(0);
  
  const stateRef = useRef({ isClosing: false, isGrabbed: false, currentToyApi: null as any });
  const toyPool = useRef<Map<any, { api: any, data: any, meshRef: any }>>(new Map());
  const keys = useRef<Record<string, boolean>>({});
  const { scene } = useThree();

  // SIMPLIFIED KEY TRACKER - Always works anywhere in the document
  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => {
       if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
         if (isGameActive && !isReturning) e.preventDefault();
         keys.current[e.key] = true;
       }
    };
    const handleUp = (e: KeyboardEvent) => {
       if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
         keys.current[e.key] = false;
       }
    };
    window.addEventListener("keydown", handleDown); 
    window.addEventListener("keyup", handleUp);
    return () => { window.removeEventListener("keydown", handleDown); window.removeEventListener("keyup", handleUp); };
  }, [isGameActive, isReturning]);

  const handleGrabAttempt = useCallback((toyBody: any) => {
    if (stateRef.current.isClosing && !stateRef.current.isGrabbed) {
      const toyInfo = toyPool.current.get(toyBody.id) || Array.from(toyPool.current.values()).find(v => (v.api as any).body?.id === toyBody.id);
      if (toyInfo) {
        stateRef.current.isGrabbed = true; stateRef.current.currentToyApi = toyInfo.api; setGrabbedToy(toyInfo.data);
      }
    }
  }, []);

  useFrame((_, delta) => {
    if (!isGameActive && !isReturning) return;
    const [x, y, z] = clawPos;
    const speed = 7 * delta;

    if (isGameActive && !isReturning) {
       const raycaster = new THREE.Raycaster();
       raycaster.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
       const intersects = raycaster.intersectObjects(scene.children, true);
       const pointerOk = intersects.some(hit => (hit.object as any).toyData || (hit.object.parent as any)?.toyData);
       if (pointerOk !== vCanPickUp) setVCanPickUp(pointerOk);
    }

    if (stateRef.current.isGrabbed && stateRef.current.currentToyApi) {
      stateRef.current.currentToyApi.position.set(x, y - 1.8, z);
      stateRef.current.currentToyApi.velocity.set(0, 0, 0);
    } else if (stateRef.current.isClosing) {
      const clawV3 = new THREE.Vector3(x, y - 1.5, z);
      for (const tInfo of Array.from(toyPool.current.values())) {
         if (!tInfo.meshRef) continue;
         const worldPos = new THREE.Vector3().setFromMatrixPosition(tInfo.meshRef.matrixWorld);
         if (clawV3.distanceTo(worldPos) < 2.9) {
            handleGrabAttempt({ id: (tInfo.api as any).body?.id });
            break;
         }
      }
    }

    if (!isLowering && !isReturning && isGameActive) {
      let nx = x; let nz = z;
      if (keys.current["ArrowLeft"]) nx = Math.max(-9, x - speed);
      if (keys.current["ArrowRight"]) nx = Math.min(9, x + speed);
      if (keys.current["ArrowUp"]) nz = Math.max(-9, z - speed);
      if (keys.current["ArrowDown"]) nz = Math.min(9, z + speed);
      if (keys.current[" "]) { 
        setIsLowering(true); setIsClosing(false); stateRef.current.isClosing = false; stateRef.current.isGrabbed = false;
        onGameStateChange("RETURNING"); 
      }
      setClawPos([nx, y, nz]);
    } else if (isLowering) {
      if (y > 2.5) setClawPos([x, y - (speed * 1.5), z]);
      else { 
        if (bottomPauseTimer < 0.6) {
           setBottomPauseTimer(prev => prev + delta);
           setIsClosing(true); stateRef.current.isClosing = true;
        } else {
           setBottomPauseTimer(0); setIsLowering(false); setIsReturning(true); 
        }
      }
    } else if (isReturning) {
      if (y < 8) setClawPos([x, y + (speed * 1.5), z]);
      else {
        const dx = -7.5 - x; const dz = -7.5 - z; const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist > 0.1) setClawPos([x + (dx/dist)*speed, 8, z + (dz/dist)*speed]);
        else {
           if (grabbedToy) {
              const currentItem = grabbedToy; stateRef.current.isGrabbed = false; setGrabbedToy(null);
              setTimeout(() => { onWin(currentItem); setShowWinText(true); setTimeout(() => setShowWinText(false), 3000); onGameStateChange("WIN"); }, 500);
           } else { onDrop(); onGameStateChange("FAIL"); }
           setIsReturning(false); setIsClosing(false); stateRef.current.isClosing = false; setClawPos([0, 8, 0]);
        }
      }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 18, 26]} fov={50} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Physics gravity={[0, -25, 0]} iterations={35}>
        <MachineBox />
        <ContactManager />
        {initialPromotionToys.map((toy: any) => (
          <Toy key={toy.id} data={toy} isGrabbedByTarget={grabbedToy?.id === toy.id} onRefReady={(ref: any, api: any, data: any) => toyPool.current.set(ref.id, { api, data, meshRef: ref })} />
        ))}
        <Claw clawPosition={clawPos} isHandGrabbing={!!grabbedToy || isClosing} isGameActive={isGameActive} onGrabAttempt={handleGrabAttempt} canPickUp={vCanPickUp} />
      </Physics>
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.2} minDistance={10} maxDistance={40} />
      {showWinText && ( <Float speed={5} rotationIntensity={2} floatIntensity={2}> <Text position={[-7.5, 5, -7.5]} fontSize={2} color="#fbbf24">YOU WIN!</Text> </Float> )}
    </>
  );
}

export function Claw3DStage(props: Claw3DStageProps) { 
  return ( 
    <Canvas 
      shadows={{ type: THREE.PCFShadowMap }}
      gl={{ 
        antialias: true, 
        alpha: false, 
      }}
    > 
      <SceneContent {...props} /> 
    </Canvas> 
  ); 
}
interface Claw3DStageProps { toys: ToyData[]; onWin: (toy: ToyData) => void; onDrop: () => void; isGameActive: boolean; onGameStateChange: (state: any) => void; }
