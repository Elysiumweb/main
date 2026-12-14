// Architecture du sanctuaire 3D — portage JavaScript de 3d-experience-studio
// (src/three/SanctumArchitecture.tsx). Mêmes positions, matériaux et monolithes,
// y compris les affiches 3D de chaque salle éditoriale.
// Les plaques « effectif » et « palmarès » acceptent les données réelles du site
// (`content`, voir useSanctumContent) et retombent sinon sur le contenu de la
// maquette.
import { MeshReflectorMaterial, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { getSanctumPosters, SPECIAL_PANEL_IDS } from "@/data/sanctumContent";
import {
  MAX_FLIGHT_INDEX,
  SANCTUM_STATIONS,
  STATION_SPACING,
  stationIndexForId,
} from "./sanctumFlight";
import {
  createGodRayTexture,
  createMonolithPlaqueTexture,
  createObsidianSurfaceTextures,
} from "./sanctumTextures";

const GOLD = "#dbb965";
const GOLD_BRIGHT = "#f5df97";
const EMBER = "#f06a38";
const OBSIDIAN = "#12100d";
const OBSIDIAN_LIGHT = "#1d1a15";
const CORRIDOR_LENGTH = (SANCTUM_STATIONS.length + 1) * STATION_SPACING;
const CORRIDOR_CENTER = 12 - CORRIDOR_LENGTH / 2;

// Contenu de la maquette de référence, utilisé tant que les données du site
// (effectif Firestore, résultats) ne sont pas disponibles.
const DEFAULT_ROSTER = [
  { eyebrow: "EVA · IGL", headline: "KAELEN", subline: "Capitaine Elysium Alpha.", accent: GOLD },
  { eyebrow: "EVA · Flex", headline: "VALKYR", subline: "Contrôle d'arène & support.", accent: GOLD },
  { eyebrow: "RL · Striker", headline: "AETHER", subline: "Pression offensive 3v3.", accent: EMBER },
  { eyebrow: "RL · Third", headline: "SOLIS", subline: "Verrouillage défensif.", accent: EMBER },
];

const DEFAULT_RESULTS = {
  eyebrow: "Saison 2026 · Palmarès",
  headline: "100% WR",
  subline: "3 victoires récentes sur EVA et Rocket League. Prochain duel : Aegis Vanguard.",
  accent: GOLD,
};

const SPECIAL_POSTER_IDS = new Set(SPECIAL_PANEL_IDS);

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function FloatingMonolithSlab({
  position,
  rotation,
  size = [2.2, 2.8, 0.18],
  eyebrow,
  headline,
  subline,
  accent,
  phase = 0,
  reduced,
}) {
  const groupRef = useRef(null);
  const timeRef = useRef(0);
  const tex = useMemo(
    () => createMonolithPlaqueTexture(eyebrow, headline, subline, accent),
    [eyebrow, headline, subline, accent]
  );

  useEffect(() => () => tex.dispose(), [tex]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!reduced) timeRef.current += Math.min(delta, 0.05);
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.9 + phase) * 0.075;
  });

  const [w, h, d] = size;
  return (
    <group ref={groupRef} position={position} rotation={rotation ?? [0, 0, 0]}>
      <RoundedBox args={[w, h, d]} radius={0.045} smoothness={3} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={OBSIDIAN}
          metalness={0.72}
          roughness={0.34}
          clearcoat={0.3}
          clearcoatRoughness={0.38}
        />
      </RoundedBox>
      <mesh position={[0, 0, d / 2 + 0.008]}>
        <planeGeometry args={[w * 0.94, h * 0.95]} />
        <meshPhysicalMaterial
          map={tex}
          metalness={0.28}
          roughness={0.42}
          clearcoat={0.24}
          clearcoatRoughness={0.36}
          emissive={accent}
          emissiveMap={tex}
          emissiveIntensity={0.12}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, side * (h / 2 + 0.025), 0]}>
          <boxGeometry args={[w + 0.04, 0.028, d + 0.03]} />
          <meshStandardMaterial
            color={accent}
            metalness={1}
            roughness={0.28}
            emissive={accent}
            emissiveIntensity={0.32}
          />
        </mesh>
      ))}
    </group>
  );
}

