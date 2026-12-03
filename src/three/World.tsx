import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  cloudTexture,
  dotTexture,
  envelopeBody,
  envelopeFlap,
  envelopeLining,
  glowTexture,
  jasmineTexture,
  letterCard,
  raysTexture,
  sealFace,
} from './textures';
import { pointer } from '../lib/pointer';

export type WorldMode = 'envelope' | 'opening' | 'celestial' | 'ambient' | 'dusk' | 'video';

interface Props {
  mode: WorldMode;
  paused: boolean;
  reducedMotion: boolean;
  lowPower: boolean;
  onOpened: () => void;
  onFlash: () => void;
  onCelestialDone: () => void;
  onReady?: () => void;
}

/** camera का साझा लक्ष्य — GSAP इसे tween करता है, useFrame लागू करता है */
const rig = {
  pos: new THREE.Vector3(0, 0, 7.2),
  look: new THREE.Vector3(0, 0, 0),
  parallax: 1,
};

const ENV_W = 3.2;
const ENV_H = 2.2;
const FLAP_H = 1.36;

function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const v = useMemo(factory, deps);
  useEffect(() => () => v.dispose(), [v]);
  return v;
}

/* ============================ लिफ़ाफ़ा ============================ */

function Envelope({ mode, lowPower, onOpened, onFlash, onBurst }: { mode: WorldMode; lowPower: boolean; onOpened: () => void; onFlash: () => void; onBurst: (p: THREE.Vector3) => void }) {
  const group = useRef<THREE.Group>(null!);
  const flapPivot = useRef<THREE.Group>(null!);
  const seal = useRef<THREE.Group>(null!);
  const letter = useRef<THREE.Group>(null!);
  const { viewport, camera } = useThree();
  const q = lowPower ? 1024 : 2048;

  const body = useDisposable(() => envelopeBody(q, Math.round((q * ENV_H) / ENV_W)), [q]);
  const flap = useDisposable(() => envelopeFlap(q, Math.round((q * FLAP_H) / ENV_W)), [q]);
  const lining = useDisposable(() => envelopeLining(q / 2, Math.round((q / 2) * (FLAP_H / ENV_W))), [q]);
  const card = useDisposable(() => letterCard(q * 0.75, Math.round(q * 0.75 * (1.95 / 2.95))), [q]);
  const sealTex = useDisposable(() => sealFace(lowPower ? 256 : 512), [lowPower]);

  const flapGeo = useDisposable(() => {
    const s = new THREE.Shape();
    s.moveTo(-ENV_W / 2, 0);
    s.lineTo(ENV_W / 2, 0);
    s.lineTo(0.12, -FLAP_H + 0.05);
    s.quadraticCurveTo(0, -FLAP_H - 0.02, -0.12, -FLAP_H + 0.05);
    s.closePath();
    const g = new THREE.ShapeGeometry(s, 8);
    // UV को bounding box में normalize करें (texture के अनुरूप)
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + ENV_W / 2) / ENV_W, 1 + pos.getY(i) / FLAP_H);
    }
    uv.needsUpdate = true;
    return g;
  }, []);

  const sealGeo = useDisposable(() => {
    // कमल-आकार की मुहर — 10 पंखुड़ियाँ
    const s = new THREE.Shape();
    const n = 10;
    const R = 0.36;
    const r = 0.29;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const a0 = a - Math.PI / n;
      const px = Math.cos(a) * R;
      const py = Math.sin(a) * R;
      if (i === 0) s.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      s.quadraticCurveTo(Math.cos(a - Math.PI / n / 2) * R * 1.02, Math.sin(a - Math.PI / n / 2) * R * 1.02, px, py);
      const a1 = a + Math.PI / n;
      s.quadraticCurveTo(Math.cos(a + Math.PI / n / 2) * R * 1.02, Math.sin(a + Math.PI / n / 2) * R * 1.02, Math.cos(a1) * r, Math.sin(a1) * r);
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: lowPower ? 2 : 4, curveSegments: lowPower ? 6 : 12 });
  }, [lowPower]);

  // viewport के अनुसार scale (360px mobile पर भी पूरा दिखे)
  const scale = Math.min(1, (viewport.width * 0.84) / ENV_W, (viewport.height * 0.42) / ENV_H);

  // idle float + parallax tilt
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    if (mode === 'envelope') {
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -0.08 + pointer.y * 0.12, 0.05);
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.22, 0.05);
      group.current.position.y = Math.sin(t * 0.9) * 0.05 - 0.05;
    }
  });

  // खुलने का cinematic timeline
  useEffect(() => {
    if (mode !== 'opening') return;
    const g = group.current;
    const tl = gsap.timeline();
    tl.to(g.rotation, { x: 0, y: 0, duration: 0.5, ease: 'power2.out' }, 0)
      .to(seal.current.scale, { x: 1.14, y: 1.14, z: 1.14, duration: 0.22, ease: 'power2.out' }, 0)
      .call(() => {
        const p = new THREE.Vector3();
        seal.current.getWorldPosition(p);
        onBurst(p);
      }, [], 0.25)
      .to(seal.current.position, { z: 0.9, y: '+=0.25', duration: 0.7, ease: 'power2.in' }, 0.25)
      .to(seal.current.rotation, { z: 1.2, x: -0.6, duration: 0.7, ease: 'power2.in' }, 0.25)
      .to(seal.current.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.55, ease: 'power3.in' }, 0.4)
      .to(flapPivot.current.rotation, { x: -Math.PI * 0.985, duration: 1.35, ease: 'power2.inOut' }, 0.45)
      .to(flapPivot.current.position, { z: -0.03, duration: 0.01 }, 1.1)
      .to(letter.current.position, { y: 1.62, duration: 1.15, ease: 'power3.out' }, 1.45)
      .to(letter.current.position, { z: 0.08, duration: 0.6, ease: 'power2.out' }, 2.2)
      .add(() => {
        const s = scale;
        gsap.to(rig.pos, { x: 0, y: 1.62 * s + group.current.position.y, z: 2.6 * Math.max(0.55, s), duration: 1.55, ease: 'power2.in' });
        gsap.to(rig.look, { x: 0, y: 1.62 * s + group.current.position.y, z: 0, duration: 1.2, ease: 'power2.inOut' });
      }, 1.95)
      .call(onFlash, [], 2.85)
      .call(onOpened, [], 3.55);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // reset (replay)
  useLayoutEffect(() => {
    if (mode === 'envelope') {
      flapPivot.current.rotation.set(0, 0, 0);
      flapPivot.current.position.set(0, ENV_H / 2, 0.021);
      seal.current.position.set(0, ENV_H / 2 - FLAP_H + 0.02, 0.05);
      seal.current.rotation.set(0, 0, 0);
      seal.current.scale.set(1, 1, 1);
      letter.current.position.set(0, 0, 0);
      rig.pos.set(0, 0, 7.2);
      rig.look.set(0, 0, 0);
    }
    void camera;
  }, [mode, camera]);

  const visible = mode === 'envelope' || mode === 'opening';
  const shadows = !lowPower;

  return (
    <group ref={group} scale={scale} visible={visible}>
      {/* मुख्य भाग — मोटाई के लिए box, सामने textured सतह */}
      <mesh castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[ENV_W, ENV_H, 0.03]} />
        <meshStandardMaterial color="#f3e7cd" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.0155]} receiveShadow={shadows}>
        <planeGeometry args={[ENV_W, ENV_H]} />
        <meshStandardMaterial map={body.map} roughnessMap={body.mask} metalnessMap={body.mask} bumpMap={body.mask} bumpScale={0.6} metalness={1} roughness={1} envMapIntensity={1.1} />
      </mesh>
      {/* पत्र — box के भीतर से ऊपर उठता है */}
      <group ref={letter}>
        <mesh position={[0, 0, 0]} castShadow={shadows}>
          <planeGeometry args={[2.95, 1.95]} />
          <meshStandardMaterial map={card.map} roughnessMap={card.mask} metalnessMap={card.mask} bumpMap={card.mask} bumpScale={0.5} metalness={1} roughness={1} envMapIntensity={1.1} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* flap — ऊपरी किनारे पर hinge */}
      <group ref={flapPivot} position={[0, ENV_H / 2, 0.021]}>
        <mesh geometry={flapGeo} castShadow={shadows}>
          <meshStandardMaterial map={flap.map} roughnessMap={flap.mask} metalnessMap={flap.mask} bumpMap={flap.mask} bumpScale={0.6} metalness={1} roughness={1} envMapIntensity={1.1} side={THREE.FrontSide} />
        </mesh>
        <mesh geometry={flapGeo}>
          <meshStandardMaterial map={lining.map} roughnessMap={lining.mask} metalnessMap={lining.mask} metalness={1} roughness={1} envMapIntensity={0.9} side={THREE.BackSide} />
        </mesh>
      </group>
      {/* कमल-मुहर */}
      <group ref={seal} position={[0, ENV_H / 2 - FLAP_H + 0.02, 0.05]}>
        <mesh geometry={sealGeo} castShadow={shadows} position={[0, 0, -0.02]}>
          <meshStandardMaterial color="#a9792f" metalness={0.55} roughness={0.38} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0, 0.0565]}>
          <circleGeometry args={[0.235, 48]} />
          <meshStandardMaterial map={sealTex.map} bumpMap={sealTex.mask} bumpScale={1.4} roughnessMap={sealTex.mask} metalnessMap={sealTex.mask} metalness={1} roughness={1} envMapIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

