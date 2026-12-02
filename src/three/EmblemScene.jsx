// Scène 3D du sanctuaire — portage JavaScript de 3d-experience-studio
// (src/three/EmblemScene.tsx). Logo 3D, éclairage, particules et vol identiques.
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

import { EMBLEM_PATH, EMBLEM_SIZE } from "./emblemPath";
import { createGoldMaterialBundle } from "./goldMaterials";
import { useSceneControl } from "./SceneContext";
import { SanctumArchitecture } from "./SanctumArchitecture";
import { MAX_FLIGHT_INDEX, sampleFlight, stationIndexForRoute } from "./sanctumFlight";

const BG = "#0c0b09";
const GOLD = "#dbb965";
const GOLD_BRIGHT = "#f5df97";
const BRONZE = "#b98640";

const EMBLEM_WIDTH = 4.25;
const SCALE = EMBLEM_WIDTH / EMBLEM_SIZE.width;
const EXPLODE_DISTANCE = 1.6;
const FOLLOW = 3.4;
const POINTER_TILT = 0.36;

/** Repères des stations du sanctuaire (accueil), en coordonnées document.
    Même calcul que SceneBackdrop : un seul contrat, `[data-station]`. */
function stationMarks() {
  const nodes = document.querySelectorAll("#sanctum-track [data-station]");
  if (!nodes.length) return null;
  const marks = [];
  nodes.forEach((el) => {
    const index = Number(el.getAttribute("data-station"));
    if (Number.isFinite(index)) marks[index] = el.getBoundingClientRect().top + window.scrollY;
  });
  return marks.length ? marks : null;
}

function progressAtScroll(marks, y) {
  for (let i = marks.length - 1; i >= 0; i -= 1) {
    if (y >= marks[i] - 1) {
      const to = marks[i + 1];
      if (to === undefined) return MAX_FLIGHT_INDEX;
      return i + Math.min(1, Math.max(0, (y - marks[i]) / Math.max(1, to - marks[i])));
    }
  }
  return 0;
}

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function buildOfficialShards() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${EMBLEM_PATH}"/></svg>`;
  const data = new SVGLoader().parse(svg);
  const shapes = data.paths.flatMap((p) => p.toShapes());
  const cx = EMBLEM_SIZE.width / 2;
  const cy = EMBLEM_SIZE.height / 2;

  return shapes
    .map((shape, i) => {
      const pts = shape.getPoints(10);
      const box = new THREE.Box2().setFromPoints(pts);
      const c = box.getCenter(new THREE.Vector2());
      const area = (box.max.x - box.min.x) * (box.max.y - box.min.y);
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 390,
        bevelEnabled: true,
        bevelThickness: 120,
        bevelSize: 58,
        bevelSegments: 5,
        curveSegments: 14,
      });
      geometry.translate(-c.x, -c.y, -195);
      geometry.scale(SCALE, SCALE, SCALE);
      geometry.computeVertexNormals();

      const base = new THREE.Vector3((c.x - cx) * SCALE, (c.y - cy) * SCALE, 0);
      const dir = new THREE.Vector3(base.x, base.y, (seeded(i) - 0.5) * 2.5);
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
      dir.normalize().multiplyScalar(0.72 + seeded(i + 9) * 0.55);
      const spin = new THREE.Vector3(
        (seeded(i + 3) - 0.5) * 2.1,
        (seeded(i + 5) - 0.5) * 2.1,
        (seeded(i + 7) - 0.5) * 1.4
      );
      return { geometry, base, dir, spin, phase: seeded(i + 11) * Math.PI * 2, area };
    })
    .filter((s) => s.area > 40000);
}