export function SanctumArchitecture({ reduced, content }) {
  const pillarsRef = useRef(null);
  const stripsRef = useRef(null);
  const wallsRef = useRef(null);
  const ribsRef = useRef(null);
  const seamsRef = useRef(null);
  const shardsRef = useRef(null);
  const goldDustRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const godRayTex = useMemo(createGodRayTexture, []);
  const surfaces = useMemo(createObsidianSurfaceTextures, []);
  const pillarGeometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.055), []);
  const floorMaps = useMemo(() => {
    const colorMap = surfaces.colorMap.clone();
    const roughnessMap = surfaces.roughnessMap.clone();
    const bumpMap = surfaces.bumpMap.clone();
    for (const tex of [colorMap, roughnessMap, bumpMap]) {
      tex.repeat.set(7, Math.round(CORRIDOR_LENGTH / 6.7));
      tex.needsUpdate = true;
    }
    return { colorMap, roughnessMap, bumpMap };
  }, [surfaces]);

  useEffect(
    () => () => {
      godRayTex.dispose();
      pillarGeometry.dispose();
      for (const tex of Object.values(surfaces)) tex.dispose();
      for (const tex of Object.values(floorMaps)) tex.dispose();
    },
    [godRayTex, pillarGeometry, surfaces, floorMaps]
  );

  const roster = content && content.roster ? content.roster : DEFAULT_ROSTER;
  const results = content && content.results ? content.results : DEFAULT_RESULTS;
  const posters = (content && content.posters) || getSanctumPosters("fr");

  const pillarRows = Math.ceil(CORRIDOR_LENGTH / 11.5);
  const pillarCount = pillarRows * 2;
  const gates = useMemo(
    () => Array.from({ length: SANCTUM_STATIONS.length }, (_, i) => -i * STATION_SPACING - 11),
    []
  );

  const basaltShards = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        x: (seeded(i + 3) > 0.5 ? 1 : -1) * (3.6 + seeded(i + 17) * 6.2),
        y: -1.4 + seeded(i + 31) * 7.5,
        z: 6 - seeded(i + 47) * (CORRIDOR_LENGTH - 10),
        sx: 0.08 + seeded(i + 61) * 0.22,
        sy: 0.24 + seeded(i + 79) * 0.68,
        sp: 0.14 + seeded(i + 97) * 0.25,
      })),
    []
  );

  const goldCrystals = useMemo(
    () =>
      Array.from({ length: 160 }, (_, i) => ({
        x: (seeded(i + 201) - 0.5) * 15,
        y: -1.6 + seeded(i + 219) * 6.8,
        z: 8 - seeded(i + 237) * (CORRIDOR_LENGTH - 8),
        s: 0.022 + seeded(i + 253) * 0.058,
        sp: 0.2 + seeded(i + 271) * 0.4,
      })),
    []
  );

  useEffect(() => {
    if (
      !pillarsRef.current ||
      !stripsRef.current ||
      !wallsRef.current ||
      !ribsRef.current ||
      !seamsRef.current
    )
      return;
    for (let row = 0; row < pillarRows; row++) {
      const z = 4 - row * 11.5;
      for (let sideIndex = 0; sideIndex < 2; sideIndex++) {
        const side = sideIndex === 0 ? -1 : 1;
        const i = row * 2 + sideIndex;
        const x = side * 6.6;
        dummy.position.set(x, 2.2, z);
        dummy.rotation.set(0, side * 0.12, side * 0.035);
        dummy.scale.set(0.85, 9.8, 1.35);
        dummy.updateMatrix();
        pillarsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x - side * 0.45, 2.2, z);
        dummy.scale.set(0.035, 9.2, 0.055);
        dummy.updateMatrix();
        stripsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(side * 9.15, 2.3, z - 4.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.32, 8.9, 10.6);
        dummy.updateMatrix();
        wallsRef.current.setMatrixAt(i, dummy.matrix);
      }

      dummy.position.set(0, 7.25, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(18.5, 0.2, 0.42);
      dummy.updateMatrix();
      ribsRef.current.setMatrixAt(row, dummy.matrix);

      dummy.position.set(0, -2.515, z - 5.7);
      dummy.scale.set(6.75, 0.012, 0.022);
      dummy.updateMatrix();
      seamsRef.current.setMatrixAt(row, dummy.matrix);
    }
    for (const ref of [pillarsRef, stripsRef, wallsRef, ribsRef, seamsRef]) {
      ref.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, pillarRows]);

  const timeRef = useRef(0);
  useFrame((_, delta) => {
    if (!reduced) timeRef.current += Math.min(delta, 0.05);
    const t = timeRef.current;

    if (shardsRef.current) {
      basaltShards.forEach((b, i) => {
        dummy.position.set(b.x, b.y + Math.sin(t * b.sp + i) * 0.22, b.z);
        dummy.rotation.set(t * 0.1 + i, t * 0.14 + i * 0.4, i * 0.2);
        dummy.scale.set(b.sx, b.sy, b.sx);
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      });
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (goldDustRef.current) {
      goldCrystals.forEach((g, i) => {
        dummy.position.set(
          g.x + Math.sin(t * 0.25 + i) * 0.16,
          g.y + Math.cos(t * g.sp + i) * 0.2,
          g.z
        );
        dummy.rotation.set(t * 0.4 + i, t * 0.3 + i * 0.5, 0);
        dummy.scale.setScalar(g.s);
        dummy.updateMatrix();
        goldDustRef.current.setMatrixAt(i, dummy.matrix);
      });
      goldDustRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const genericPosters = SANCTUM_STATIONS.filter(
    (station) => !SPECIAL_POSTER_IDS.has(station.id) && posters[station.id]
  );

  return (
    <group>
      {/* Sol d'obsidienne réfléchissant, joints de dilatation compris. */}
      <mesh position={[0, -2.55, CORRIDOR_CENTER]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, CORRIDOR_LENGTH]} />
        <MeshReflectorMaterial
          map={floorMaps.colorMap}
          roughnessMap={floorMaps.roughnessMap}
          bumpMap={floorMaps.bumpMap}
          bumpScale={0.055}
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.95}
          mixStrength={1.1}
          roughness={0.58}
          depthScale={0.35}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#17130d"
          metalness={0.64}
          mirror={0.38}
        />
      </mesh>
      <mesh position={[0, 7.45, CORRIDOR_CENTER]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[19, CORRIDOR_LENGTH]} />
        <meshStandardMaterial
          map={surfaces.colorMap}
          roughnessMap={surfaces.roughnessMap}
          bumpMap={surfaces.bumpMap}
          bumpScale={0.04}
          color="#100e0b"
          metalness={0.45}
          roughness={0.72}
        />
      </mesh>

      {[-3.4, 3.4].map((x) => (
        <mesh key={x} position={[x, -2.52, CORRIDOR_CENTER]}>
          <boxGeometry args={[0.028, 0.012, CORRIDOR_LENGTH - 4]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={1}
            roughness={0.3}
            emissive={GOLD}
            emissiveIntensity={0.24}
          />
        </mesh>
      ))}

      <instancedMesh ref={pillarsRef} args={[pillarGeometry, undefined, pillarCount]} castShadow receiveShadow>
        <meshStandardMaterial
          map={surfaces.colorMap}
          roughnessMap={surfaces.roughnessMap}
          bumpMap={surfaces.bumpMap}
          bumpScale={0.075}
          color="#242019"
          metalness={0.58}
          roughness={0.48}
        />
      </instancedMesh>
      <instancedMesh ref={stripsRef} args={[undefined, undefined, pillarCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={GOLD_BRIGHT}
          metalness={1}
          roughness={0.28}
          emissive={GOLD}
          emissiveIntensity={0.42}
        />
      </instancedMesh>
      <instancedMesh ref={wallsRef} args={[undefined, undefined, pillarCount]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={surfaces.colorMap}
          roughnessMap={surfaces.roughnessMap}
          bumpMap={surfaces.bumpMap}
          bumpScale={0.09}
          color="#15120e"
          metalness={0.36}
          roughness={0.68}
        />
      </instancedMesh>
      <instancedMesh ref={ribsRef} args={[undefined, undefined, pillarRows]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={OBSIDIAN_LIGHT} metalness={0.65} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={seamsRef} args={[undefined, undefined, pillarRows]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#514126" metalness={0.8} roughness={0.55} />
      </instancedMesh>

      {/* Linteaux dorés qui cadrent chaque salle. */}
      {gates.map((gz, i) => (
        <group key={i} position={[0, 5.2, gz]}>
          <RoundedBox args={[14.2, 0.42, 0.75]} radius={0.07} smoothness={3}>
            <meshStandardMaterial
              map={surfaces.colorMap}
              roughnessMap={surfaces.roughnessMap}
              color={OBSIDIAN_LIGHT}
              metalness={0.64}
              roughness={0.42}
            />
          </RoundedBox>
          <mesh position={[0, -0.23, 0]}>
            <boxGeometry args={[13.6, 0.035, 0.12]} />
            <meshStandardMaterial
              color={GOLD_BRIGHT}
              metalness={1}
              roughness={0.25}
              emissive={GOLD}
              emissiveIntensity={0.48}
            />
          </mesh>
        </group>
      ))}

      {/* Rayons de lumière dorée, un par salle. */}
      {SANCTUM_STATIONS.map((station, idx) => (
        <mesh
          key={station.id}
          position={[idx % 2 === 0 ? 1.8 : -1.8, 3.2, station.z - 2]}
          rotation={[0, 0, idx % 2 === 0 ? -0.22 : 0.22]}
          renderOrder={-1}
        >
          <planeGeometry args={[6.8, 12.5]} />
          <meshBasicMaterial
            map={godRayTex}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Affiches 3D des salles éditoriales (actus, médias, staff, …). */}
      {genericPosters.map((station, index) => {
        const copy = posters[station.id];
        const logoX = station.logoOffsetDesktop.x;
        const side = logoX > 0 ? -1 : 1;
        return (
          <FloatingMonolithSlab
            key={station.id}
            position={[side * 3.15, 0.35, station.z - 1.5]}
            rotation={[0, -side * 0.3, 0]}
            size={[2.65, 3.3, 0.2]}
            eyebrow={copy.eyebrow}
            headline={copy.headline}
            subline={copy.subline}
            accent={copy.accent}
            phase={index * 0.63}
            reduced={reduced}
          />
        );
      })}

      {/* Les deux arènes — textes officiels de la maquette. */}
      <FloatingMonolithSlab
        position={[-3.3, 0.35, -STATION_SPACING * stationIndexForId("poles") - 1.2]}
        rotation={[0, 0.34, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Team EVA · Esports Virtual Arenas"
        headline="EVA"
        subline="Esport virtuel en arène. Notre roster EVA représente Elysium en compétition."
        accent={GOLD}
        phase={0.4}
        reduced={reduced}
      />
      <FloatingMonolithSlab
        position={[3.3, 0.35, -STATION_SPACING * stationIndexForId("poles") - 1.2]}
        rotation={[0, -0.34, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Team Rocket League · Football de voitures"
        headline="RL"
        subline="Rocket League — football de voitures. Nouveau pôle RL, même exigence, même écusson."
        accent={EMBER}
        phase={2.1}
        reduced={reduced}
      />

      {/* Galerie des effectifs : quatre stèles joueurs. */}
      {[
        { x: -4, z: -2.4, r: 0.42 },
        { x: -1.4, z: -3.6, r: 0.14 },
        { x: 1.4, z: -3.6, r: -0.14 },
        { x: 4, z: -2.4, r: -0.42 },
      ].map((slot, index) => {
        const player = roster[index];
        if (!player) return null;
        return (
          <FloatingMonolithSlab
            key={player.headline}
            position={[
              slot.x,
              index % 3 === 0 ? 0.3 : 0.5,
              -STATION_SPACING * stationIndexForId("equipe") + slot.z,
            ]}
            rotation={[0, slot.r, 0]}
            size={[1.8, 2.4, 0.16]}
            eyebrow={player.eyebrow}
            headline={player.headline}
            subline={player.subline}
            accent={player.accent}
            phase={index * 0.9}
            reduced={reduced}
          />
        );
      })}

      {results && (
        <FloatingMonolithSlab
          position={[3, 0.45, -STATION_SPACING * stationIndexForId("resultats") - 1.8]}
          rotation={[0, -0.28, 0]}
          size={[2.7, 3.3, 0.22]}
          eyebrow={results.eyebrow}
          headline={results.headline}
          subline={results.subline}
          accent={results.accent}
          phase={1.3}
          reduced={reduced}
        />
      )}
      <FloatingMonolithSlab
        position={[-2.9, 0.4, -STATION_SPACING * stationIndexForId("boutique") - 1.6]}
        rotation={[0, 0.3, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Boutique officielle · 2026"
        headline="49,90 €"
        subline="Un maillot sublimé léger et respirant, conçu pour la compétition comme pour soutenir Elysium au quotidien."
        accent={GOLD}
        phase={0.7}
        reduced={reduced}
      />

      <instancedMesh ref={shardsRef} args={[undefined, undefined, basaltShards.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={OBSIDIAN_LIGHT} metalness={0.66} roughness={0.44} flatShading />
      </instancedMesh>
      <instancedMesh ref={goldDustRef} args={[undefined, undefined, goldCrystals.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={GOLD}
          metalness={0.96}
          roughness={0.28}
          emissive={GOLD}
          emissiveIntensity={0.2}
          flatShading
        />
      </instancedMesh>

      {/* L'autel final reste dans les limites de l'architecture. */}
      <mesh position={[0, -2.48, -MAX_FLIGHT_INDEX * STATION_SPACING - 7]}>
        <boxGeometry args={[8.4, 0.12, 5.2]} />
        <meshStandardMaterial color="#211b11" metalness={0.7} roughness={0.42} />
      </mesh>
    </group>
  );
}

export default SanctumArchitecture;