/* ====================== मुहर टूटने पर स्वर्ण-कण ====================== */

function Burst({ trigger }: { trigger: { p: THREE.Vector3; id: number } | null }) {
  const N = 90;
  const ref = useRef<THREE.Points>(null!);
  const tex = useDisposable(() => dotTexture(), []);
  const data = useMemo(() => ({ pos: new Float32Array(N * 3), vel: new Float32Array(N * 3), life: 0 }), []);
  useEffect(() => {
    if (!trigger) return;
    for (let i = 0; i < N; i++) {
      data.pos.set([trigger.p.x, trigger.p.y, trigger.p.z], i * 3);
      const a = Math.random() * Math.PI * 2;
      const e = (Math.random() - 0.3) * 1.2;
      const s = 0.6 + Math.random() * 1.6;
      data.vel.set([Math.cos(a) * s, Math.sin(a) * s * 0.8 + 0.3, Math.abs(e) * 1.4], i * 3);
    }
    data.life = 1;
  }, [trigger, data]);
  useFrame((_, dt) => {
    if (data.life <= 0 || !ref.current) return;
    data.life -= dt * 0.75;
    for (let i = 0; i < N * 3; i++) data.pos[i] += data.vel[i] * dt;
    for (let i = 1; i < N * 3; i += 3) data.vel[i] -= dt * 0.6;
    const g = ref.current.geometry;
    (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (ref.current.material as THREE.PointsMaterial).opacity = Math.max(0, data.life);
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial map={tex} size={0.09} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} color="#ffe1a0" />
    </points>
  );
}

/* ============================ बादल ============================ */

function Clouds({ mode, count }: { mode: WorldMode; count: number }) {
  const texes = useMemo(() => [cloudTexture(1), cloudTexture(2), cloudTexture(3), cloudTexture(4)], []);
  useEffect(() => () => texes.forEach((t) => t.dispose()), [texes]);
  const clouds = useMemo(() => {
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 2 - rnd() * 56;
      // corridor: बीच का रास्ता खुला
      const x = side * (1.6 + rnd() * 7) + (z < -44 ? (rnd() - 0.5) * 4 : 0);
      return {
        x,
        y: -3.6 + rnd() * 5.5 + (rnd() > 0.7 ? 2.5 : 0),
        z,
        s: 4.5 + rnd() * 4.5,
        speed: (rnd() - 0.5) * 0.12,
        t: i % 4,
        o: 0.55 + rnd() * 0.4,
      };
    });
  }, [count]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const tint = useRef(new THREE.Color('#ffffff'));
  const target = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const cam = state.camera;
    target.set(mode === 'dusk' || mode === 'envelope' || mode === 'opening' ? '#f0c98d' : '#fff4e2');
    tint.current.lerp(target, 0.03);
    const dim = mode === 'dusk' ? 0.42 : mode === 'envelope' || mode === 'opening' ? 0.6 : 1;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const c = clouds[i];
      c.x += c.speed * dt;
      if (c.x > 12) c.x = -12;
      if (c.x < -12) c.x = 12;
      m.position.set(c.x, c.y, c.z);
      m.quaternion.copy(cam.quaternion);
      const dz = cam.position.z - c.z;
      const fade = THREE.MathUtils.clamp((dz - 1.6) / 7, 0, 1) * THREE.MathUtils.clamp((70 - dz) / 20, 0, 1);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, c.o * fade * dim, 0.08);
      mat.color.copy(tint.current);
      m.visible = mat.opacity > 0.01;
    });
  });
  return (
    <group>
      {clouds.map((c, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[c.x, c.y, c.z]} scale={[c.s * 1.7, c.s * 1.1, 1]} renderOrder={-1}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={texes[c.t]} transparent opacity={0} depthWrite={false} fog={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ====================== सूर्य-प्रकाश व किरणें ====================== */

function Sun({ mode }: { mode: WorldMode }) {
  const glow = useDisposable(() => glowTexture(), []);
  const rays = useDisposable(() => raysTexture(), []);
  const raysRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const cam = state.camera;
    raysRef.current.quaternion.copy(cam.quaternion);
    raysRef.current.rotateZ(state.clock.elapsedTime * 0.02);
    glowRef.current.quaternion.copy(cam.quaternion);
    const k = mode === 'dusk' ? 0.35 : mode === 'envelope' || mode === 'opening' ? 0.55 : mode === 'celestial' ? 0.5 : 0.7;
    const rm = raysRef.current.material as THREE.MeshBasicMaterial;
    const gm = glowRef.current.material as THREE.MeshBasicMaterial;
    rm.opacity = THREE.MathUtils.lerp(rm.opacity, 0.55 * k, 0.03);
    gm.opacity = THREE.MathUtils.lerp(gm.opacity, 0.8 * k, 0.03);
  });
  return (
    <group position={[0, 3.2, -60]}>
      <mesh ref={glowRef} scale={30} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={raysRef} scale={120} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={rays} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

/* ====================== चमेली की पंखुड़ियाँ ====================== */

function Petals({ mode, count }: { mode: WorldMode; count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const tex = useDisposable(() => jasmineTexture(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ps = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 12,
        y: Math.random() * 10 - 5,
        z: Math.random(),
        rx: Math.random() * 6,
        ry: Math.random() * 6,
        vr: 0.4 + Math.random() * 1.2,
        vy: 0.25 + Math.random() * 0.35,
        sw: Math.random() * 6,
        s: 0.1 + Math.random() * 0.1,
      })),
    [count],
  );
  useFrame((state, dt) => {
    const cam = state.camera.position;
    const t = state.clock.elapsedTime;
    const far = mode === 'envelope' || mode === 'opening' ? [-15, -8.6] : [-11, -1.6];
    const active = mode === 'dusk' ? 0.35 : 1;
    ps.forEach((p, i) => {
      p.y -= p.vy * dt * (mode === 'celestial' ? 1.3 : 1);
      p.rx += p.vr * dt;
      p.ry += p.vr * dt * 0.7;
      if (p.y < -5.5) {
        p.y = 5.5;
        p.x = (Math.random() - 0.5) * 12;
      }
      const z = far[0] + (far[1] - far[0]) * p.z;
      dummy.position.set(cam.x + p.x + Math.sin(t * 0.6 + p.sw) * 0.4, cam.y + p.y, cam.z + z);
      dummy.rotation.set(p.rx, p.ry, 0);
      dummy.scale.setScalar(i / count < active ? p.s : 0.0001);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}

/* ====================== स्वर्णिम धूलि-कण ====================== */

function Dust({ mode, count }: { mode: WorldMode; count: number }) {
  const ref = useRef<THREE.Points>(null!);
  const tex = useDisposable(() => dotTexture(), []);
  const pos = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) a.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 9, -Math.random() * 12 - 1], i * 3);
    return a;
  }, [count]);
  const seeds = useMemo(() => Float32Array.from({ length: count }, () => Math.random() * 10), [count]);
  useFrame((state, dt) => {
    const cam = state.camera.position;
    ref.current.position.set(cam.x, cam.y, cam.z);
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += dt * (0.05 + (seeds[i] % 1) * 0.08);
      pos[i * 3] += Math.sin(t * 0.3 + seeds[i]) * dt * 0.03;
      if (pos[i * 3 + 1] > 4.5) pos[i * 3 + 1] = -4.5;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    const m = ref.current.material as THREE.PointsMaterial;
    m.opacity = THREE.MathUtils.lerp(m.opacity, mode === 'celestial' ? 0.5 : 0.85, 0.05);
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial map={tex} size={0.06} sizeAttenuation transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} color={mode === 'dusk' ? '#ffb85c' : '#f5d58f'} />
    </points>
  );
}

/* ============================ Camera ============================ */

function CameraRig({ mode, reducedMotion, onCelestialDone }: { mode: WorldMode; reducedMotion: boolean; onCelestialDone: () => void }) {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    let tw: gsap.core.Timeline | null = null;
    if (mode === 'celestial') {
      rig.pos.set(0, 0.4, 9);
      rig.look.set(0, 0.6, -40);
      camera.position.copy(rig.pos);
      tw = gsap.timeline({ onComplete: onCelestialDone });
      tw.to(rig.pos, { z: -24, y: 1.1, duration: reducedMotion ? 2.4 : 5.4, ease: 'power1.inOut' });
      tw.to(rig.look, { y: 2.6, duration: reducedMotion ? 2.4 : 5.4, ease: 'sine.inOut' }, 0);
    } else if (mode === 'ambient' || mode === 'dusk') {
      gsap.to(rig.pos, { x: 0, y: 1.1, z: -24, duration: 1.2, ease: 'power2.out' });
      gsap.to(rig.look, { x: 0, y: 2.6, z: -60, duration: 1.2 });
    }
    return () => {
      tw?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  useFrame((_, dt) => {
    const k = reducedMotion ? 0 : rig.parallax;
    const px = pointer.x * 0.35 * k;
    const py = pointer.y * 0.2 * k;
    const tx = rig.pos.x + px;
    const ty = rig.pos.y + py;
    const a = 1 - Math.pow(0.001, dt);
    camera.position.x += (tx - camera.position.x) * a;
    camera.position.y += (ty - camera.position.y) * a;
    camera.position.z += (rig.pos.z - camera.position.z) * Math.min(1, a * 2.5);
    look.lerp(rig.look, Math.min(1, a * 2));
    camera.lookAt(look);
  });
  return null;
}

/* ====================== Pause → frameloop ====================== */

function FrameControl({ run }: { run: boolean }) {
  const { set, invalidate } = useThree();
  useEffect(() => {
    set({ frameloop: run ? 'always' : 'never' });
    if (run) invalidate();
  }, [run, set, invalidate]);
  return null;
}

/* ============================ World ============================ */

export default function World({ mode, paused, reducedMotion, lowPower: lowInit, onOpened, onFlash, onCelestialDone, onReady }: Props) {
  const [low, setLow] = useState(lowInit);
  const [dpr, setDpr] = useState<[number, number]>(lowInit ? [1, 1.25] : [1, 1.75]);
  const [burst, setBurst] = useState<{ p: THREE.Vector3; id: number } | null>(null);
  const run = !paused && mode !== 'video';

  return (
    <Canvas
      className="world-canvas"
      dpr={dpr}
      shadows={!low}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 40, position: [0, 0, 7.2], near: 0.1, far: 200 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
    >
      <FrameControl run={run} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr([1, 1]);
          setLow(true);
        }}
        flipflops={2}
      />
      <ambientLight intensity={0.55} color="#fff1d6" />
      <hemisphereLight args={['#fff8ea', '#b08d57', 0.6]} />
      <directionalLight
        position={[-2.5, 3.5, 6]}
        intensity={2.3}
        color="#fff3dc"
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <pointLight position={[2.5, -1, 3]} intensity={6} color="#ffd9a0" distance={12} />
      {/* स्वर्ण-पन्नी के प्रतिबिंब हेतु locally-generated environment (कोई network नहीं) */}
      <Environment resolution={low ? 64 : 128} frames={1}>
        <color attach="background" args={['#c9ad74']} />
        <Lightformer intensity={2.2} color="#fff6e0" position={[0, 4, 4]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} color="#ffd59a" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer intensity={0.9} color="#c9a45c" position={[5, -1, 1]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer intensity={0.6} color="#705331" position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
      <CameraRig mode={mode} reducedMotion={reducedMotion} onCelestialDone={onCelestialDone} />
      <Sun mode={mode} />
      <Clouds mode={mode} count={low ? 22 : 36} />
      <Envelope mode={mode} lowPower={low} onOpened={onOpened} onFlash={onFlash} onBurst={(p) => setBurst({ p, id: Date.now() })} />
      <Burst trigger={burst} />
      <Petals mode={mode} count={reducedMotion ? 14 : low ? 34 : 64} />
      <Dust mode={mode} count={reducedMotion ? 60 : low ? 140 : 260} />
    </Canvas>
  );
}