function EmblemMonument({
  inputs,
  inspectMode,
  manualExplode,
  targetProgressRef,
  currentProgressRef,
  syncActiveStation,
  onLogoClick,
}) {
  const shards = useMemo(buildOfficialShards, []);
  const materials = useMemo(createGoldMaterialBundle, []);
  const root = useRef(null);
  const spinner = useRef(null);
  const meshes = useRef([]);
  const sweepLight = useRef(null);
  const lookVec = useMemo(() => new THREE.Vector3(), []);
  const filamentGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(shards.length * 2 * 3);
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [shards.length]);
  const filamentMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: GOLD_BRIGHT,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );
  const filamentObj = useMemo(
    () => new THREE.LineSegments(filamentGeo, filamentMat),
    [filamentGeo, filamentMat]
  );

  const cur = useRef({
    explode: 0.9,
    x: 2.35,
    y: 0.45,
    z: -0.6,
    scale: 0.82,
    tilt: -0.2,
    camX: -0.35,
    camY: 0.45,
    camZ: 9.6,
    lookX: 0.4,
    lookY: 0.25,
    lookZ: -2,
    bankZ: 0,
    time: 0,
  });

  useEffect(
    () => () => {
      shards.forEach((s) => s.geometry.dispose());
      materials.dispose();
      filamentGeo.dispose();
      filamentMat.dispose();
    },
    [shards, materials, filamentGeo, filamentMat]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const c = cur.current;
    const inp = inputs.current;
    if (!inp.reduced) c.time += dt;
    const t = c.time;

    const compact = state.size.width < 820;
    const prevProg = currentProgressRef.current;
    currentProgressRef.current = THREE.MathUtils.damp(
      currentProgressRef.current,
      targetProgressRef.current,
      4.6,
      dt
    );
    const velocity = (currentProgressRef.current - prevProg) / Math.max(0.001, dt);

    const sample = sampleFlight(currentProgressRef.current, compact);
    syncActiveStation(sample.activeStation.index);

    const targetX = inspectMode ? sample.camera.x : sample.logoPos.x;
    const targetY = inspectMode ? sample.camera.y + 0.1 : sample.logoPos.y;
    const targetZ = inspectMode ? sample.camera.z - 6.6 : sample.logoPos.z;
    const baseScale = inspectMode ? (compact ? 0.64 : 1.06) : sample.logoScale;
    const fitScale = Math.min(baseScale, (state.viewport.width * 0.82) / EMBLEM_WIDTH);
    const wantExplode = manualExplode
      ? Math.max(1.18, sample.logoExplode + 0.85)
      : sample.logoExplode;

    c.explode = THREE.MathUtils.damp(c.explode, wantExplode, FOLLOW, dt);
    c.x = THREE.MathUtils.damp(c.x, targetX, FOLLOW, dt);
    c.y = THREE.MathUtils.damp(c.y, targetY, FOLLOW, dt);
    c.z = THREE.MathUtils.damp(c.z, targetZ, FOLLOW, dt);
    c.scale = THREE.MathUtils.damp(c.scale, fitScale, FOLLOW, dt);
    c.tilt = THREE.MathUtils.damp(c.tilt, inspectMode ? 0 : sample.logoTiltY, FOLLOW * 0.8, dt);

    const parallaxX = inspectMode ? 0 : inp.pointerX * 0.45;
    const parallaxY = inspectMode ? 0 : -inp.pointerY * 0.25;
    c.camX = THREE.MathUtils.damp(c.camX, sample.camera.x + parallaxX, 4.0, dt);
    c.camY = THREE.MathUtils.damp(c.camY, sample.camera.y + parallaxY, 4.0, dt);
    c.camZ = THREE.MathUtils.damp(c.camZ, sample.camera.z, 4.5, dt);

    c.lookX = THREE.MathUtils.damp(c.lookX, inspectMode ? targetX : sample.lookAt.x, 4.2, dt);
    c.lookY = THREE.MathUtils.damp(c.lookY, inspectMode ? targetY : sample.lookAt.y, 4.2, dt);
    c.lookZ = THREE.MathUtils.damp(c.lookZ, inspectMode ? targetZ : sample.lookAt.z, 4.5, dt);
    c.bankZ = THREE.MathUtils.damp(
      c.bankZ,
      Math.max(-0.08, Math.min(0.08, -velocity * 0.028)),
      4,
      dt
    );

    state.camera.position.set(c.camX, c.camY, c.camZ);
    lookVec.set(c.lookX, c.lookY, c.lookZ);
    state.camera.lookAt(lookVec);
    state.camera.rotation.z += c.bankZ;

    if (root.current) {
      root.current.position.set(c.x, c.y + Math.sin(t * 0.9) * 0.08, c.z);
      root.current.scale.setScalar(c.scale);
    }

    if (spinner.current) {
      const targetRotY = inspectMode
        ? inp.dragRotY + Math.sin(t * 0.32) * 0.1
        : Math.sin(t * 0.3) * 0.34 + inp.pointerX * POINTER_TILT + c.tilt;
      const targetRotX = inspectMode
        ? inp.dragRotX + Math.sin(t * 0.28) * 0.05
        : -inp.pointerY * POINTER_TILT * 0.45 + Math.sin(t * 0.36) * 0.06;
      spinner.current.rotation.y = THREE.MathUtils.damp(
        spinner.current.rotation.y,
        targetRotY,
        4.2,
        dt
      );
      spinner.current.rotation.x = THREE.MathUtils.damp(
        spinner.current.rotation.x,
        targetRotX,
        4.2,
        dt
      );
    }

    const e = c.explode;
    const posAttr = filamentGeo.getAttribute("position");
    shards.forEach((s, i) => {
      const m = meshes.current[i];
      if (!m) return;
      const bob = Math.sin(t * 1.15 + s.phase) * 0.022 * (0.4 + e);
      const px = s.base.x + s.dir.x * e * EXPLODE_DISTANCE;
      const py = s.base.y + s.dir.y * e * EXPLODE_DISTANCE + bob;
      const pz = s.base.z + s.dir.z * e * EXPLODE_DISTANCE;
      m.position.set(px, py, pz);
      m.rotation.set(
        s.spin.x * e * 0.52 + Math.sin(t * 0.7 + s.phase) * 0.035 * e,
        s.spin.y * e * 0.52,
        s.spin.z * e * 0.36
      );
      posAttr.setXYZ(i * 2, 0, 0, 0);
      posAttr.setXYZ(i * 2 + 1, px, py, pz);
    });
    posAttr.needsUpdate = true;
    filamentMat.opacity = Math.min(0.42, Math.max(0, (e - 0.16) * 0.42));

    if (sweepLight.current) {
      sweepLight.current.position.set(
        c.x + Math.cos(t * 0.7) * 3.8,
        c.y + Math.sin(t * 0.48) * 2.2 + 0.9,
        c.z + 3.2
      );
    }
  });

  const matPair = useMemo(
    () => [materials.faceMaterial, materials.bevelMaterial],
    [materials.faceMaterial, materials.bevelMaterial]
  );

  return (
    <>
      <pointLight ref={sweepLight} intensity={16} distance={18} decay={2} color="#fff2c9" />
      <group ref={root}>
        <mesh position={[0, 0, -1.6]} renderOrder={-2}>
          <planeGeometry args={[9.5, 9.5]} />
          <meshBasicMaterial
            map={materials.glowTexture}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        <group
          ref={spinner}
          onClick={(e) => {
            e.stopPropagation();
            onLogoClick();
          }}
        >
          {shards.map((s, i) => (
            <mesh
              key={i}
              ref={(el) => {
                meshes.current[i] = el;
              }}
              geometry={s.geometry}
              material={matPair}
            />
          ))}
          <primitive object={filamentObj} />
        </group>
      </group>
    </>
  );
}

