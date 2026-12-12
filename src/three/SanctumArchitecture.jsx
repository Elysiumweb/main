// Architecture du sanctuaire 3D — portage JavaScript de 3d-experience-studio
// (src/three/SanctumArchitecture.tsx). Mêmes positions, matériaux et monolithes.
// Les plaques « effectif » et « palmarès » acceptent les données réelles du site
// (`content`, voir useSanctumContent) et retombent sinon sur le contenu de la maquette.
import { MeshReflectorMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SANCTUM_CHAMBERS, STATION_SPACING } from "./sanctumFlight";
import { createGodRayTexture, createMonolithPlaqueTexture } from "./sanctumTextures";
import { chamberCopy } from "../lib/chamberCopy";
import { useLang } from "../lib/i18n";

const GOLD = "#dbb965";
const GOLD_BRIGHT = "#f5df97";
const EMBER = "#f06a38";
const OBSIDIAN = "#12100d";
const OBSIDIAN_LIGHT = "#1d1a15";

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
}) {
  const groupRef = useRef(null);
  const tex = useMemo(
    () => createMonolithPlaqueTexture(eyebrow, headline, subline, accent),
    [eyebrow, headline, subline, accent]
  );

  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = position[1] + Math.sin(t * 0.9 + phase) * 0.1;
  });

  const [w, h, d] = size;
  return (
    <group ref={groupRef} position={position} rotation={rotation ?? [0, 0, 0]}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={OBSIDIAN} metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, d / 2 + 0.008]}>
        <planeGeometry args={[w * 0.92, h * 0.93]} />
        <meshStandardMaterial
          map={tex}
          metalness={0.35}
          roughness={0.45}
          emissive={accent}
          emissiveMap={tex}
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh position={[0, h / 2 + 0.025, 0]}>
        <boxGeometry args={[w + 0.04, 0.03, d + 0.03]} />
        <meshStandardMaterial
          color={accent}
          metalness={1}
          roughness={0.22}
          emissive={accent}
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh position={[0, -h / 2 - 0.025, 0]}>
        <boxGeometry args={[w + 0.04, 0.03, d + 0.03]} />
        <meshStandardMaterial
          color={accent}
          metalness={1}
          roughness={0.22}
          emissive={accent}
          emissiveIntensity={0.45}
        />
      </mesh>
    </group>
  );
}

/** Plaque d'étiquette d'une salle : nom et sous-titre gravés, posés côté libre
    de l'autel (le logo occupe l'autre côté). */
function ChamberPlaque({ chamber, copy }) {
  const plaque = chamber.plaque;
  const tex = useMemo(
    () =>
      createMonolithPlaqueTexture(
        `${chamber.code} · ${copy.eyebrow}`,
        copy.headline,
        copy.subline,
        copy.accent,
        { width: 512, height: 640 }
      ),
    [chamber.code, copy.eyebrow, copy.headline, copy.subline, copy.accent]
  );

  useEffect(() => () => tex.dispose(), [tex]);

  if (!plaque) {
    // Salles du sanctuaire : la mise en scène d'origine suffit.
    return null;
  }

  const [w, h, d] = plaque.size;
  return (
    <group position={[plaque.desktopX, 0.45, chamber.z - 2.1]} rotation={[0, plaque.rotation, 0]}>
      <FloatingMonolithSlab
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        size={[w, h, d]}
        eyebrow={`${chamber.code} · ${copy.eyebrow}`}
        headline={copy.headline}
        subline={copy.subline}
        accent={copy.accent}
        phase={chamber.index * 0.7}
      />
    </group>
  );
}

