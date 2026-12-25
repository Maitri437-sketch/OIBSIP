import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates procedural canvas textures for crust blistering, tomato sauce,
 * and melted mozzarella so the 3D pizza looks rich without external asset fetches.
 */
function createCrustTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm golden baked dough base
  ctx.fillStyle = '#C98A4B';
  ctx.fillRect(0, 0, size, size);

  // Subtle flour & baked dough variations
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 2 + Math.random() * 14;
    const shade = Math.random();
    if (shade < 0.35) {
      ctx.fillStyle = `rgba(235, 198, 145, ${0.08 + Math.random() * 0.14})`;
    } else if (shade < 0.8) {
      ctx.fillStyle = `rgba(155, 92, 42, ${0.08 + Math.random() * 0.14})`;
    } else {
      // Wood-fired leopard char spots
      ctx.fillStyle = `rgba(42, 22, 12, ${0.25 + Math.random() * 0.35})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCheeseTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Rich tomato sauce perimeter showing through
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, '#B91C1C');
  grad.addColorStop(0.84, '#991B1B');
  grad.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Herb specks in tomato sauce
  for (let i = 0; i < 400; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * size * 0.48;
    ctx.fillStyle = Math.random() > 0.4 ? 'rgba(65, 110, 45, 0.5)' : 'rgba(220, 60, 40, 0.45)';
    ctx.beginPath();
    ctx.arc(size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, 1.8 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic melted mozzarella pools
  for (let i = 0; i < 55; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * size * 0.36;
    const x = size / 2 + Math.cos(a) * d;
    const y = size / 2 + Math.sin(a) * d;
    const rx = 24 + Math.random() * 44;
    const ry = 20 + Math.random() * 38;
    const rot = Math.random() * Math.PI;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const cheeseGrad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    cheeseGrad.addColorStop(0, 'rgba(255, 248, 224, 0.96)');
    cheeseGrad.addColorStop(0.7, 'rgba(250, 228, 178, 0.9)');
    cheeseGrad.addColorStop(1, 'rgba(232, 185, 110, 0.0)');
    ctx.fillStyle = cheeseGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Lightly caramelized cheese blisters
  for (let i = 0; i < 65; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * size * 0.34;
    ctx.fillStyle = `rgba(186, 108, 36, ${0.15 + Math.random() * 0.2})`;
    ctx.beginPath();
    ctx.arc(size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, 4 + Math.random() * 10, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBasilGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.2);
  shape.bezierCurveTo(0.18, -0.14, 0.24, 0.1, 0, 0.26);
  shape.bezierCurveTo(-0.24, 0.1, -0.18, -0.14, 0, -0.2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.015,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Interactive 3D Wood-Fired Artisan Pizza built procedurally with Three.js.
 */
const PizzaModel = () => {
  const groupRef = useRef();
  const embersRef = useRef();

  const textures = useMemo(
    () => ({
      crust: createCrustTexture(),
      cheese: createCheeseTexture(),
    }),
    []
  );

  // Slightly bumpy organic crust geometry
  const crustGeometry = useMemo(() => {
    const geo = new THREE.TorusGeometry(2.05, 0.29, 28, 72);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const angle = Math.atan2(y, x);
      const puff = 1 + Math.sin(angle * 11) * 0.03 + Math.cos(angle * 7 + z * 4) * 0.025;
      pos.setXYZ(i, x * puff, y * puff, z * (1 + Math.sin(angle * 9) * 0.09));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const basilGeometry = useMemo(() => createBasilGeometry(), []);

  // Deterministic, balanced artisan topping placements
  const toppings = useMemo(() => {
    const pepperoni = [
      [0.0, 0.05],
      [0.85, 0.2],
      [-0.82, 0.32],
      [0.25, 0.92],
      [-0.38, -0.88],
      [0.75, -0.68],
      [-0.95, -0.45],
      [1.35, -0.25],
      [-1.32, 0.15],
      [0.12, -1.38],
      [-0.1, 1.42],
      [1.1, 0.96],
      [-1.02, 1.02],
      [1.06, -1.04],
      [-1.12, -0.96],
    ];

    const basil = [
      [0.42, 0.45, 0.6],
      [-0.45, 0.52, -0.8],
      [0.52, -0.35, 1.9],
      [-0.56, -0.32, -2.1],
      [0.02, 1.02, 0.2],
      [-0.08, -1.04, 2.7],
      [1.24, 0.42, -0.4],
      [-1.24, -0.34, 1.2],
    ];

    const olives = [
      [0.45, 0.02],
      [-0.48, 0.04],
      [0.58, 1.26],
      [-0.64, 1.18],
      [0.58, -1.24],
      [-0.68, -1.16],
      [1.46, 0.58],
      [-1.44, -0.62],
      [0.05, 0.55],
    ];

    const mushrooms = [
      [1.18, -0.62, 0.4],
      [-1.15, 0.62, -1.2],
      [0.35, -0.64, 2.1],
      [-0.25, 0.72, 0.9],
      [0.86, 0.68, -0.7],
      [-0.78, -0.72, 1.7],
    ];

    const peppers = [
      [0.65, -0.98, 0.8],
      [-0.86, 0.08, 1.4],
      [0.95, 0.02, -0.6],
      [-0.42, 1.28, 0.3],
      [0.32, -1.18, -1.1],
    ];

    const embers = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      const r = 2.65 + (i % 5) * 0.28;
      return {
        x: Math.cos(a) * r,
        y: -0.4 + ((i * 37) % 100) / 55,
        z: Math.sin(a) * r,
        s: 0.022 + (i % 3) * 0.012,
      };
    });

    return { pepperoni, basil, olives, mushrooms, peppers, embers };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.26;
      groupRef.current.position.y = Math.sin(t * 1.15) * 0.14;
      groupRef.current.rotation.x = 0.42 + Math.sin(t * 0.55) * 0.04;
      groupRef.current.rotation.z = Math.cos(t * 0.45) * 0.03;
    }
    if (embersRef.current) {
      embersRef.current.rotation.y -= delta * 0.18;
    }
  });

  return (
    <group>
      <group ref={groupRef} scale={0.94}>
        {/* Wood-fired crust rim */}
        <mesh geometry={crustGeometry} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.crust}
            roughness={0.78}
            metalness={0.02}
            bumpMap={textures.crust}
            bumpScale={0.045}
          />
        </mesh>

        {/* Dough underside base */}
        <mesh position={[0, -0.09, 0]} receiveShadow>
          <cylinderGeometry args={[2.02, 1.96, 0.22, 64]} />
          <meshStandardMaterial map={textures.crust} color="#b97b42" roughness={0.86} />
        </mesh>

        {/* Tomato sauce + melted mozzarella disc */}
        <mesh position={[0, 0.045, 0]} receiveShadow>
          <cylinderGeometry args={[1.94, 1.96, 0.06, 64]} />
          <meshStandardMaterial
            map={textures.cheese}
            roughness={0.34}
            metalness={0.04}
            bumpMap={textures.cheese}
            bumpScale={0.02}
          />
        </mesh>

        {/* Subtle golden oil sheen ring */}
        <mesh position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1, 1.88, 48]} />
          <meshStandardMaterial
            color="#fff6e0"
            transparent
            opacity={0.06}
            roughness={0.12}
            metalness={0.2}
          />
        </mesh>

        {/* Crispy curled pepperoni cups */}
        {toppings.pepperoni.map(([x, z], idx) => (
          <group key={`pep-${idx}`} position={[x, 0.095, z]} rotation={[0, idx * 0.7, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.21, 0.19, 0.045, 24]} />
              <meshStandardMaterial color="#9E1F1A" roughness={0.42} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.19, 0.022, 10, 24]} />
              <meshStandardMaterial color="#7C1410" roughness={0.55} />
            </mesh>
            <mesh position={[0.05, 0.025, -0.04]}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshStandardMaterial color="#E69A7B" roughness={0.5} />
            </mesh>
            <mesh position={[-0.06, 0.025, 0.05]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#E69A7B" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Fresh curved sweet basil leaves */}
        {toppings.basil.map(([x, z, rot], idx) => (
          <mesh
            key={`basil-${idx}`}
            geometry={basilGeometry}
            position={[x, 0.13, z]}
            rotation={[0.08, rot, -0.06]}
            scale={0.85}
            castShadow
          >
            <meshStandardMaterial color="#2D7A32" roughness={0.38} metalness={0.04} />
          </mesh>
        ))}

        {/* Kalamata black olive rings */}
        {toppings.olives.map(([x, z], idx) => (
          <mesh key={`olive-${idx}`} position={[x, 0.1, z]} rotation={[Math.PI / 2, 0, idx]} castShadow>
            <torusGeometry args={[0.09, 0.036, 12, 20]} />
            <meshStandardMaterial color="#1B191B" roughness={0.28} metalness={0.12} />
          </mesh>
        ))}

        {/* Roasted cremini mushroom slices */}
        {toppings.mushrooms.map(([x, z, rot], idx) => (
          <group key={`mush-${idx}`} position={[x, 0.1, z]} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.01, -0.04]} castShadow>
              <cylinderGeometry args={[0.14, 0.12, 0.035, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#8B6F56" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.008, 0.06]} castShadow>
              <boxGeometry args={[0.075, 0.032, 0.12]} />
              <meshStandardMaterial color="#D6C5B3" roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Golden charred bell pepper strips */}
        {toppings.peppers.map(([x, z, rot], idx) => (
          <mesh key={`pepstrip-${idx}`} position={[x, 0.105, z]} rotation={[0, rot, 0]} castShadow>
            <boxGeometry args={[0.26, 0.032, 0.06]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#EAB308' : '#EA580C'} roughness={0.35} />
          </mesh>
        ))}

        {/* Subtle warm oven glow under-halo */}
        <mesh position={[0, -0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.45, 2.55, 64]} />
          <meshBasicMaterial color="#F97316" transparent opacity={0.14} />
        </mesh>
      </group>

      {/* Orbiting warm spice & ember particles */}
      <group ref={embersRef}>
        {toppings.embers.map((p, idx) => (
          <mesh key={`ember-${idx}`} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[p.s, 8, 8]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#FB923C' : '#FDE68A'} transparent opacity={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export default PizzaModel;