function ReadySignal({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

export default function EmblemScene({ pathname, content }) {
  const wrapper = useRef(null);
  const [reduced, setReduced] = useState(false);
  const {
    inspectMode,
    manualExplode,
    toggleManualExplode,
    targetProgressRef,
    currentProgressRef,
    syncActiveStation,
  } = useSceneControl();
  const inputs = useRef({
    pointerX: 0,
    pointerY: 0,
    dragRotY: 0,
    dragRotX: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    reduced: false,
  });

  // Accessibilité : mouvement réduit + pause quand l'onglet passe en arrière-plan
  // (la scène est persistante, donc le GPU ne doit pas tourner à vide).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      inputs.current.reduced = mq.matches || document.hidden;
      setReduced(mq.matches);
    };
    apply();
    const onVisibility = () => apply();
    mq.addEventListener?.("change", apply);
    document.addEventListener("visibilitychange", onVisibility);

    const onMove = (e) => {
      inputs.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      inputs.current.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
      if (inputs.current.dragging) {
        const dx = e.clientX - inputs.current.lastX;
        const dy = e.clientY - inputs.current.lastY;
        inputs.current.dragRotY += dx * 0.0085;
        inputs.current.dragRotX = Math.max(
          -0.95,
          Math.min(0.95, inputs.current.dragRotX + dy * 0.0065)
        );
        inputs.current.lastX = e.clientX;
        inputs.current.lastY = e.clientY;
      }
    };
    const onUp = () => {
      inputs.current.dragging = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    return () => {
      mq.removeEventListener?.("change", apply);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Hors accueil, la station vient de l'URL. Sur l'accueil, c'est le défilement
  // de la piste du sanctuaire qui pilote le vol (voir SceneBackdrop).
  useEffect(() => {
    if (pathname !== "/") {
      targetProgressRef.current = stationIndexForRoute(pathname);
      return;
    }
    // Retour sur l'accueil (bouton retour, lien depuis une autre page) : le
    // navigateur restaure la position de défilement, donc on recale le vol sur
    // le défilement courant au lieu de rejouer la station 01.
    const marks = stationMarks();
    if (marks) targetProgressRef.current = progressAtScroll(marks, window.scrollY);
  }, [pathname, targetProgressRef]);

  return (
    <div
      ref={wrapper}
      className={`absolute inset-0 pointer-events-auto ${
        inspectMode ? "cursor-grab active:cursor-grabbing" : "cursor-default"
      }`}
      onPointerDown={(e) => {
        if (!inspectMode) return;
        inputs.current.dragging = true;
        inputs.current.lastX = e.clientX;
        inputs.current.lastY = e.clientY;
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [-0.35, 0.45, 9.6], fov: 38, near: 0.1, far: 120 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
      >
        <color attach="background" args={[BG]} />
        <fog attach="fog" args={[BG, 14, 54]} />
        <ambientLight intensity={0.5} color="#fff5dc" />
        <hemisphereLight args={["#fff2cf", "#241b0c", 0.65]} />
        <directionalLight position={[6, 10, 8]} intensity={2.3} color="#fff2d1" />
        <directionalLight position={[-6, 4, -8]} intensity={0.95} color={BRONZE} />
        <pointLight position={[0, 4, -48]} intensity={18} distance={28} decay={2} color={GOLD} />
        <pointLight position={[0, 4, -96]} intensity={18} distance={28} decay={2} color={GOLD} />
        <pointLight
          position={[0, 4, -144]}
          intensity={20}
          distance={30}
          decay={2}
          color={GOLD_BRIGHT}
        />

        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2.8} position={[0, 5.5, 2]} scale={[12, 3, 1]} color="#fff5d9" />
          <Lightformer
            intensity={2.2}
            position={[0.5, 1.2, 8]}
            scale={[14, 9, 1]}
            color="#f8e19d"
          />
          <Lightformer
            intensity={1.7}
            position={[-5.5, 0.5, 1.5]}
            rotation-y={Math.PI / 2}
            scale={[14, 1.4, 1]}
            color="#e5b868"
          />
          <Lightformer
            intensity={1.5}
            position={[5.5, -1, 1.5]}
            rotation-y={-Math.PI / 2}
            scale={[14, 1.8, 1]}
            color="#ffffff"
          />
          <Lightformer
            intensity={0.9}
            position={[0, -5, 0]}
            rotation-x={-Math.PI / 2}
            scale={[12, 12, 1]}
            color="#6e5222"
          />
          <Lightformer
            intensity={1.4}
            position={[0, 1.5, -6]}
            scale={[8, 4, 1]}
            color="#f5d787"
          />
        </Environment>

        <EmblemMonument
          inputs={inputs}
          inspectMode={inspectMode}
          manualExplode={manualExplode}
          targetProgressRef={targetProgressRef}
          currentProgressRef={currentProgressRef}
          syncActiveStation={syncActiveStation}
          onLogoClick={toggleManualExplode}
        />
        <SanctumArchitecture reduced={reduced} content={content} />
        <Sparkles
          count={260}
          position={[0, 1.5, -72]}
          scale={[18, 10, 165]}
          size={2.3}
          speed={0.28}
          opacity={0.72}
          color={GOLD_BRIGHT}
        />

        <ReadySignal onReady={() => wrapper.current?.setAttribute("data-scene-ready", "true")} />
      </Canvas>
    </div>
  );
}