export function SanctumArchitecture({ reduced, content }) {
  // Les plaques sont gravées dans la langue courante du site.
  const { lang } = useLang();
  const pillarsRef = useRef(null);
  const stripsRef = useRef(null);
  const shardsRef = useRef(null);
  const goldDustRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const godRayTex = useMemo(createGodRayTexture, []);

  useEffect(() => () => godRayTex.dispose(), [godRayTex]);

  const roster = content ? content.roster : DEFAULT_ROSTER;
  const results = content ? content.results : DEFAULT_RESULTS;

  const pillarCount = 30;
  const gates = useMemo(
    () => SANCTUM_CHAMBERS.map((c) => c.z - 11),
    []
  );

  const basaltShards = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        x: (seeded(i + 3) > 0.5 ? 1 : -1) * (3.6 + seeded(i + 17) * 7.5),
        y: -1.4 + seeded(i + 31) * 7.5,
        z: 6 - seeded(i + 47) * 165,
        sx: 0.1 + seeded(i + 61) * 0.24,
        sy: 0.28 + seeded(i + 79) * 0.72,
        sp: 0.14 + seeded(i + 97) * 0.25,
      })),
    []
  );

  const goldCrystals = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        x: (seeded(i + 201) - 0.5) * 15,
        y: -1.6 + seeded(i + 219) * 6.8,
        z: 8 - seeded(i + 237) * 168,
        s: 0.028 + seeded(i + 253) * 0.068,
        sp: 0.2 + seeded(i + 271) * 0.4,
      })),
    []
  );

  useEffect(() => {
    if (!pillarsRef.current || !stripsRef.current) return;
    for (let i = 0; i < pillarCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = 4 - row * 11.5;
      const x = side * 6.6;

      dummy.position.set(x, 2.2, z);
      dummy.rotation.set(0, side * 0.16, side * 0.05);
      dummy.scale.set(0.85, 9.8, 1.35);
      dummy.updateMatrix();
      pillarsRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x - side * 0.45, 2.2, z);
      dummy.rotation.set(0, side * 0.16, side * 0.05);
      dummy.scale.set(0.04, 9.2, 0.06);
      dummy.updateMatrix();
      stripsRef.current.setMatrixAt(i, dummy.matrix);
    }
    pillarsRef.current.instanceMatrix.needsUpdate = true;
    stripsRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  const timeRef = useRef(0);
  useFrame((_, delta) => {
    if (!reduced) timeRef.current += Math.min(delta, 0.05);
    const t = timeRef.current;

    if (shardsRef.current) {
      basaltShards.forEach((b, i) => {
        dummy.position.set(b.x, b.y + Math.sin(t * b.sp + i) * 0.26, b.z);
        dummy.rotation.set(t * 0.12 + i, t * 0.16 + i * 0.4, i * 0.2);
        dummy.scale.set(b.sx, b.sy, b.sx);
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      });
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (goldDustRef.current) {
      goldCrystals.forEach((g, i) => {
        dummy.position.set(
          g.x + Math.sin(t * 0.25 + i) * 0.18,
          g.y + Math.cos(t * g.sp + i) * 0.24,
          g.z
        );
        dummy.rotation.set(t * 0.45 + i, t * 0.35 + i * 0.5, 0);
        dummy.scale.setScalar(g.s);
        dummy.updateMatrix();
        goldDustRef.current.setMatrixAt(i, dummy.matrix);
      });
      goldDustRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Mirror Obsidian Sanctuary Floor */}
      <mesh position={[0, -2.55, -72]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 220]} />
        <MeshReflectorMaterial
          blur={[260, 80]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={1.5}
          roughness={0.52}
          depthScale={0.4}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0e0c09"
          metalness={0.72}
          mirror={0.45}
        />
      </mesh>

      {/* Golden floor guide rails running deep into the corridor */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} position={[x, -2.52, -72]}>
          <boxGeometry args={[0.035, 0.015, 200]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={1}
            roughness={0.25}
            emissive={GOLD}
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {/* Twin Colonnade of Obsidian Monolith Pillars with Gold Inlays */}
      <instancedMesh ref={pillarsRef} args={[undefined, undefined, pillarCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={OBSIDIAN} metalness={0.72} roughness={0.38} />
      </instancedMesh>
      <instancedMesh ref={stripsRef} args={[undefined, undefined, pillarCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={GOLD_BRIGHT}
          metalness={1}
          roughness={0.22}
          emissive={GOLD}
          emissiveIntensity={0.75}
        />
      </instancedMesh>

      {/* Sculpted Golden Portal Lintels framing each 3D Chamber */}
      {gates.map((gz, i) => (
        <group key={i} position={[0, 5.2, gz]}>
          <mesh>
            <boxGeometry args={[14.2, 0.42, 0.75]} />
            <meshStandardMaterial color={OBSIDIAN_LIGHT} metalness={0.75} roughness={0.34} />
          </mesh>
          <mesh position={[0, -0.23, 0]}>
            <boxGeometry args={[13.6, 0.045, 0.14]} />
            <meshStandardMaterial
              color={GOLD_BRIGHT}
              metalness={1}
              roughness={0.2}
              emissive={GOLD}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Volumetric Golden God-Ray Shafts */}
      {SANCTUM_CHAMBERS.map((chamber, idx) => (
        <mesh
          key={idx}
          position={[idx % 2 === 0 ? 1.8 : -1.8, 3.2, chamber.z - 2]}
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

      {/* Plaques d'étiquette de toutes les salles de contenu (08 → 36).
          Le logo 3D occupe le côté opposé : jamais de collision visuelle. */}
      {SANCTUM_CHAMBERS.filter((c) => c.plaque && c.z < -STATION_SPACING * 5).map((chamber) => {
        const copy = chamberCopy(chamber, lang);
        return <ChamberPlaque key={`${chamber.id}-${lang}`} chamber={chamber} copy={copy} />;
      })}

      {/* Station 03: Two Monumental 3D Arena Slabs (EVA & Rocket League) */}
      <FloatingMonolithSlab
        position={[-3.3, 0.35, -STATION_SPACING * 2 - 1.2]}
        rotation={[0, 0.34, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Team EVA · Arène VR"
        headline="EVA"
        subline="Esports Virtual Arenas. Intensité physique et précision tactique en compétition nationale."
        accent={GOLD}
        phase={0.4}
      />
      <FloatingMonolithSlab
        position={[3.3, 0.35, -STATION_SPACING * 2 - 1.2]}
        rotation={[0, -0.34, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Team RL · 3v3"
        headline="RL"
        subline="Rocket League. Nouveau pôle, même exigence, même écusson obsidienne et or divin."
        accent={EMBER}
        phase={2.1}
      />

      {/* Station 04: 3D Curved Hero Monoliths (Roster Gallery) */}
      {roster[0] && (
        <FloatingMonolithSlab
          position={[-4.0, 0.3, -STATION_SPACING * 3 - 2.4]}
          rotation={[0, 0.42, 0]}
          size={[1.8, 2.4, 0.16]}
          eyebrow={roster[0].eyebrow}
          headline={roster[0].headline}
          subline={roster[0].subline}
          accent={roster[0].accent}
          phase={0.2}
        />
      )}
      {roster[1] && (
        <FloatingMonolithSlab
          position={[-1.4, 0.5, -STATION_SPACING * 3 - 3.6]}
          rotation={[0, 0.14, 0]}
          size={[1.8, 2.4, 0.16]}
          eyebrow={roster[1].eyebrow}
          headline={roster[1].headline}
          subline={roster[1].subline}
          accent={roster[1].accent}
          phase={1.1}
        />
      )}
      {roster[2] && (
        <FloatingMonolithSlab
          position={[1.4, 0.5, -STATION_SPACING * 3 - 3.6]}
          rotation={[0, -0.14, 0]}
          size={[1.8, 2.4, 0.16]}
          eyebrow={roster[2].eyebrow}
          headline={roster[2].headline}
          subline={roster[2].subline}
          accent={roster[2].accent}
          phase={2.0}
        />
      )}
      {roster[3] && (
        <FloatingMonolithSlab
          position={[4.0, 0.3, -STATION_SPACING * 3 - 2.4]}
          rotation={[0, -0.42, 0]}
          size={[1.8, 2.4, 0.16]}
          eyebrow={roster[3].eyebrow}
          headline={roster[3].headline}
          subline={roster[3].subline}
          accent={roster[3].accent}
          phase={2.9}
        />
      )}

      {/* Station 05: 3D Victory Scoreboard Altar */}
      {results && (
        <FloatingMonolithSlab
          position={[3.0, 0.45, -STATION_SPACING * 4 - 1.8]}
          rotation={[0, -0.28, 0]}
          size={[2.7, 3.3, 0.22]}
          eyebrow={results.eyebrow}
          headline={results.headline}
          subline={results.subline}
          accent={results.accent}
          phase={1.3}
        />
      )}

      {/* Station 06: 3D Official Merch Pedestal Slab */}
      <FloatingMonolithSlab
        position={[-2.9, 0.4, -STATION_SPACING * 5 - 1.6]}
        rotation={[0, 0.3, 0]}
        size={[2.6, 3.2, 0.22]}
        eyebrow="Official Merch · 2026"
        headline="49,90 €"
        subline="Maillot officiel Elysium 2026 fabriqué en France + manchettes de compétition."
        accent={GOLD}
        phase={0.7}
      />

      {/* Deep Corridor Floating Basalt Shards & Gold Crystals */}
      <instancedMesh ref={shardsRef} args={[undefined, undefined, basaltShards.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={OBSIDIAN_LIGHT} metalness={0.76} roughness={0.36} flatShading />
      </instancedMesh>
      <instancedMesh ref={goldDustRef} args={[undefined, undefined, goldCrystals.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={GOLD}
          metalness={0.96}
          roughness={0.24}
          emissive={GOLD}
          emissiveIntensity={0.32}
          flatShading
        />
      </instancedMesh>
    </group>
  );
}
