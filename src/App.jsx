import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Atom,
  BatteryCharging,
  Brain,
  Dna,
  Download,
  Flame,
  Gauge,
  HeartPulse,
  Microscope,
  Network,
  RefreshCw,
  ShieldAlert,
  Zap,
  Hourglass,
  Pill,
  Wrench,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Moon,
  Sun,
  Sparkles,
  Layers,
  Orbit,
  Cpu,
  Waves,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
} from "recharts";
import jsPDF from "jspdf";
import * as htmlToImage from "html-to-image";
import { mechanismCards, drugPerturbations, assayRecommendations, externalResources } from "./data/mitoKnowledge.js";
import { aaideaBrand, aaideaApps } from "./data/aaideaLinks.js";

const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

const mutationProfiles = {
  WT: {
    label: "AIFM1 wild type",
    nadhBinding: 1.0,
    ak2Recruitment: 1.0,
    diseaseRisk: 0.12,
    note:
      "Normal NADH-sensitive AIFM1 behaviour. AK2 recruitment rises when NADH is high and weakens when NADH is low.",
  },
  G262S: {
    label: "AIFM1 G262S",
    nadhBinding: 0.35,
    ak2Recruitment: 0.35,
    diseaseRisk: 0.78,
    note:
      "Reduced NADH responsiveness. The gatekeeper may fail to recruit AK2 efficiently when energy demand rises.",
  },
  DELTA_R201: {
    label: "AIFM1 ΔR201",
    nadhBinding: 0.85,
    ak2Recruitment: 1.25,
    diseaseRisk: 0.68,
    note:
      "Constitutive-like AK2 recruitment. The switch may become less dependent on NADH and less adaptive.",
  },
  W196A: {
    label: "AIFM1 W196A-like C-loop release",
    nadhBinding: 0.8,
    ak2Recruitment: 1.15,
    diseaseRisk: 0.55,
    note:
      "A constitutive C-loop release model, useful for testing abnormal always-on AK2 recruitment.",
  },
};

const tissueProfiles = {
  Brain: {
    icon: Brain,
    demand: 88,
    glycolysis: 55,
    oxphos: 90,
    calcium: 70,
    vulnerability: 86,
  },
  Heart: {
    icon: HeartPulse,
    demand: 95,
    glycolysis: 45,
    oxphos: 96,
    calcium: 82,
    vulnerability: 88,
  },
  Muscle: {
    icon: Activity,
    demand: 90,
    glycolysis: 72,
    oxphos: 84,
    calcium: 86,
    vulnerability: 74,
  },
  "Immune cell": {
    icon: ShieldAlert,
    demand: 70,
    glycolysis: 82,
    oxphos: 60,
    calcium: 52,
    vulnerability: 66,
  },
  "Cancer cell": {
    icon: Dna,
    demand: 84,
    glycolysis: 92,
    oxphos: 62,
    calcium: 58,
    vulnerability: 80,
  },
  "Reproductive tissue": {
    icon: Atom,
    demand: 83,
    glycolysis: 64,
    oxphos: 82,
    calcium: 60,
    vulnerability: 76,
  },
};

function scoreModel({
  nadh,
  glycolysis,
  oxphos,
  calcium,
  stress,
  if1,
  ant,
  phosphate,
  cristae,
  ak2Tail,
  mutation,
  tissue,
  age,
  nadPool,
  dnaDamage,
  inflammation,
  cd38,
  parp,
  sirtuinDemand,
  precursorSupport,
}) {
  const mut = mutationProfiles[mutation];
  const tissueData = tissueProfiles[tissue];

  const agePenalty = clamp((age - 25) * 0.65, 0, 45);

  const nadConsumption = clamp(
    dnaDamage * 0.28 +
      inflammation * 0.24 +
      cd38 * 0.2 +
      parp * 0.18 +
      sirtuinDemand * 0.1
  );

  const nadRestoration = clamp(nadPool * 0.55 + precursorSupport * 0.32 + glycolysis * 0.08 + oxphos * 0.05);

  const effectiveNad = clamp(nadRestoration - nadConsumption * 0.48 - agePenalty * 0.35);

  const redoxBalance = clamp(
    effectiveNad * 0.48 +
      nadh * 0.32 +
      oxphos * 0.1 -
      stress * 0.1 -
      inflammation * 0.08
  );

  const effectiveNadh = clamp(
    nadh * 0.45 +
      glycolysis * 0.22 +
      oxphos * 0.1 +
      redoxBalance * 0.14 -
      stress * 0.13 +
      tissueData.glycolysis * 0.06
  );

  const aifm1Competence = clamp(mut.nadhBinding * effectiveNadh);
  const ak2Recruitment = clamp(
    effectiveNadh * 0.42 * mut.ak2Recruitment +
      ak2Tail * 0.42 +
      aifm1Competence * 0.16 -
      stress * 0.12
  );

  const substrateSupply = clamp(
    ak2Recruitment * 0.28 +
      ant * 0.26 +
      phosphate * 0.22 +
      cristae * 0.14 +
      oxphos * 0.1
  );

  const calciumBoost = clamp(calcium * 0.6 + tissueData.calcium * 0.4);

  const repairCapacity = clamp(effectiveNad * 0.42 + parp * 0.22 + (100 - dnaDamage) * 0.2 + sirtuinDemand * 0.16);

  const sirtuinFunction = clamp(effectiveNad * 0.55 + sirtuinDemand * 0.25 + (100 - inflammation) * 0.12 + oxphos * 0.08);

  const atpProduction = clamp(
    substrateSupply * 0.32 +
      effectiveNadh * 0.2 +
      effectiveNad * 0.08 +
      oxphos * 0.17 +
      cristae * 0.13 +
      calciumBoost * 0.1 -
      stress * 0.16
  );

  const atpConservation = clamp(
    if1 * 0.35 +
      (100 - stress) * 0.15 +
      (100 - ak2Recruitment) * 0.22 +
      (100 - effectiveNadh) * 0.16 +
      effectiveNad * 0.08
  );

  const wastingRisk = clamp(
    stress * 0.23 +
      (100 - if1) * 0.22 +
      (100 - ant) * 0.14 +
      (100 - phosphate) * 0.1 +
      mut.diseaseRisk * 35 +
      (100 - cristae) * 0.1 +
      inflammation * 0.08
  );

  const agingStress = clamp(
    agePenalty * 0.9 +
      nadConsumption * 0.36 +
      (100 - effectiveNad) * 0.28 +
      dnaDamage * 0.14 +
      inflammation * 0.16
  );

  const diseaseLikeRisk = clamp(
    mut.diseaseRisk * 42 +
      tissueData.vulnerability * 0.17 +
      (100 - atpProduction) * 0.16 +
      stress * 0.13 +
      (100 - ak2Tail) * 0.1 +
      agingStress * 0.18
  );

  const gatekeeperScore = clamp(
    effectiveNadh * 0.22 +
      aifm1Competence * 0.18 +
      ak2Recruitment * 0.18 +
      ant * 0.1 +
      phosphate * 0.07 +
      if1 * 0.05 +
      cristae * 0.08 +
      effectiveNad * 0.12
  );

  let state = "Balanced adaptive state";
  if (atpProduction > 72 && gatekeeperScore > 68) state = "High ATP production mode";
  if (atpConservation > 68 && effectiveNadh < 45) state = "ATP conservation mode";
  if (wastingRisk > 68) state = "ATP wasting risk";
  if (substrateSupply < 45) state = "OXPHOS substrate-limited mode";
  if (diseaseLikeRisk > 70) state = "Mitochondrial disease-like vulnerability";
  if (agingStress > 72 && effectiveNad < 42) state = "NAD⁺ depletion and aging-stress state";

  return {
    agePenalty,
    nadConsumption,
    nadRestoration,
    effectiveNad,
    redoxBalance,
    effectiveNadh,
    aifm1Competence,
    ak2Recruitment,
    substrateSupply,
    calciumBoost,
    repairCapacity,
    sirtuinFunction,
    atpProduction,
    atpConservation,
    wastingRisk,
    agingStress,
    diseaseLikeRisk,
    gatekeeperScore,
    state,
  };
}

function Slider({ label, value, setValue, min = 0, max = 100, suffix = "%" }) {
  return (
    <label className="sliderBox">
      <div className="sliderTop">
        <span>{label}</span>
        <strong>
          {value}
          {suffix}
        </strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
      />
    </label>
  );
}

function Card({ title, icon: Icon, children, className = "" }) {
  return (
    <motion.section
      className={`card ${className}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="cardTitle">
        {Icon && <Icon size={20} />}
        <h2>{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}

function Metric({ label, value, sub }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{Math.round(value)}</strong>
      {sub && <small>{sub}</small>}
    </div>
  );
}

function MitoDiagram({ model }) {
  const ak2X = 52 + model.ak2Recruitment * 0.22;
  const ak2Opacity = 0.35 + model.ak2Recruitment / 150;

  return (
    <div className="mitoWrap">
      <svg viewBox="0 0 900 430" className="mitoSvg" role="img">
        <rect width="900" height="430" className="mitoBackground" />
        <ellipse cx="450" cy="215" rx="385" ry="150" className="mitoBody" />
        <ellipse cx="450" cy="215" rx="330" ry="105" className="mitoMatrix" />

        <path d="M150 220 C230 120, 290 320, 365 210 S510 125, 575 220 S690 310, 760 205" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" opacity="0.45" />
        <path d="M170 245 C250 145, 315 340, 390 235 S525 150, 600 245 S710 335, 780 230" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" opacity="0.35" />

        <g transform="translate(610 170)">
          <circle cx="0" cy="0" r="48" className="proteinBox" />
          <circle cx="0" cy="0" r="25" className="proteinInner" />
          <text x="-38" y="78" fontSize="20" fontWeight="700">ATP synthase</text>
        </g>

        <g transform="translate(500 165)">
          <rect x="-44" y="-30" width="88" height="60" rx="18" className="proteinBox" />
          <text x="-20" y="7" fontSize="22" fontWeight="800">ANT</text>
        </g>

        <g transform="translate(405 265)">
          <rect x="-38" y="-28" width="76" height="56" rx="16" className="proteinBox" />
          <text x="-18" y="7" fontSize="20" fontWeight="800">PiC</text>
        </g>

        <g transform={`translate(${ak2X * 5.8} 125)`} opacity={ak2Opacity}>
          <circle cx="0" cy="0" r="34" className="ak2Node" />
          <text x="-20" y="7" fontSize="22" fontWeight="800" fill="#be123c">AK2</text>
        </g>

        <g transform="translate(295 155)">
          <circle cx="0" cy="0" r="45" className="aifm1Node" />
          <text x="-34" y="7" fontSize="22" fontWeight="800" fill="#2563eb">AIFM1</text>
        </g>

        <g opacity={model.effectiveNadh / 100}>
          <circle cx="247" cy="94" r="18" className="nadhNode" />
          <text x="222" y="65" fontSize="20" fontWeight="800" fill="#16a34a">NADH</text>
          <path d="M260 107 C285 118, 292 132, 296 154" stroke="#16a34a" strokeWidth="4" fill="none" markerEnd="url(#arrow)" />
        </g>

        <g opacity={model.effectiveNad / 100}>
          <circle cx="165" cy="135" r="20" className="nadNode" />
          <text x="132" y="105" fontSize="20" fontWeight="800" fill="#7c3aed">NAD⁺</text>
          <path d="M180 148 C215 160, 242 165, 280 157" stroke="#7c3aed" strokeWidth="4" fill="none" markerEnd="url(#arrow)" />
        </g>

        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L7,3 z" fill="#111827" />
          </marker>
        </defs>

        <path d="M340 150 C390 130, 435 122, 485 122" stroke="#be123c" strokeWidth="4" fill="none" strokeDasharray="10 6" opacity={ak2Opacity} markerEnd="url(#arrow)" />
        <text x="365" y="102" fontSize="18" fontWeight="700">NADH-dependent AK2 recruitment</text>

        <path d="M500 195 C540 210, 575 205, 610 180" stroke="#111827" strokeWidth="3" fill="none" markerEnd="url(#arrow)" />
        <text x="520" y="235" fontSize="17" fontWeight="700">ADP/ATP exchange</text>

        <path d="M646 170 C695 135, 725 130, 765 130" stroke="#111827" strokeWidth="3" fill="none" markerEnd="url(#arrow)" />
        <text x="715" y="112" fontSize="18" fontWeight="800">ATP</text>

        <path d="M760 160 C725 180, 695 192, 652 190" stroke="#111827" strokeWidth="3" fill="none" markerEnd="url(#arrow)" />
        <text x="720" y="190" fontSize="18" fontWeight="800">ADP</text>

        <text x="65" y="390" fontSize="19" fontWeight="700">
          State: {model.state}
        </text>
      </svg>
    </div>
  );
}


function RadialMeter({ label, value, icon: Icon }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamp(value) / 100) * circumference;

  return (
    <div className="radialMeter">
      <svg viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} className="radialTrack" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          className="radialValue"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="73" textAnchor="middle" className="radialNumber">
          {Math.round(value)}
        </text>
      </svg>
      <div className="radialLabel">
        {Icon && <Icon size={16} />}
        <span>{label}</span>
      </div>
    </div>
  );
}

function MitoPhaseSpace({ model }) {
  const x = clamp(model.effectiveNadh);
  const y = clamp(model.substrateSupply);
  const risk = clamp(model.diseaseLikeRisk);

  return (
    <div className="phaseSpace">
      <svg viewBox="0 0 520 360" role="img">
        <defs>
          <linearGradient id="phaseBg" x1="0" x2="1" y1="1" y2="0">
            <stop offset="0%" stopColor="#dbeafe" />
            <stop offset="55%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fee2e2" />
          </linearGradient>
          <linearGradient id="phaseBgDark" x1="0" x2="1" y1="1" y2="0">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="45%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        <rect x="30" y="20" width="450" height="285" rx="24" fill="url(#phaseBg)" stroke="currentColor" opacity="0.95" />
        <line x1="30" y1="162" x2="480" y2="162" stroke="currentColor" strokeDasharray="8 8" opacity="0.28" />
        <line x1="255" y1="20" x2="255" y2="305" stroke="currentColor" strokeDasharray="8 8" opacity="0.28" />

        <text x="55" y="55" className="phaseText">ATP conservation</text>
        <text x="310" y="55" className="phaseText">High ATP production</text>
        <text x="55" y="286" className="phaseText">Substrate-limited</text>
        <text x="300" y="286" className="phaseText">Stress imbalance</text>

        <circle
          cx={30 + (x / 100) * 450}
          cy={305 - (y / 100) * 285}
          r={16 + risk * 0.12}
          className="phaseDot"
        />
        <text x="250" y="340" textAnchor="middle" className="phaseAxis">NADH fuel-gauge signal</text>
        <text x="-165" y="15" transform="rotate(-90)" textAnchor="middle" className="phaseAxis">ADP and substrate supply</text>
      </svg>
    </div>
  );
}

function CristaeAnimation({ cristae, membranePotential, protonLeak, atp }) {
  const leakOpacity = clamp(protonLeak) / 100;
  const potentialOpacity = clamp(membranePotential) / 100;

  return (
    <div className="cristaePanel">
      <svg viewBox="0 0 760 340" role="img">
        <rect width="760" height="340" rx="28" className="visualCanvas" />
        <ellipse cx="380" cy="170" rx="315" ry="112" className="mitoOuter" />
        <ellipse cx="380" cy="170" rx="260" ry="78" className="mitoInner" />

        {Array.from({ length: 7 }).map((_, i) => {
          const x = 145 + i * 78;
          const height = 42 + (cristae / 100) * 48;
          return (
            <path
              key={i}
              d={`M${x} ${170 - height / 2} C${x + 35} ${120}, ${x + 42} ${220}, ${x + 80} ${170 + height / 2}`}
              className="cristaeLine"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          );
        })}

        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i} transform={`translate(${145 + i * 58} ${118 + (i % 2) * 92})`}>
            <circle r="16" className="atpSynthaseDot" />
            <path d="M0 16 L0 42" className="atpStem" />
          </g>
        ))}

        {Array.from({ length: 12 }).map((_, i) => (
          <circle
            key={i}
            cx={120 + i * 48}
            cy={58 + (i % 3) * 72}
            r="5"
            className="protonParticle"
            style={{ opacity: potentialOpacity, animationDelay: `${i * 0.1}s` }}
          />
        ))}

        {Array.from({ length: 8 }).map((_, i) => (
          <path
            key={i}
            d={`M${150 + i * 65} 245 C${165 + i * 65} ${260 + i % 2 * 20}, ${190 + i * 65} 260, ${205 + i * 65} 245`}
            className="leakPath"
            style={{ opacity: leakOpacity }}
          />
        ))}

        <text x="60" y="305" className="visualText">Cristae efficiency: {Math.round(cristae)}%</text>
        <text x="290" y="305" className="visualText">Membrane potential: {Math.round(membranePotential)}%</text>
        <text x="535" y="305" className="visualText">ATP output: {Math.round(atp)}%</text>
      </svg>
    </div>
  );
}

function NetworkMap({ model, rosPressure, antioxidantCapacity, mitophagy, biogenesis }) {
  const nodes = [
    { id: "NAD⁺", x: 90, y: 80, v: model.effectiveNad },
    { id: "NADH", x: 230, y: 70, v: model.effectiveNadh },
    { id: "AIFM1", x: 360, y: 100, v: model.aifm1Competence },
    { id: "AK2", x: 500, y: 90, v: model.ak2Recruitment },
    { id: "ATP", x: 620, y: 175, v: model.atpProduction },
    { id: "ROS", x: 470, y: 250, v: rosPressure },
    { id: "Repair", x: 260, y: 255, v: model.repairCapacity },
    { id: "Mitophagy", x: 110, y: 210, v: mitophagy },
    { id: "Biogenesis", x: 110, y: 300, v: biogenesis },
    { id: "Antioxidant", x: 620, y: 300, v: antioxidantCapacity },
  ];

  const links = [
    ["NAD⁺", "Repair"], ["NAD⁺", "NADH"], ["NADH", "AIFM1"], ["AIFM1", "AK2"],
    ["AK2", "ATP"], ["ATP", "Repair"], ["ROS", "Repair"], ["Antioxidant", "ROS"],
    ["Mitophagy", "ROS"], ["Biogenesis", "ATP"], ["NADH", "ROS"]
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="networkMap">
      <svg viewBox="0 0 720 380" role="img">
        <rect width="720" height="380" rx="28" className="visualCanvas" />
        {links.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={byId[a].x}
            y1={byId[a].y}
            x2={byId[b].x}
            y2={byId[b].y}
            className="networkLine"
          />
        ))}
        {nodes.map((n) => (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
            <circle r={18 + clamp(n.v) * 0.14} className="networkNode" />
            <text y="5" textAnchor="middle" className="networkNodeText">{n.id}</text>
            <text y={34 + clamp(n.v) * 0.05} textAnchor="middle" className="networkValue">{Math.round(n.v)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function VisualModeBanner({ visualMode }) {
  const content = {
    systems: {
      title: "Systems view",
      text: "Focuses on ATP flux, ADP supply, stress adaptation, tissue vulnerability and whole-cell energy state.",
    },
    molecular: {
      title: "Molecular view",
      text: "Focuses on NADH sensing, AIFM1 conformational switching, AK2 recruitment, ANT transport and ATP synthase coupling.",
    },
    disease: {
      title: "Disease view",
      text: "Focuses on mutation burden, mitochondrial vulnerability, ROS pressure, repair limitation and stress-collapse risk.",
    },
    aging: {
      title: "Aging view",
      text: "Focuses on NAD⁺ decline, repair demand, inflammation, sirtuin signalling and cellular maintenance capacity.",
    },
  }[visualMode];

  return (
    <div className="visualModeBanner">
      <Sparkles size={22} />
      <div>
        <strong>{content.title}</strong>
        <p>{content.text}</p>
      </div>
    </div>
  );
}


function ParticleFluxAnimation({ model, rosRisk, membranePotential }) {
  const atpParticles = Array.from({ length: 16 });
  const nadhParticles = Array.from({ length: 12 });
  const rosParticles = Array.from({ length: 10 });

  return (
    <div className="fluxAnimationPanel">
      <svg viewBox="0 0 920 420" role="img">
        <defs>
          <radialGradient id="fluxCore" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#1e3a8a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fluxMembrane" x1="0" x2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#e879f9" />
          </linearGradient>
        </defs>

        <rect width="920" height="420" rx="30" className="visualCanvas" />
        <ellipse cx="460" cy="210" rx="350" ry="120" fill="url(#fluxCore)" />
        <ellipse cx="460" cy="210" rx="350" ry="120" className="fluxOuter" />
        <ellipse cx="460" cy="210" rx="285" ry="82" className="fluxInner" />

        <path className="fluxCristae" d="M180 210 C245 110, 300 310, 360 205 S490 115, 555 210 S680 305, 740 195" />
        <path className="fluxCristae second" d="M200 238 C270 148, 320 325, 390 235 S510 150, 585 238 S700 328, 760 220" />

        <g transform="translate(610 168)">
          <circle r="48" className="fluxComplex" />
          <text y="7" textAnchor="middle" className="fluxLabel">CV</text>
          <text y="72" textAnchor="middle" className="fluxTiny">ATP synthase</text>
        </g>

        <g transform="translate(455 145)">
          <circle r="42" className="fluxComplex blue" />
          <text y="7" textAnchor="middle" className="fluxLabel">AIFM1</text>
        </g>

        <g transform={`translate(${510 + model.ak2Recruitment * 0.9} 95)`}>
          <circle r="34" className="fluxComplex pink" />
          <text y="7" textAnchor="middle" className="fluxLabel">AK2</text>
        </g>

        <g transform="translate(315 165)">
          <circle r="34" className="fluxComplex green" />
          <text y="7" textAnchor="middle" className="fluxLabel">NADH</text>
        </g>

        {nadhParticles.map((_, i) => (
          <circle
            key={`nadh-${i}`}
            r="5"
            className="nadhParticle"
            style={{
              offsetPath: "path('M280 165 C340 90, 410 120, 455 145')",
              animationDelay: `${i * 0.22}s`,
              animationDuration: `${2.2 + (100 - model.effectiveNadh) / 80}s`
            }}
          />
        ))}

        {atpParticles.map((_, i) => (
          <circle
            key={`atp-${i}`}
            r="5"
            className="atpParticle"
            style={{
              offsetPath: "path('M610 168 C690 130, 760 130, 825 95')",
              animationDelay: `${i * 0.16}s`,
              animationDuration: `${2.4 - model.atpProduction / 120}s`
            }}
          />
        ))}

        {rosParticles.map((_, i) => (
          <circle
            key={`ros-${i}`}
            r="4"
            className="rosParticle"
            style={{
              opacity: Math.max(0.15, rosRisk / 100),
              offsetPath: "path('M580 245 C650 300, 735 285, 810 250')",
              animationDelay: `${i * 0.2}s`
            }}
          />
        ))}

        <text x="65" y="54" className="fluxTitle">Animated ATP, NADH and ROS particle flux</text>
        <text x="65" y="82" className="fluxSubtitle">
          ATP output {Math.round(model.atpProduction)}%, NADH signal {Math.round(model.effectiveNadh)}%, membrane potential {Math.round(membranePotential)}%
        </text>
      </svg>
    </div>
  );
}

function EnergyRiverAnimation({ model, rosRisk, resilienceScore }) {
  const waves = Array.from({ length: 7 });

  return (
    <div className="energyRiverPanel">
      <svg viewBox="0 0 920 360" role="img">
        <defs>
          <linearGradient id="riverGradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="35%" stopColor="#38bdf8" />
            <stop offset="70%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#e879f9" />
          </linearGradient>
        </defs>

        <rect width="920" height="360" rx="30" className="visualCanvas" />

        {waves.map((_, i) => (
          <path
            key={i}
            className="energyWave"
            style={{
              animationDelay: `${i * 0.18}s`,
              opacity: 0.18 + i * 0.08,
              strokeWidth: 3 + i * 1.3
            }}
            d={`M40 ${210 - i * 16} C180 ${80 + i * 10}, 300 ${310 - i * 18}, 450 ${190 - i * 9} S700 ${65 + i * 14}, 880 ${190 - i * 11}`}
          />
        ))}

        <g className="energyNode" transform="translate(120 215)">
          <circle r="44" />
          <text y="5">NAD⁺</text>
        </g>

        <g className="energyNode green" transform="translate(300 140)">
          <circle r="44" />
          <text y="5">NADH</text>
        </g>

        <g className="energyNode cyan" transform="translate(475 205)">
          <circle r="48" />
          <text y="5">Gate</text>
        </g>

        <g className="energyNode yellow" transform="translate(665 135)">
          <circle r="48" />
          <text y="5">ATP</text>
        </g>

        <g className="energyNode red" transform="translate(800 240)">
          <circle r="38" />
          <text y="5">ROS</text>
        </g>

        <text x="50" y="48" className="fluxTitle">Energy river, from NAD⁺ maintenance to ATP output</text>
        <text x="50" y="77" className="fluxSubtitle">
          Resilience {Math.round(resilienceScore)}%, ROS risk {Math.round(rosRisk)}%, gatekeeper score {Math.round(model.gatekeeperScore)}%
        </text>
      </svg>
    </div>
  );
}

function StressOrbitAnimation({ model, rosRisk, antioxidantCapacity, mitophagy, biogenesis }) {
  const orbitNodes = [
    { label: "ROS", value: rosRisk, angle: 0 },
    { label: "NAD⁺", value: model.effectiveNad, angle: 60 },
    { label: "Repair", value: model.repairCapacity, angle: 120 },
    { label: "ATP", value: model.atpProduction, angle: 180 },
    { label: "Mito", value: mitophagy, angle: 240 },
    { label: "Bio", value: biogenesis, angle: 300 },
  ];

  const cx = 460;
  const cy = 205;
  const r = 118;

  return (
    <div className="stressOrbitPanel">
      <svg viewBox="0 0 920 410" role="img">
        <rect width="920" height="410" rx="30" className="visualCanvas" />

        <circle cx={cx} cy={cy} r="145" className="orbitRing outer" />
        <circle cx={cx} cy={cy} r="105" className="orbitRing" />
        <circle cx={cx} cy={cy} r="65" className="orbitRing inner" />

        <g className="centralPulse" transform={`translate(${cx} ${cy})`}>
          <circle r="52" />
          <text y="-4">State</text>
          <text y="16">{Math.round(model.gatekeeperScore)}</text>
        </g>

        {orbitNodes.map((n, i) => {
          const rad = (n.angle * Math.PI) / 180;
          const x = cx + Math.cos(rad) * r;
          const y = cy + Math.sin(rad) * r;
          return (
            <g key={n.label} className="orbitNode" transform={`translate(${x} ${y})`}>
              <circle r={26 + n.value * 0.08} />
              <text y="4">{n.label}</text>
              <text y="26">{Math.round(n.value)}</text>
            </g>
          );
        })}

        <path className="orbitTracer" d="M605 205 A145 145 0 1 1 604 204" />
        <text x="50" y="48" className="fluxTitle">Stress orbit, adaptive balance and collapse risk</text>
        <text x="50" y="77" className="fluxSubtitle">
          Antioxidant capacity {Math.round(antioxidantCapacity)}%, mitophagy {Math.round(mitophagy)}%, biogenesis {Math.round(biogenesis)}%
        </text>
      </svg>
    </div>
  );
}

function AnimatedVisualGallery({ model, rosRisk, membranePotential, resilienceScore, antioxidantCapacity, mitophagy, biogenesis }) {
  return (
    <section className="animatedGallery">
      <div className="sectionHeader">
        <p className="eyebrow">Animated scientific visual layer</p>
        <h2>Dynamic mitochondrial bioenergetics animations</h2>
        <p>
          These visual modules replace the publication-oriented section with live, colourful animations that explain energy flow, redox pressure, mitochondrial stress and adaptive resilience.
        </p>
      </div>

      <div className="animationGrid">
        <ParticleFluxAnimation model={model} rosRisk={rosRisk} membranePotential={membranePotential} />
        <EnergyRiverAnimation model={model} rosRisk={rosRisk} resilienceScore={resilienceScore} />
        <StressOrbitAnimation
          model={model}
          rosRisk={rosRisk}
          antioxidantCapacity={antioxidantCapacity}
          mitophagy={mitophagy}
          biogenesis={biogenesis}
        />
      </div>
    </section>
  );
}

function EvidenceBox() {
  return (
    <div className="evidenceBox">
      <div>
        <BookOpen size={24} />
      </div>
      <div>
        <strong>Evidence balance for NAD⁺ biology</strong>
        <p>
          NAD⁺ is central to mitochondrial metabolism, DNA repair and stress-response signalling.
          NAD⁺ decline with aging is strongly supported in animal models and increasingly reported
          in human tissue studies. However, whether NAD⁺ precursors such as NR or NMN reliably
          improve human healthspan remains under active clinical testing. This app treats precursor
          support as a biological scenario, not as medical advice.
        </p>
      </div>
    </div>
  );
}


function MolecularImageCard({ title, subtitle, children }) {
  return (
    <article className="molecularImageCard">
      <div className="molecularImageHeader">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
      <div className="molecularCanvas">
        {children}
      </div>
    </article>
  );
}

function Aifm1Ak2MolecularImage() {
  return (
    <svg viewBox="0 0 760 470" role="img">
      <rect width="760" height="470" fill="#ffffff" />
      <defs>
        <radialGradient id="proteinBlue" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="60%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>
        <radialGradient id="proteinPink" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#ffe4e6" />
          <stop offset="60%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#be123c" />
        </radialGradient>
        <radialGradient id="nadhGreen" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="60%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </radialGradient>
        <filter id="softShadow">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.14"/>
        </filter>
        <marker id="molArrow" markerWidth="12" markerHeight="12" refX="8" refY="4" orient="auto">
          <path d="M0,0 L0,8 L9,4 z" fill="#0f172a" />
        </marker>
      </defs>

      <path d="M75 355 C170 265, 230 410, 330 330 S510 245, 675 330" fill="none" stroke="#cbd5e1" strokeWidth="16" strokeLinecap="round" opacity="0.9" />
      <path d="M95 380 C190 290, 250 430, 350 350 S530 270, 695 350" fill="none" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />

      <g filter="url(#softShadow)">
        <ellipse cx="300" cy="210" rx="95" ry="76" fill="url(#proteinBlue)" />
        <ellipse cx="390" cy="205" rx="88" ry="70" fill="url(#proteinBlue)" opacity="0.92" />
        <circle cx="250" cy="158" r="24" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth="3" />
        <circle cx="425" cy="155" r="22" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth="3" />
        <text x="345" y="215" textAnchor="middle" fontSize="32" fontWeight="900" fill="#ffffff">AIFM1</text>
      </g>

      <g filter="url(#softShadow)">
        <circle cx="230" cy="95" r="36" fill="url(#nadhGreen)" />
        <circle cx="195" cy="92" r="15" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
        <circle cx="266" cy="92" r="15" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
        <text x="230" y="103" textAnchor="middle" fontSize="21" fontWeight="900" fill="#ffffff">NADH</text>
      </g>

      <path d="M240 130 C260 155, 278 170, 300 185" fill="none" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" markerEnd="url(#molArrow)" />

      <g filter="url(#softShadow)">
        <ellipse cx="560" cy="210" rx="75" ry="54" fill="url(#proteinPink)" />
        <text x="560" y="218" textAnchor="middle" fontSize="30" fontWeight="900" fill="#ffffff">AK2</text>
        <path d="M495 235 C465 250, 445 250, 415 235" fill="none" stroke="#be123c" strokeWidth="8" strokeLinecap="round" />
      </g>

      <path d="M470 205 C500 196, 515 198, 535 205" fill="none" stroke="#be123c" strokeWidth="6" strokeDasharray="12 8" markerEnd="url(#molArrow)" />

      <g>
        <circle cx="585" cy="330" r="19" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
        <circle cx="630" cy="330" r="19" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <circle cx="675" cy="330" r="19" fill="#dcfce7" stroke="#16a34a" strokeWidth="4" />
        <text x="585" y="337" textAnchor="middle" fontSize="14" fontWeight="900">ATP</text>
        <text x="630" y="337" textAnchor="middle" fontSize="14" fontWeight="900">AMP</text>
        <text x="675" y="337" textAnchor="middle" fontSize="14" fontWeight="900">ADP</text>
      </g>

      <text x="55" y="56" fontSize="25" fontWeight="900" fill="#0f172a">NADH-controlled AIFM1–AK2 gatekeeper</text>
      <text x="55" y="84" fontSize="15" fontWeight="700" fill="#475569">NADH binding promotes AIFM1-dependent AK2 recruitment near ATP synthesis machinery.</text>
      <text x="55" y="430" fontSize="15" fontWeight="800" fill="#334155">White-background molecular schematic for teaching, reports and scientific communication.</text>
    </svg>
  );
}

function AtpSynthaseMolecularImage() {
  return (
    <svg viewBox="0 0 760 470" role="img">
      <rect width="760" height="470" fill="#ffffff" />
      <defs>
        <linearGradient id="membraneGrad" x1="0" x2="1">
          <stop offset="0%" stopColor="#bfdbfe" />
          <stop offset="50%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
        <radialGradient id="atpGold" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="65%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
        <filter id="atpShadow">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.16"/>
        </filter>
        <marker id="atpArrow" markerWidth="12" markerHeight="12" refX="8" refY="4" orient="auto">
          <path d="M0,0 L0,8 L9,4 z" fill="#0f172a" />
        </marker>
      </defs>

      <rect x="70" y="238" width="620" height="42" rx="21" fill="url(#membraneGrad)" opacity="0.95" />
      <rect x="70" y="295" width="620" height="42" rx="21" fill="url(#membraneGrad)" opacity="0.72" />

      <g filter="url(#atpShadow)" transform="translate(380 238)">
        <ellipse cx="0" cy="-85" rx="105" ry="66" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
        <circle cx="-48" cy="-88" r="30" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <circle cx="0" cy="-102" r="30" fill="#dcfce7" stroke="#16a34a" strokeWidth="4" />
        <circle cx="48" cy="-88" r="30" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
        <text x="0" y="-78" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">F₁</text>

        <rect x="-22" y="-25" width="44" height="126" rx="18" fill="#e0f2fe" stroke="#0284c7" strokeWidth="4" />
        <circle cx="0" cy="118" r="54" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
        <circle cx="0" cy="118" r="30" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <text x="0" y="126" textAnchor="middle" fontSize="19" fontWeight="900">F₀</text>
      </g>

      <path d="M140 156 C205 90, 280 80, 350 132" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" markerEnd="url(#atpArrow)" />
      <text x="137" y="130" fontSize="18" fontWeight="900" fill="#0284c7">ADP + Pi</text>

      <path d="M470 132 C555 70, 635 95, 680 162" fill="none" stroke="#ca8a04" strokeWidth="7" strokeLinecap="round" markerEnd="url(#atpArrow)" />
      <circle cx="685" cy="172" r="34" fill="url(#atpGold)" stroke="#92400e" strokeWidth="4" />
      <text x="685" y="181" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ffffff">ATP</text>

      {Array.from({ length: 10 }).map((_, i) => (
        <circle key={i} cx={120 + i * 55} cy={260 + (i % 2) * 55} r="8" fill="#22c55e" opacity="0.85" />
      ))}

      <text x="55" y="56" fontSize="25" fontWeight="900" fill="#0f172a">ATP synthase molecular turbine</text>
      <text x="55" y="84" fontSize="15" fontWeight="700" fill="#475569">The proton gradient drives ATP synthase to convert ADP and phosphate into ATP.</text>
      <text x="55" y="430" fontSize="15" fontWeight="800" fill="#334155">ATP synthase is shown as a molecular turbine embedded in the inner mitochondrial membrane.</text>
    </svg>
  );
}

function NadRedoxMolecularImage() {
  return (
    <svg viewBox="0 0 760 470" role="img">
      <rect width="760" height="470" fill="#ffffff" />
      <defs>
        <radialGradient id="nadPurple" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#f3e8ff" />
          <stop offset="65%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6b21a8" />
        </radialGradient>
        <radialGradient id="nadhRedoxGreen" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="65%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#166534" />
        </radialGradient>
        <marker id="redoxArrow" markerWidth="12" markerHeight="12" refX="8" refY="4" orient="auto">
          <path d="M0,0 L0,8 L9,4 z" fill="#0f172a" />
        </marker>
      </defs>

      <circle cx="245" cy="225" r="84" fill="url(#nadPurple)" />
      <circle cx="515" cy="225" r="84" fill="url(#nadhRedoxGreen)" />
      <text x="245" y="235" textAnchor="middle" fontSize="38" fontWeight="900" fill="#ffffff">NAD⁺</text>
      <text x="515" y="235" textAnchor="middle" fontSize="38" fontWeight="900" fill="#ffffff">NADH</text>

      <path d="M330 180 C385 120, 450 120, 485 180" fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" markerEnd="url(#redoxArrow)" />
      <path d="M485 270 C430 330, 365 330, 330 270" fill="none" stroke="#7c3aed" strokeWidth="8" strokeLinecap="round" markerEnd="url(#redoxArrow)" />

      <g>
        <circle cx="380" cy="126" r="24" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
        <text x="380" y="134" textAnchor="middle" fontSize="16" fontWeight="900">e⁻</text>
        <text x="380" y="92" textAnchor="middle" fontSize="16" fontWeight="900" fill="#334155">fuel electrons captured</text>
      </g>

      <g>
        <circle cx="380" cy="334" r="24" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <text x="380" y="342" textAnchor="middle" fontSize="15" fontWeight="900">ETC</text>
        <text x="380" y="372" textAnchor="middle" fontSize="16" fontWeight="900" fill="#334155">electrons used for ATP production</text>
      </g>

      <text x="55" y="56" fontSize="25" fontWeight="900" fill="#0f172a">NAD⁺ / NADH redox cycle</text>
      <text x="55" y="84" fontSize="15" fontWeight="700" fill="#475569">NAD⁺ accepts electrons to become NADH. NADH donates electrons to mitochondrial respiration.</text>
      <text x="55" y="430" fontSize="15" fontWeight="800" fill="#334155">This visual links cellular maintenance, energy metabolism and redox state.</text>
    </svg>
  );
}

function CristaeSynthasomeMolecularImage() {
  return (
    <svg viewBox="0 0 760 470" role="img">
      <rect width="760" height="470" fill="#ffffff" />
      <defs>
        <linearGradient id="cristaeBlue" x1="0" x2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <filter id="cristaeShadow">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.14"/>
        </filter>
      </defs>

      <ellipse cx="380" cy="245" rx="315" ry="135" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />
      <ellipse cx="380" cy="245" rx="260" ry="92" fill="#f8fafc" stroke="#64748b" strokeWidth="2" strokeDasharray="10 8" />

      <path d="M130 250 C200 120, 260 380, 335 230 S490 120, 560 250 S635 360, 680 225" fill="none" stroke="url(#cristaeBlue)" strokeWidth="16" strokeLinecap="round" opacity="0.95" />
      <path d="M150 285 C225 165, 285 405, 360 260 S510 165, 580 285 S650 390, 700 260" fill="none" stroke="#bfdbfe" strokeWidth="8" strokeLinecap="round" opacity="0.9" />

      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} filter="url(#cristaeShadow)" transform={`translate(${170 + i * 70} ${165 + (i % 2) * 95})`}>
          <circle r="24" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
          <rect x="-7" y="24" width="14" height="36" rx="7" fill="#facc15" />
        </g>
      ))}

      <g filter="url(#cristaeShadow)">
        <rect x="275" y="330" width="72" height="46" rx="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <text x="311" y="360" textAnchor="middle" fontSize="18" fontWeight="900">ANT</text>

        <rect x="380" y="330" width="72" height="46" rx="18" fill="#dcfce7" stroke="#16a34a" strokeWidth="4" />
        <text x="416" y="360" textAnchor="middle" fontSize="18" fontWeight="900">PiC</text>

        <rect x="485" y="330" width="72" height="46" rx="18" fill="#ffe4e6" stroke="#be123c" strokeWidth="4" />
        <text x="521" y="360" textAnchor="middle" fontSize="18" fontWeight="900">AK2</text>
      </g>

      <text x="55" y="56" fontSize="25" fontWeight="900" fill="#0f172a">Cristae-local ATP synthasome</text>
      <text x="55" y="84" fontSize="15" fontWeight="700" fill="#475569">ATP synthase, ANT, phosphate carrier and AK2 form a local substrate-supply ecosystem.</text>
      <text x="55" y="430" fontSize="15" fontWeight="800" fill="#334155">Cristae architecture helps organise energy production at the inner mitochondrial membrane.</text>
    </svg>
  );
}

function RosStressMolecularImage() {
  return (
    <svg viewBox="0 0 760 470" role="img">
      <rect width="760" height="470" fill="#ffffff" />
      <defs>
        <radialGradient id="rosRed" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#fee2e2" />
          <stop offset="65%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#be123c" />
        </radialGradient>
        <radialGradient id="antiGreen" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="65%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </radialGradient>
        <marker id="stressArrow" markerWidth="12" markerHeight="12" refX="8" refY="4" orient="auto">
          <path d="M0,0 L0,8 L9,4 z" fill="#0f172a" />
        </marker>
      </defs>

      <ellipse cx="360" cy="250" rx="265" ry="105" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
      <path d="M145 250 C210 160, 260 340, 330 240 S465 160, 535 250" fill="none" stroke="#93c5fd" strokeWidth="13" strokeLinecap="round" />

      <g>
        <circle cx="530" cy="150" r="38" fill="url(#rosRed)" />
        <text x="530" y="158" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ffffff">ROS</text>

        <circle cx="610" cy="220" r="28" fill="url(#rosRed)" opacity="0.92" />
        <text x="610" y="227" textAnchor="middle" fontSize="15" fontWeight="900" fill="#ffffff">O₂•</text>

        <circle cx="570" cy="300" r="28" fill="url(#rosRed)" opacity="0.92" />
        <text x="570" y="307" textAnchor="middle" fontSize="15" fontWeight="900" fill="#ffffff">H₂O₂</text>
      </g>

      <g>
        <circle cx="210" cy="150" r="42" fill="url(#antiGreen)" />
        <text x="210" y="158" textAnchor="middle" fontSize="20" fontWeight="900" fill="#ffffff">GSH</text>

        <circle cx="155" cy="220" r="32" fill="#dbeafe" stroke="#2563eb" strokeWidth="4" />
        <text x="155" y="228" textAnchor="middle" fontSize="16" fontWeight="900">SOD</text>

        <circle cx="225" cy="295" r="32" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
        <text x="225" y="303" textAnchor="middle" fontSize="14" fontWeight="900">CAT</text>
      </g>

      <path d="M265 165 C335 130, 425 128, 495 155" fill="none" stroke="#16a34a" strokeWidth="7" strokeLinecap="round" markerEnd="url(#stressArrow)" />
      <path d="M500 292 C420 340, 325 335, 255 295" fill="none" stroke="#be123c" strokeWidth="7" strokeLinecap="round" markerEnd="url(#stressArrow)" />

      <text x="55" y="56" fontSize="25" fontWeight="900" fill="#0f172a">ROS stress and antioxidant defence</text>
      <text x="55" y="84" fontSize="15" fontWeight="700" fill="#475569">Mitochondrial electron pressure can generate ROS, while antioxidant systems buffer damage.</text>
      <text x="55" y="430" fontSize="15" fontWeight="800" fill="#334155">The balance between ROS and antioxidant capacity influences repair demand and resilience.</text>
    </svg>
  );
}

function MolecularWhiteImageGallery() {
  return (
    <section className="molecularWhiteGallery">
      <div className="sectionHeader">
        <p className="eyebrow">White-background molecular image gallery</p>
        <h2>High-impact molecular visuals</h2>
        <p>
          These clean molecular schematics are designed for teaching, app storytelling,
          scientific communication and visually explaining the mitochondrial gatekeeper model.
        </p>
      </div>

      <div className="molecularImageGrid">
        <MolecularImageCard
          title="AIFM1–NADH–AK2 gatekeeper"
          subtitle="NADH-controlled recruitment of AK2"
        >
          <Aifm1Ak2MolecularImage />
        </MolecularImageCard>

        <MolecularImageCard
          title="ATP synthase turbine"
          subtitle="ADP + Pi conversion into ATP"
        >
          <AtpSynthaseMolecularImage />
        </MolecularImageCard>

        <MolecularImageCard
          title="NAD⁺ / NADH redox cycle"
          subtitle="Cellular maintenance and fuel electrons"
        >
          <NadRedoxMolecularImage />
        </MolecularImageCard>

        <MolecularImageCard
          title="Cristae ATP synthasome"
          subtitle="ATP synthase, ANT, PiC and AK2"
        >
          <CristaeSynthasomeMolecularImage />
        </MolecularImageCard>

        <MolecularImageCard
          title="ROS stress balance"
          subtitle="Reactive oxygen species and antioxidant defence"
        >
          <RosStressMolecularImage />
        </MolecularImageCard>
      </div>
    </section>
  );
}

function App() {
  const reportRef = useRef(null);

  const [nadh, setNadh] = useState(72);
  const [glycolysis, setGlycolysis] = useState(72);
  const [oxphos, setOxphos] = useState(78);
  const [calcium, setCalcium] = useState(55);
  const [stress, setStress] = useState(22);
  const [if1, setIf1] = useState(68);
  const [ant, setAnt] = useState(76);
  const [phosphate, setPhosphate] = useState(70);
  const [cristae, setCristae] = useState(74);
  const [ak2Tail, setAk2Tail] = useState(92);
  const [mutation, setMutation] = useState("WT");
  const [tissue, setTissue] = useState("Heart");

  const [age, setAge] = useState(45);
  const [nadPool, setNadPool] = useState(72);
  const [dnaDamage, setDnaDamage] = useState(28);
  const [inflammation, setInflammation] = useState(25);
  const [cd38, setCd38] = useState(32);
  const [parp, setParp] = useState(45);
  const [sirtuinDemand, setSirtuinDemand] = useState(55);
  const [precursorSupport, setPrecursorSupport] = useState(35);

  const [darkMode, setDarkMode] = useState(false);
  const [visualMode, setVisualMode] = useState("systems");
  const [rosPressure, setRosPressure] = useState(35);
  const [antioxidantCapacity, setAntioxidantCapacity] = useState(65);
  const [membranePotential, setMembranePotential] = useState(72);
  const [protonLeak, setProtonLeak] = useState(22);
  const [mitophagy, setMitophagy] = useState(55);
  const [biogenesis, setBiogenesis] = useState(58);

  const model = useMemo(
    () =>
      scoreModel({
        nadh,
        glycolysis,
        oxphos,
        calcium,
        stress,
        if1,
        ant,
        phosphate,
        cristae,
        ak2Tail,
        mutation,
        tissue,
        age,
        nadPool,
        dnaDamage,
        inflammation,
        cd38,
        parp,
        sirtuinDemand,
        precursorSupport,
      }),
    [
      nadh,
      glycolysis,
      oxphos,
      calcium,
      stress,
      if1,
      ant,
      phosphate,
      cristae,
      ak2Tail,
      mutation,
      tissue,
      age,
      nadPool,
      dnaDamage,
      inflammation,
      cd38,
      parp,
      sirtuinDemand,
      precursorSupport,
    ]
  );

  const fluxData = [
    { name: "NAD⁺ pool", value: model.effectiveNad },
    { name: "NADH", value: model.effectiveNadh },
    { name: "AIFM1", value: model.aifm1Competence },
    { name: "AK2", value: model.ak2Recruitment },
    { name: "ADP supply", value: model.substrateSupply },
    { name: "ATP output", value: model.atpProduction },
    { name: "Repair", value: model.repairCapacity },
    { name: "Sirtuins", value: model.sirtuinFunction },
  ];

  const nadData = [
    { name: "NAD⁺ supply", value: model.nadRestoration },
    { name: "NAD⁺ use", value: model.nadConsumption },
    { name: "DNA repair", value: model.repairCapacity },
    { name: "Sirtuins", value: model.sirtuinFunction },
    { name: "Redox", value: model.redoxBalance },
    { name: "Aging stress", value: model.agingStress },
  ];

  const stressData = [
    { name: "Starvation", value: clamp(stress * 0.8 + (100 - glycolysis) * 0.4) },
    { name: "Heat stress", value: clamp(stress * 0.7 + tissueProfiles[tissue].demand * 0.2) },
    { name: "Ca2+ load", value: model.calciumBoost },
    { name: "ATP wasting", value: model.wastingRisk },
    { name: "Disease-like", value: model.diseaseLikeRisk },
    { name: "NAD⁺ stress", value: model.agingStress },
  ];

  const timelineData = Array.from({ length: 10 }).map((_, i) => {
    const pulse = Math.sin(i / 1.8) * 12;
    const ageDrag = model.agePenalty * 0.05 * i;
    return {
      t: `T${i + 1}`,
      ATP: clamp(model.atpProduction + pulse - stress * 0.05 - ageDrag),
      ADP: clamp(model.substrateSupply + pulse * 0.5),
      NADH: clamp(model.effectiveNadh - pulse * 0.3),
      NADplus: clamp(model.effectiveNad - ageDrag + precursorSupport * 0.03 * i),
    };
  });

  const rosRisk = clamp(
    rosPressure * 0.34 +
      (100 - antioxidantCapacity) * 0.26 +
      model.effectiveNadh * 0.14 +
      stress * 0.12 +
      (100 - model.substrateSupply) * 0.14
  );

  const membraneEfficiency = clamp(
    membranePotential * 0.42 +
      (100 - protonLeak) * 0.26 +
      cristae * 0.16 +
      model.substrateSupply * 0.16
  );

  const resilienceScore = clamp(
    mitophagy * 0.22 +
      biogenesis * 0.22 +
      antioxidantCapacity * 0.18 +
      model.effectiveNad * 0.18 +
      model.atpProduction * 0.12 +
      (100 - rosRisk) * 0.08
  );

  const visualSummaryData = [
    { name: "ROS risk", value: rosRisk },
    { name: "Antioxidant", value: antioxidantCapacity },
    { name: "Membrane", value: membraneEfficiency },
    { name: "Mitophagy", value: mitophagy },
    { name: "Biogenesis", value: biogenesis },
    { name: "Resilience", value: resilienceScore },
  ];

  function addReportHeader(pdf, pageTitle) {
    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, 0, 210, 20, "F");

    pdf.setFillColor(37, 99, 235);
    pdf.roundedRect(10, 5, 10, 10, 2, 2, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("aA", 12.2, 12);

    pdf.setFontSize(11);
    pdf.text("aAidea Ltd", 24, 9);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text("MitoGatekeeper Systems Studio", 24, 14);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text(pageTitle, 200, 12, { align: "right" });
  }

  function addReportFooter(pdf, pageNumber) {
    pdf.setDrawColor(226, 232, 240);
    pdf.line(10, 285, 200, 285);

    pdf.setTextColor(100, 116, 139);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text("Educational and hypothesis-generation report, not medical advice.", 10, 291);
    pdf.text(`Page ${pageNumber}`, 200, 291, { align: "right" });
  }

  function addWrappedText(pdf, text, x, y, maxWidth, lineHeight = 5, options = {}) {
    const lines = pdf.splitTextToSize(text, maxWidth);
    pdf.text(lines, x, y, options);
    return y + lines.length * lineHeight;
  }

  function addScoreCard(pdf, x, y, w, h, title, value, subtitle, color = [37, 99, 235]) {
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(x, y, w, h, 3, 3, "FD");

    pdf.setTextColor(71, 85, 105);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text(title.toUpperCase(), x + 4, y + 7);

    pdf.setTextColor(color[0], color[1], color[2]);
    pdf.setFontSize(22);
    pdf.text(String(Math.round(value)), x + 4, y + 19);

    pdf.setTextColor(100, 116, 139);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.text(subtitle, x + 4, y + 27);
  }

  function addProgressBar(pdf, x, y, w, label, value, color = [37, 99, 235]) {
    const v = Math.max(0, Math.min(100, Number(value) || 0));

    pdf.setTextColor(30, 41, 59);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text(label, x, y);

    pdf.setTextColor(71, 85, 105);
    pdf.text(`${Math.round(v)}%`, x + w, y, { align: "right" });

    pdf.setFillColor(226, 232, 240);
    pdf.roundedRect(x, y + 3, w, 4, 2, 2, "F");

    pdf.setFillColor(color[0], color[1], color[2]);
    pdf.roundedRect(x, y + 3, (w * v) / 100, 4, 2, 2, "F");
  }

  function addSectionTitle(pdf, title, x, y) {
    pdf.setTextColor(15, 23, 42);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text(title, x, y);

    pdf.setDrawColor(37, 99, 235);
    pdf.setLineWidth(0.8);
    pdf.line(x, y + 2, x + 42, y + 2);
  }

  async function addElementImage(pdf, selector, x, y, w, maxH) {
    const node = document.querySelector(selector);
    if (!node) return y;

    try {
      const dataUrl = await htmlToImage.toPng(node, {
        backgroundColor: darkMode ? "#020617" : "#ffffff",
        pixelRatio: 2,
        cacheBust: true,
      });

      const props = pdf.getImageProperties(dataUrl);
      const h = Math.min((props.height * w) / props.width, maxH);
      pdf.addImage(dataUrl, "PNG", x, y, w, h);
      return y + h + 5;
    } catch (error) {
      console.warn("Could not capture element for PDF:", selector, error);
      return y;
    }
  }

  function getCurrentReportData() {
    return {
      generated_at: new Date().toISOString(),
      app: "MitoGatekeeper Systems Studio",
      company: aaideaBrand.name,
      company_website: aaideaBrand.website,
      predicted_state: model.state,
      theme: darkMode ? "Dark scientific mode" : "Light publication mode",
      visual_mode: visualMode,
      tissue,
      aifm1_state: mutationProfiles[mutation].label,
      inputs: {
        nadh,
        glycolysis,
        oxphos,
        calcium,
        stress,
        if1,
        ant,
        phosphate,
        cristae,
        ak2Tail,
        age,
        nadPool,
        dnaDamage,
        inflammation,
        cd38,
        parp,
        sirtuinDemand,
        precursorSupport,
        rosPressure,
        antioxidantCapacity,
        membranePotential,
        protonLeak,
        mitophagy,
        biogenesis,
      },
      outputs: {
        gatekeeperScore: model.gatekeeperScore,
        effectiveNad: model.effectiveNad,
        effectiveNadh: model.effectiveNadh,
        aifm1Competence: model.aifm1Competence,
        ak2Recruitment: model.ak2Recruitment,
        substrateSupply: model.substrateSupply,
        atpProduction: model.atpProduction,
        atpConservation: model.atpConservation,
        repairCapacity: model.repairCapacity,
        sirtuinFunction: model.sirtuinFunction,
        agingStress: model.agingStress,
        diseaseLikeRisk: model.diseaseLikeRisk,
        rosRisk,
        membraneEfficiency,
        resilienceScore,
      },
      interpretation: {
        best_next_check:
          model.effectiveNad < 45
            ? "NAD+ / repair demand"
            : rosRisk > 65
            ? "ROS and antioxidant defence"
            : model.substrateSupply < 50
            ? "ADP, ANT and phosphate supply"
            : "ATP flux stability",
        note:
          "Educational and hypothesis-generation model only. Not a diagnostic tool, medical device or treatment recommendation system.",
      },
    };
  }

  function downloadJson() {
    const data = getCurrentReportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "MitoGatekeeper_aAidea_simulation.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCsv() {
    const data = getCurrentReportData();
    const rows = [
      ["section", "parameter", "value"],
      ["metadata", "generated_at", data.generated_at],
      ["metadata", "app", data.app],
      ["metadata", "company", data.company],
      ["metadata", "predicted_state", data.predicted_state],
      ["metadata", "tissue", data.tissue],
      ["metadata", "aifm1_state", data.aifm1_state],
      ...Object.entries(data.inputs).map(([key, value]) => ["input", key, value]),
      ...Object.entries(data.outputs).map(([key, value]) => ["output", key, Math.round(value * 100) / 100]),
      ...Object.entries(data.interpretation).map(([key, value]) => ["interpretation", key, value]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "MitoGatekeeper_aAidea_simulation.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function downloadVisualPng(selector, filename) {
    const node = document.querySelector(selector);
    if (!node) return;

    const dataUrl = await htmlToImage.toPng(node, {
      backgroundColor: darkMode ? "#020617" : "#ffffff",
      pixelRatio: 3,
      cacheBust: true,
    });

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    a.click();
  }

  async function downloadPdf() {
    const pdf = new jsPDF("p", "mm", "a4");
    const generatedAt = new Date().toLocaleString();

    const mainColor = [37, 99, 235];
    const green = [34, 197, 94];
    const amber = [245, 158, 11];
    const red = [239, 68, 68];
    const purple = [124, 58, 237];
    const cyan = [8, 145, 178];

    let page = 1;

    // COVER PAGE
    pdf.setFillColor(2, 6, 23);
    pdf.rect(0, 0, 210, 297, "F");

    pdf.setFillColor(37, 99, 235);
    pdf.circle(42, 44, 16, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("aA", 36.8, 49);

    pdf.setFontSize(11);
    pdf.text("aAidea Ltd", 62, 38);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    pdf.text("AI, molecular biology, biochemistry and scientific software for translational discovery", 62, 45);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(28);
    pdf.text("MitoGatekeeper", 24, 82);
    pdf.text("Systems Studio", 24, 96);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(219, 234, 254);
    addWrappedText(
      pdf,
      "Molecular-to-systems mitochondrial energy report integrating NAD+, NADH, AIFM1, AK2, ATP synthase substrate supply, ROS pressure, cristae architecture, tissue vulnerability and stress adaptation.",
      24,
      112,
      160,
      6
    );

    pdf.setFillColor(15, 23, 42);
    pdf.setDrawColor(51, 65, 85);
    pdf.roundedRect(24, 148, 162, 52, 5, 5, "FD");

    pdf.setTextColor(147, 197, 253);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text("PREDICTED STATE", 34, 162);

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(17);
    addWrappedText(pdf, model.state, 34, 174, 135, 7);

    pdf.setTextColor(203, 213, 225);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(`Generated: ${generatedAt}`, 34, 193);

    pdf.setFillColor(30, 41, 59);
    pdf.roundedRect(24, 220, 162, 30, 5, 5, "F");
    pdf.setTextColor(226, 232, 240);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text("Important note", 34, 232);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    addWrappedText(
      pdf,
      "This report is for education, modelling and hypothesis generation only. It is not a diagnostic tool, medical device or supplement recommendation engine.",
      34,
      241,
      140,
      4
    );

    pdf.setTextColor(148, 163, 184);
    pdf.setFontSize(8);
    pdf.text("https://a-aidea.com", 24, 276);
    pdf.text("Mitochondrial bioenergetics, NAD+ biology and ATP flux interpretation", 186, 276, { align: "right" });

    // PAGE 2 SUMMARY
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Executive Summary");

    addSectionTitle(pdf, "Executive summary", 12, 34);

    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    let y = addWrappedText(
      pdf,
      `The current simulation classifies the system as: ${model.state}. The report integrates NAD+ availability, NADH fuel-gauge signalling, AIFM1 competence, AK2 recruitment, ATP output, substrate supply, ROS risk, mitochondrial resilience and tissue-specific vulnerability.`,
      12,
      45,
      184,
      5
    );

    y += 4;

    addScoreCard(pdf, 12, y, 36, 32, "NAD+ status", model.effectiveNad, "maintenance pool", purple);
    addScoreCard(pdf, 52, y, 36, 32, "NADH signal", model.effectiveNadh, "fuel gauge", green);
    addScoreCard(pdf, 92, y, 36, 32, "ATP output", model.atpProduction, "energy state", amber);
    addScoreCard(pdf, 132, y, 36, 32, "ROS risk", rosRisk, "stress pressure", red);
    addScoreCard(pdf, 172, y, 26, 32, "AK2", model.ak2Recruitment, "recruit", cyan);

    y += 44;

    addSectionTitle(pdf, "Key interpretation", 12, y);
    y += 11;

    const bestNextCheck =
      model.effectiveNad < 45
        ? "NAD+ availability, repair demand, inflammation and PARP/CD38-like consumption."
        : rosRisk > 65
        ? "ROS pressure, antioxidant capacity, electron transport imbalance and membrane potential."
        : model.substrateSupply < 50
        ? "ADP supply, ANT transport, phosphate availability, cristae organisation and AK2 recruitment."
        : "ATP flux stability, mitochondrial resilience and stress-recovery capacity.";

    const interpretationBullets = [
      `Best next check: ${bestNextCheck}`,
      `AIFM1-AK2 gatekeeper activity is estimated from NADH signal, AIFM1 competence and AK2 C-terminal integrity.`,
      `ATP production is interpreted as a combined function of NADH signal, substrate supply, OXPHOS capacity, cristae efficiency and calcium-linked demand.`,
      `NAD+ status is interpreted as the balance between baseline NAD+ supply, precursor-support scenario, age-related pressure, DNA damage, inflammation and maintenance demand.`,
    ];

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    interpretationBullets.forEach((item) => {
      pdf.setTextColor(37, 99, 235);
      pdf.text("•", 14, y);
      pdf.setTextColor(51, 65, 85);
      y = addWrappedText(pdf, item, 19, y, 176, 5);
      y += 2;
    });

    y += 3;
    addSectionTitle(pdf, "Scores", 12, y);
    y += 10;

    addProgressBar(pdf, 14, y, 82, "Gatekeeper score", model.gatekeeperScore, mainColor);
    addProgressBar(pdf, 112, y, 82, "Substrate supply", model.substrateSupply, cyan);
    y += 14;
    addProgressBar(pdf, 14, y, 82, "Repair capacity", model.repairCapacity, purple);
    addProgressBar(pdf, 112, y, 82, "Sirtuin function", model.sirtuinFunction, green);
    y += 14;
    addProgressBar(pdf, 14, y, 82, "Aging stress", model.agingStress, amber);
    addProgressBar(pdf, 112, y, 82, "Disease-like risk", model.diseaseLikeRisk, red);

    addReportFooter(pdf, page);

    // PAGE 3 VISUAL FIGURES
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Visual Dashboard");

    addSectionTitle(pdf, "Captured app visuals", 12, 34);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    y = addWrappedText(
      pdf,
      "The panels below are captured from the interactive dashboard to preserve the visual state of the simulation.",
      12,
      45,
      184,
      5
    );

    y += 4;
    y = await addElementImage(pdf, ".mitoWrap", 12, y, 186, 78);

    const phaseNode = document.querySelector(".phaseSpace");
    const cristaeNode = document.querySelector(".cristaePanel");

    if (phaseNode || cristaeNode) {
      const startY = y + 2;
      if (phaseNode) {
        try {
          const dataUrl = await htmlToImage.toPng(phaseNode, {
            backgroundColor: darkMode ? "#020617" : "#ffffff",
            pixelRatio: 2,
            cacheBust: true,
          });
          pdf.addImage(dataUrl, "PNG", 12, startY, 88, 61);
        } catch (e) {
          console.warn(e);
        }
      }

      if (cristaeNode) {
        try {
          const dataUrl = await htmlToImage.toPng(cristaeNode, {
            backgroundColor: darkMode ? "#020617" : "#ffffff",
            pixelRatio: 2,
            cacheBust: true,
          });
          pdf.addImage(dataUrl, "PNG", 108, startY, 90, 61);
        } catch (e) {
          console.warn(e);
        }
      }

      y = startY + 70;
    }

    addSectionTitle(pdf, "Visual summary values", 12, y);
    y += 11;

    addProgressBar(pdf, 14, y, 82, "Membrane efficiency", membraneEfficiency, cyan);
    addProgressBar(pdf, 112, y, 82, "Resilience score", resilienceScore, green);
    y += 14;
    addProgressBar(pdf, 14, y, 82, "ROS risk", rosRisk, red);
    addProgressBar(pdf, 112, y, 82, "ATP conservation", model.atpConservation, amber);
    y += 14;
    addProgressBar(pdf, 14, y, 82, "AIFM1 competence", model.aifm1Competence, mainColor);
    addProgressBar(pdf, 112, y, 82, "AK2 recruitment", model.ak2Recruitment, purple);

    addReportFooter(pdf, page);

    // PAGE 4 MOLECULAR AND SYSTEMS INTERPRETATION
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Molecular and Systems Interpretation");

    addSectionTitle(pdf, "Molecular interpretation", 12, 34);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    y = 46;
    const molecularText = [
      `NADH signal: ${Math.round(model.effectiveNadh)}%. A higher NADH signal favours the AIFM1-linked recruitment of AK2, supporting local ADP regeneration near ATP synthase.`,
      `AIFM1 competence: ${Math.round(model.aifm1Competence)}%. This represents how well the selected AIFM1 state can respond to NADH in the model.`,
      `AK2 recruitment: ${Math.round(model.ak2Recruitment)}%. This estimates the capacity to position AK2 close to the ATP-producing machinery.`,
      `Substrate supply: ${Math.round(model.substrateSupply)}%. This integrates AK2 recruitment, ANT transport, phosphate supply, OXPHOS capacity and cristae efficiency.`,
    ];

    molecularText.forEach((item) => {
      pdf.setTextColor(37, 99, 235);
      pdf.text("•", 14, y);
      pdf.setTextColor(51, 65, 85);
      y = addWrappedText(pdf, item, 19, y, 176, 5);
      y += 2;
    });

    y += 5;
    addSectionTitle(pdf, "NAD+ and aging-stress interpretation", 12, y);
    y += 11;

    const nadText = [
      `Effective NAD+ status: ${Math.round(model.effectiveNad)}%. This estimates whether NAD+ supply is sufficient relative to cellular maintenance demand.`,
      `NAD+ consumption pressure: ${Math.round(model.nadConsumption)}%. This combines DNA repair demand, inflammation, CD38-like consumption, PARP-like repair demand and sirtuin demand.`,
      `Repair capacity: ${Math.round(model.repairCapacity)}%. Low values suggest that repair and maintenance demand may exceed available NAD+ support.`,
      `Aging stress: ${Math.round(model.agingStress)}%. This combines age-related pressure, NAD+ depletion, damage and inflammatory burden.`,
    ];

    nadText.forEach((item) => {
      pdf.setTextColor(124, 58, 237);
      pdf.text("•", 14, y);
      pdf.setTextColor(51, 65, 85);
      y = addWrappedText(pdf, item, 19, y, 176, 5);
      y += 2;
    });

    y += 5;
    addSectionTitle(pdf, "Tissue and mutation context", 12, y);
    y += 11;

    const tissueText = `Tissue context: ${tissue}. Demand ${tissueProfiles[tissue].demand}%, OXPHOS dependence ${tissueProfiles[tissue].oxphos}%, vulnerability ${tissueProfiles[tissue].vulnerability}%. Selected AIFM1 state: ${mutationProfiles[mutation].label}. ${mutationProfiles[mutation].note}`;
    y = addWrappedText(pdf, tissueText, 12, y, 184, 5);

    addReportFooter(pdf, page);

    // PAGE 5 ASSAYS AND NEXT EXPERIMENTS
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Recommended Experiments");

    addSectionTitle(pdf, "Recommended assays", 12, 34);
    y = 46;

    const customAssays = [];

    if (model.effectiveNad < 50) {
      customAssays.push({
        title: "Low NAD+ status",
        reason: "NAD+ availability appears limiting relative to repair and maintenance demand.",
        assays: "NAD+/NADH metabolomics, PARylation assay, sirtuin activity readout, gamma-H2AX, comet assay.",
      });
    }

    if (rosRisk > 60) {
      customAssays.push({
        title: "High ROS risk",
        reason: "ROS pressure exceeds antioxidant and resilience capacity.",
        assays: "MitoSOX, roGFP, GSH/GSSG, Complex I/III activity, oxidative proteomics.",
      });
    }

    if (model.substrateSupply < 55) {
      customAssays.push({
        title: "Substrate-supply limitation",
        reason: "ATP production may be constrained by ADP regeneration, ANT exchange, phosphate supply or cristae organisation.",
        assays: "Seahorse OCR, ATP assay, ANT expression, phosphate carrier expression, blue native PAGE.",
      });
    }

    if (model.ak2Recruitment < 60) {
      customAssays.push({
        title: "Weak AK2 recruitment",
        reason: "AIFM1-AK2 gatekeeper activity may be insufficient under this state.",
        assays: "AIFM1 co-IP, AK2 pull-down, crosslinking mass spectrometry, NADH measurement, AK2 isoform analysis.",
      });
    }

    if (customAssays.length === 0) {
      customAssays.push({
        title: "Stable state",
        reason: "The model does not identify a severe single bottleneck.",
        assays: "Run comparative perturbation testing, OCR/ECAR profiling, ATP assay and NAD+/NADH metabolomics.",
      });
    }

    customAssays.forEach((item, i) => {
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(12, y, 186, 31, 3, 3, "FD");

      pdf.setTextColor(15, 23, 42);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.text(`${i + 1}. ${item.title}`, 18, y + 8);

      pdf.setTextColor(71, 85, 105);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      addWrappedText(pdf, `Reason: ${item.reason}`, 18, y + 15, 170, 4);
      addWrappedText(pdf, `Assays: ${item.assays}`, 18, y + 23, 170, 4);

      y += 38;
    });

    y += 4;
    addSectionTitle(pdf, "Useful experimental logic", 12, y);
    y += 11;

    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    y = addWrappedText(
      pdf,
      "A useful workflow is to first measure ATP, OCR/ECAR and NAD+/NADH, then test membrane potential, ROS and protein-complex integrity. If the model points specifically to the AIFM1-AK2 axis, use pull-down or crosslinking mass spectrometry to test whether AK2 recruitment changes under nutrient, glycolytic or stress conditions.",
      12,
      y,
      184,
      5
    );

    addReportFooter(pdf, page);

    // PAGE 6 FIGURE LEGENDS AND MODEL ASSUMPTIONS
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Figure Legends and Model Assumptions");

    addSectionTitle(pdf, "Figure legends", 12, 34);
    y = 46;

    const legends = [
      {
        title: "Figure 1. NADH-sensitive AIFM1-AK2 molecular gatekeeper model.",
        text: "The molecular gatekeeper view illustrates how NADH availability influences AIFM1-dependent AK2 recruitment near ANT, phosphate carrier and ATP synthase."
      },
      {
        title: "Figure 2. Mitochondrial phase-space map of energy adaptation.",
        text: "The phase-space map places the simulated state along NADH fuel-gauge signalling and ADP/substrate supply. The marker size reflects disease-like vulnerability."
      },
      {
        title: "Figure 3. Cristae architecture, proton motive force and ATP synthase rows.",
        text: "The cristae panel represents the influence of cristae efficiency, membrane potential, proton leak and ATP synthase organisation on predicted ATP output."
      },
      {
        title: "Figure 4. Molecular-to-systems mitochondrial network map.",
        text: "The network map links NAD+, NADH, AIFM1, AK2, ATP output, ROS, repair, mitophagy, mitochondrial biogenesis and antioxidant buffering."
      }
    ];

    legends.forEach((legend) => {
      pdf.setTextColor(15, 23, 42);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      y = addWrappedText(pdf, legend.title, 12, y, 184, 5);

      pdf.setTextColor(71, 85, 105);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      y = addWrappedText(pdf, legend.text, 12, y + 2, 184, 4.5);
      y += 5;
    });

    y += 3;
    addSectionTitle(pdf, "Model assumptions", 12, y);
    y += 10;

    const assumptions = [
      "The app is designed for education, scientific communication, hypothesis generation and experimental planning.",
      "ATP output is modelled as a systems-level function of NADH signal, AIFM1-AK2 activity, ADP regeneration, ANT transport, phosphate supply, cristae efficiency, OXPHOS capacity and stress load.",
      "NAD+ status is modelled as a balance between NAD+ supply, precursor-support scenario, age-related pressure, DNA repair demand, inflammation, PARP-like activity, CD38-like consumption and sirtuin demand.",
      "The model is not a kinetic ODE model, does not infer patient-specific biology and does not provide clinical or supplement advice."
    ];

    assumptions.forEach((item) => {
      pdf.setTextColor(37, 99, 235);
      pdf.text("•", 14, y);
      pdf.setTextColor(51, 65, 85);
      y = addWrappedText(pdf, item, 19, y, 176, 5);
      y += 2;
    });

    addReportFooter(pdf, page);

    // PAGE 7 MODEL SETTINGS AND RESOURCES
    pdf.addPage();
    page += 1;
    addReportHeader(pdf, "Model Settings and Resources");

    addSectionTitle(pdf, "Selected model settings", 12, 34);

    y = 46;
    const settings = [
      ["Theme", darkMode ? "Dark scientific mode" : "Light publication mode"],
      ["Visual mode", visualMode],
      ["Tissue", tissue],
      ["AIFM1 state", mutationProfiles[mutation].label],
      ["Age", `${age} years`],
      ["NAD+ pool", `${nadPool}%`],
      ["DNA damage", `${dnaDamage}%`],
      ["Inflammation", `${inflammation}%`],
      ["Precursor-support scenario", `${precursorSupport}%`],
      ["ROS pressure", `${rosPressure}%`],
      ["Antioxidant capacity", `${antioxidantCapacity}%`],
      ["Membrane potential", `${membranePotential}%`],
      ["Proton leak", `${protonLeak}%`],
    ];

    pdf.setFontSize(8);
    settings.forEach(([k, v], i) => {
      const rowY = y + i * 7;
      if (i % 2 === 0) {
        pdf.setFillColor(248, 250, 252);
        pdf.rect(12, rowY - 4.5, 186, 6.5, "F");
      }
      pdf.setTextColor(71, 85, 105);
      pdf.setFont("helvetica", "bold");
      pdf.text(k, 16, rowY);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      pdf.text(String(v), 90, rowY);
    });

    y += settings.length * 7 + 8;
    addSectionTitle(pdf, "Linked aAidea app ecosystem", 12, y);
    y += 10;

    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);

    const appLinks = aaideaApps.slice(0, 8);
    appLinks.forEach((app) => {
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(37, 99, 235);
      pdf.textWithLink(app.name, 14, y, { url: app.url });
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(71, 85, 105);
      y = addWrappedText(pdf, `, ${app.category}. ${app.description}`, 14 + pdf.getTextWidth(app.name) + 1, y, 160, 4);
      y += 3;
    });

    y += 4;
    addSectionTitle(pdf, "Scientific caution", 12, y);
    y += 10;

    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    addWrappedText(
      pdf,
      "This report is generated from a simplified model. It should be used for education, scientific communication, hypothesis generation and experimental planning. It should not be used as a clinical decision system, diagnostic tool, treatment recommendation, or proof that NAD+ precursors improve human healthspan.",
      12,
      y,
      184,
      5
    );

    addReportFooter(pdf, page);

    pdf.save("MitoGatekeeper_aAidea_Scientific_Report.pdf");
  }

  function preset(mode) {
    if (mode === "high") {
      setNadh(88);
      setGlycolysis(86);
      setOxphos(88);
      setStress(15);
      setAk2Tail(95);
      setIf1(65);
      setAnt(86);
      setPhosphate(84);
      setCristae(86);
      setNadPool(82);
      setDnaDamage(18);
      setInflammation(18);
      setCd38(28);
      setParp(40);
      setSirtuinDemand(64);
      setPrecursorSupport(40);
    }
    if (mode === "starvation") {
      setNadh(28);
      setGlycolysis(18);
      setOxphos(52);
      setStress(76);
      setAk2Tail(92);
      setIf1(86);
      setAnt(62);
      setPhosphate(48);
      setCristae(60);
      setNadPool(52);
      setDnaDamage(45);
      setInflammation(38);
      setCd38(48);
      setParp(58);
      setSirtuinDemand(68);
      setPrecursorSupport(30);
    }
    if (mode === "mutation") {
      setMutation("G262S");
      setNadh(60);
      setGlycolysis(58);
      setOxphos(48);
      setStress(58);
      setAk2Tail(88);
      setIf1(55);
      setAnt(58);
      setPhosphate(55);
      setCristae(52);
      setNadPool(50);
      setDnaDamage(64);
      setInflammation(55);
      setCd38(62);
      setParp(70);
      setSirtuinDemand(72);
      setPrecursorSupport(35);
    }
    if (mode === "cancer") {
      setTissue("Cancer cell");
      setNadh(78);
      setGlycolysis(94);
      setOxphos(58);
      setStress(48);
      setAk2Tail(85);
      setIf1(58);
      setAnt(72);
      setPhosphate(70);
      setCristae(62);
      setNadPool(68);
      setDnaDamage(62);
      setInflammation(50);
      setCd38(50);
      setParp(74);
      setSirtuinDemand(78);
      setPrecursorSupport(45);
    }
    if (mode === "aging") {
      setAge(72);
      setNadPool(42);
      setDnaDamage(72);
      setInflammation(68);
      setCd38(74);
      setParp(76);
      setSirtuinDemand(82);
      setPrecursorSupport(25);
      setNadh(52);
      setGlycolysis(48);
      setOxphos(45);
      setStress(70);
      setCristae(46);
      setAnt(52);
      setPhosphate(55);
      setIf1(70);
    }
    if (mode === "nadboost") {
      setAge(65);
      setNadPool(62);
      setDnaDamage(50);
      setInflammation(45);
      setCd38(55);
      setParp(62);
      setSirtuinDemand(72);
      setPrecursorSupport(82);
      setNadh(62);
      setGlycolysis(58);
      setOxphos(62);
      setStress(48);
      setCristae(60);
      setAnt(64);
      setPhosphate(65);
      setIf1(72);
    }
    if (mode === "ros") {
      setRosPressure(82);
      setAntioxidantCapacity(32);
      setMembranePotential(88);
      setProtonLeak(18);
      setStress(72);
      setNadh(84);
      setOxphos(42);
      setCristae(45);
      setMitophagy(44);
      setBiogenesis(38);
    }
    if (mode === "resilience") {
      setRosPressure(28);
      setAntioxidantCapacity(86);
      setMembranePotential(78);
      setProtonLeak(16);
      setStress(28);
      setNadPool(78);
      setPrecursorSupport(58);
      setCristae(84);
      setMitophagy(82);
      setBiogenesis(84);
      setOxphos(82);
      setAnt(82);
      setPhosphate(80);
    }
  }

  const TissueIcon = tissueProfiles[tissue].icon;

  return (
    <main className={`app ${darkMode ? "dark" : ""}`} ref={reportRef}>
      <nav className="brandNav">
        <a className="brandMark" href={aaideaBrand.website} target="_blank" rel="noreferrer">
          <div className="brandLogo">aA</div>
          <div>
            <strong>{aaideaBrand.name}</strong>
            <span>{aaideaBrand.tagline}</span>
          </div>
        </a>

        <div className="brandToggles">

          <button

            className="iconToggle"

            onClick={() => setDarkMode((v) => !v)}

            title="Toggle dark mode"

          >

            {darkMode ? <Sun size={16} /> : <Moon size={16} />}

            {darkMode ? "Light" : "Dark"}

          </button>

          <select

            className="visualSelect"

            value={visualMode}

            onChange={(e) => setVisualMode(e.target.value)}

            title="Select visual mode"

          >

            <option value="systems">Systems view</option>

            <option value="molecular">Molecular view</option>

            <option value="disease">Disease view</option>

            <option value="aging">Aging view</option>

          </select>

        </div>

        <div className="brandLinks">
          <a href={aaideaBrand.website} target="_blank" rel="noreferrer">Company</a>
          <a href="#aaidea-apps">Apps</a>
          <a href="#resources">Resources</a>
          <a href="https://repairmet-explorer.vercel.app/" target="_blank" rel="noreferrer">RepairMet</a>
        </div>
      </nav>
      <header className="hero">
        <div>
          <p className="eyebrow">Molecular-to-systems mitochondrial and NAD⁺ simulator</p>
          <h1>MitoGatekeeper Systems Studio</h1>
          <p className="heroText">
            Explore how NAD⁺, NADH, AIFM1, AK2, ATP synthase, ANT, phosphate supply,
            IF1, calcium, cristae architecture, DNA repair, inflammation, sirtuins,
            aging stress and tissue demand shape mitochondrial ATP production and
            ATP conservation.
          </p>
        </div>
        <div className="heroBadge">
          <Gauge size={38} />
          <strong>{Math.round(model.gatekeeperScore)}</strong>
          <span>Gatekeeper score</span>
        </div>
      </header>

      <section className="aaideaIntro">
        <div>
          <p className="eyebrow">Powered by aAidea scientific software</p>
          <h2>Connecting mitochondrial bioenergetics to AI-driven biomedical discovery</h2>
          <p>
            {aaideaBrand.positioning}
          </p>
        </div>
        <a className="primaryBrandButton" href={aaideaBrand.website} target="_blank" rel="noreferrer">
          Visit aAidea
        </a>
      </section>

      <section className="presetRow">
        <button onClick={() => preset("high")}>High ATP production</button>
        <button onClick={() => preset("starvation")}>Starvation conservation</button>
        <button onClick={() => preset("mutation")}>AIFM1 disease-like</button>
        <button onClick={() => preset("cancer")}>Cancer glycolytic state</button>
        <button onClick={() => preset("aging")}>Aging NAD⁺ decline</button>
        <button onClick={() => preset("nadboost")}>NR/NMN scenario</button>
        <button onClick={() => preset("ros")}>ROS stress</button>
        <button onClick={() => preset("resilience")}>Resilience recovery</button>

      </section>

      <section className="grid topGrid">
        <Card title="Molecular Gatekeeper View" icon={Microscope} className="wide">
          <MitoDiagram model={model} />
        </Card>

        <Card title="Current State" icon={Zap}>
          <div className="stateBox">
            <strong>{model.state}</strong>
            <p>
              {model.effectiveNadh > 60
                ? "High NADH favours AIFM1-driven AK2 recruitment and local ADP regeneration."
                : "Low NADH weakens AK2 recruitment, shifting the system toward ATP conservation."}
            </p>
            <p>
              {model.effectiveNad > 60
                ? "NAD⁺ availability is sufficient for stronger repair and stress-response signalling."
                : "NAD⁺ availability is low relative to repair, inflammatory and maintenance demand."}
            </p>
            <p className="miniNote">{mutationProfiles[mutation].note}</p>
          </div>
          <div className="metrics">
            <Metric label="ATP production" value={model.atpProduction} />
            <Metric label="NAD⁺ status" value={model.effectiveNad} />
            <Metric label="AK2 recruitment" value={model.ak2Recruitment} />
            <Metric label="Aging stress" value={model.agingStress} />
          </div>
        </Card>
      </section>

      <VisualModeBanner visualMode={visualMode} />

      <section className="quickStatus">
        <div>
          <span>Theme</span>
          <strong>{darkMode ? "Dark scientific mode" : "Light publication mode"}</strong>
        </div>
        <div>
          <span>Visual layer</span>
          <strong>{visualMode}</strong>
        </div>
        <div>
          <span>Predicted state</span>
          <strong>{model.state}</strong>
        </div>
        <div>
          <span>Best next check</span>
          <strong>
            {model.effectiveNad < 45
              ? "NAD⁺ / repair demand"
              : rosRisk > 65
              ? "ROS and antioxidant defence"
              : model.substrateSupply < 50
              ? "ADP, ANT and phosphate supply"
              : "ATP flux stability"}
          </strong>
        </div>
      </section>

      <section className="colourStateStrip">
        <div style={{ "--w": `${model.effectiveNad}%` }}>
          <span>NAD⁺</span>
          <strong>{Math.round(model.effectiveNad)}%</strong>
        </div>
        <div style={{ "--w": `${model.effectiveNadh}%` }}>
          <span>NADH</span>
          <strong>{Math.round(model.effectiveNadh)}%</strong>
        </div>
        <div style={{ "--w": `${model.ak2Recruitment}%` }}>
          <span>AK2 recruitment</span>
          <strong>{Math.round(model.ak2Recruitment)}%</strong>
        </div>
        <div style={{ "--w": `${model.atpProduction}%` }}>
          <span>ATP output</span>
          <strong>{Math.round(model.atpProduction)}%</strong>
        </div>
        <div style={{ "--w": `${rosRisk}%` }}>
          <span>ROS risk</span>
          <strong>{Math.round(rosRisk)}%</strong>
        </div>
      </section>

      <section className="visualMetrics">
        <RadialMeter label="NAD⁺ status" value={model.effectiveNad} icon={Hourglass} />
        <RadialMeter label="NADH signal" value={model.effectiveNadh} icon={Zap} />
        <RadialMeter label="ATP output" value={model.atpProduction} icon={BatteryCharging} />
        <RadialMeter label="ROS risk" value={rosRisk} icon={Flame} />
        <RadialMeter label="Resilience" value={resilienceScore} icon={ShieldCheck} />
      </section>

      <section className="grid">
        <Card title="Mitochondrial Phase-Space Map" icon={Orbit}>
          <p>
            This map places the current mitochondrial state on two major axes, NADH fuel-gauge signal
            and ADP/substrate supply. The dot grows as disease-like risk increases.
          </p>
          <MitoPhaseSpace model={model} />
        </Card>

        <Card title="Cristae, Proton Motive Force and ATP Synthase Rows" icon={Layers}>
          <p>
            Animated cristae show how membrane potential, proton leak and cristae organisation influence
            ATP synthase efficiency.
          </p>
          <CristaeAnimation
            cristae={cristae}
            membranePotential={membranePotential}
            protonLeak={protonLeak}
            atp={model.atpProduction}
          />
        </Card>
      </section>

      <section className="grid">
        <Card title="Molecular-to-Systems Network Map" icon={Cpu}>
          <p>
            A clickable-style visual network connecting NAD⁺, NADH, AIFM1, AK2, ATP output,
            ROS, repair, mitophagy, biogenesis and antioxidant capacity.
          </p>
          <NetworkMap
            model={model}
            rosPressure={rosRisk}
            antioxidantCapacity={antioxidantCapacity}
            mitophagy={mitophagy}
            biogenesis={biogenesis}
          />
        </Card>

        <Card title="ROS, Membrane Potential and Resilience Controls" icon={Waves}>
          <div className="controls">
            <Slider label="ROS pressure" value={rosPressure} setValue={setRosPressure} />
            <Slider label="Antioxidant capacity" value={antioxidantCapacity} setValue={setAntioxidantCapacity} />
            <Slider label="Membrane potential" value={membranePotential} setValue={setMembranePotential} />
            <Slider label="Proton leak" value={protonLeak} setValue={setProtonLeak} />
            <Slider label="Mitophagy capacity" value={mitophagy} setValue={setMitophagy} />
            <Slider label="Mitochondrial biogenesis" value={biogenesis} setValue={setBiogenesis} />
          </div>
        </Card>
      </section>

      <MolecularWhiteImageGallery />

      <section className="grid">
        <Card title="Core Bioenergetic Inputs" icon={RefreshCw}>
          <div className="controls">
            <Slider label="NADH availability" value={nadh} setValue={setNadh} />
            <Slider label="Glycolytic flux" value={glycolysis} setValue={setGlycolysis} />
            <Slider label="OXPHOS capacity" value={oxphos} setValue={setOxphos} />
            <Slider label="Calcium signalling" value={calcium} setValue={setCalcium} />
            <Slider label="Stress load" value={stress} setValue={setStress} />
            <Slider label="IF1 protection" value={if1} setValue={setIf1} />
            <Slider label="ANT transport" value={ant} setValue={setAnt} />
            <Slider label="Phosphate supply" value={phosphate} setValue={setPhosphate} />
            <Slider label="Cristae efficiency" value={cristae} setValue={setCristae} />
            <Slider label="AK2 C-terminal integrity" value={ak2Tail} setValue={setAk2Tail} />
          </div>
        </Card>

        <Card title="NAD⁺ Biology and Aging Inputs" icon={Hourglass}>
          <div className="controls">
            <Slider label="Age" value={age} setValue={setAge} min={18} max={95} suffix=" y" />
            <Slider label="Baseline NAD⁺ pool" value={nadPool} setValue={setNadPool} />
            <Slider label="DNA damage load" value={dnaDamage} setValue={setDnaDamage} />
            <Slider label="Inflammation load" value={inflammation} setValue={setInflammation} />
            <Slider label="CD38-like NAD⁺ consumption" value={cd38} setValue={setCd38} />
            <Slider label="PARP repair demand" value={parp} setValue={setParp} />
            <Slider label="Sirtuin demand" value={sirtuinDemand} setValue={setSirtuinDemand} />
            <Slider label="NR/NMN precursor support scenario" value={precursorSupport} setValue={setPrecursorSupport} />
          </div>
        </Card>
      </section>

      <section className="grid">
        <Card title="NAD⁺ / NADH Redox Dashboard" icon={Pill}>
          <EvidenceBox />
          <ResponsiveContainer width="100%" height={310}>
            <BarChart data={nadData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" height={75} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Mutation and Tissue Explorer" icon={Dna}>
          <div className="selectorBlock">
            <label>
              AIFM1 state
              <select value={mutation} onChange={(e) => setMutation(e.target.value)}>
                {Object.entries(mutationProfiles).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Tissue context
              <select value={tissue} onChange={(e) => setTissue(e.target.value)}>
                {Object.keys(tissueProfiles).map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="tissueCard">
            <TissueIcon size={34} />
            <div>
              <strong>{tissue}</strong>
              <p>
                Demand {tissueProfiles[tissue].demand}%, OXPHOS dependence{" "}
                {tissueProfiles[tissue].oxphos}%, vulnerability{" "}
                {tissueProfiles[tissue].vulnerability}%.
              </p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={stressData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" />
              <PolarRadiusAxis domain={[0, 100]} />
              <Radar dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.34} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </section>

      <section className="grid">
        <Card title="ATP Flux Dashboard" icon={BatteryCharging}>
          <ResponsiveContainer width="100%" height={330}>
            <BarChart data={fluxData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" height={75} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Dynamic Energy and NAD⁺ Timeline" icon={Activity}>
          <ResponsiveContainer width="100%" height={330}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="ATP" stroke="#facc15" strokeWidth={4} dot={false} />
              <Line type="monotone" dataKey="ADP" stroke="#38bdf8" strokeWidth={4} dot={false} />
              <Line type="monotone" dataKey="NADH" stroke="#22c55e" strokeWidth={4} dot={false} />
              <Line type="monotone" dataKey="NADplus" stroke="#c084fc" strokeWidth={4} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </section>

      <section className="grid">
        <Card title="NAD⁺ Mechanistic Interpretation" icon={Wrench}>
          <div className="interpretation">
            <p>
              <strong>NAD⁺ restoration:</strong> {Math.round(model.nadRestoration)}%.
              This estimates the balance of baseline NAD⁺ availability and precursor-support scenario.
            </p>
            <p>
              <strong>NAD⁺ consumption:</strong> {Math.round(model.nadConsumption)}%.
              This represents demand from DNA repair, inflammatory activation, CD38-like activity,
              PARP-like repair use and sirtuin-linked stress signalling.
            </p>
            <p>
              <strong>Effective NAD⁺:</strong> {Math.round(model.effectiveNad)}%.
              This is the app’s simplified estimate of whether NAD⁺ supply is sufficient relative to cellular demand.
            </p>
            <p>
              <strong>Repair capacity:</strong> {Math.round(model.repairCapacity)}%.
              Low values suggest that repair and maintenance demand may exceed available NAD⁺ support.
            </p>
            <p>
              <strong>Sirtuin function:</strong> {Math.round(model.sirtuinFunction)}%.
              This estimates NAD⁺-dependent stress-response coordination, not a clinical outcome.
            </p>
          </div>
        </Card>

        <Card title="Cristae, ATP Synthasome and Stress Interpretation" icon={Network}>
          <p>
            This module treats ATP production as a local supply chain. ATP synthase,
            ANT, phosphate carrier, AK2, NADH, NAD⁺ availability and cristae structure are combined
            into a substrate-supply and cellular maintenance score.
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={[
                { x: "NAD⁺", y: model.effectiveNad },
                { x: "ANT", y: ant },
                { x: "PiC", y: phosphate },
                { x: "Cristae", y: cristae },
                { x: "AK2", y: model.ak2Recruitment },
                { x: "ATP synthase", y: model.atpProduction },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="y" fill="#38bdf8" stroke="#2563eb" fillOpacity={0.32} strokeWidth={4} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </section>

      <section className="grid">
        <Card title="ROS and Resilience Visual Dashboard" icon={Flame}>
          <ResponsiveContainer width="100%" height={310}>
            <BarChart data={visualSummaryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" height={75} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Visual Interpretation" icon={Sparkles}>
          <div className="interpretation">
            <p>
              <strong>ROS risk:</strong> {Math.round(rosRisk)}%. This integrates ROS pressure,
              antioxidant capacity, NADH pressure, stress load and substrate-supply limitation.
            </p>
            <p>
              <strong>Membrane efficiency:</strong> {Math.round(membraneEfficiency)}%. This estimates
              how well membrane potential, low proton leak and cristae organisation can support ATP production.
            </p>
            <p>
              <strong>Resilience score:</strong> {Math.round(resilienceScore)}%. This estimates whether
              mitophagy, biogenesis, antioxidant capacity, NAD⁺ status and ATP output can buffer stress.
            </p>
          </div>
        </Card>
      </section>

      <section className="grid">
        <Card title="Evidence-Based NAD⁺ Summary" icon={ShieldCheck}>
          <div className="summaryText">
            <p>
              NAD⁺ is a central coenzyme used by mitochondrial metabolism, DNA repair enzymes,
              immune-linked signalling systems and sirtuins. In this app, NAD⁺ is modelled as a
              cellular maintenance currency, while NADH is modelled as a mitochondrial fuel-gauge signal.
            </p>
            <p>
              With aging, persistent inflammation, DNA damage and repair demand can increase NAD⁺
              consumption. When demand exceeds supply, the app predicts lower repair capacity,
              weaker stress adaptation and greater mitochondrial vulnerability.
            </p>
            <p>
              NR and NMN are represented only as precursor-support scenarios. The app does not claim
              that supplements reverse aging or treat disease. It helps users explore biological logic,
              generate hypotheses and plan experiments.
            </p>
          </div>
        </Card>

        <Card title="Scientific Caution" icon={AlertTriangle}>
          <div className="summaryText">
            <p>
              This simulator is educational and hypothesis-generating. It is not a medical device,
              diagnostic system or supplement recommendation engine.
            </p>
            <p>
              Strong evidence supports the importance of NAD⁺ in metabolism and cellular maintenance,
              but large human studies are still needed to determine whether NAD⁺ boosting produces
              reliable healthspan benefits.
            </p>
          </div>
        </Card>
      </section>


      <section className="grid">
        <Card title="Mechanism Knowledge Cards" icon={BookOpen}>
          <div className="knowledgeGrid">
            {mechanismCards.map((item) => (
              <article className="knowledgeCard" key={item.id}>
                <div className="pillLabel">{item.category}</div>
                <h3>{item.title}</h3>
                <p><strong>Plain English:</strong> {item.plain}</p>
                <p><strong>Expert view:</strong> {item.expert}</p>
                <p><strong>App use:</strong> {item.appUse}</p>
                <a href={item.link} target="_blank" rel="noreferrer">Open reference</a>
              </article>
            ))}
          </div>
        </Card>

        <Card title="Drug and Inhibitor Simulator Library" icon={Pill}>
          <div className="drugGrid">
            {drugPerturbations.map((drug) => (
              <article className="drugCard" key={drug.name}>
                <h3>{drug.name}</h3>
                <p><strong>Target:</strong> {drug.target}</p>
                <p>{drug.effect}</p>
                <div className="miniBars">
                  <span>NADH {drug.nadh}%</span>
                  <span>OXPHOS {drug.oxphos}%</span>
                  <span>ROS {drug.ros}%</span>
                  <span>ATP {drug.atp}%</span>
                </div>
                <p className="miniNote">{drug.interpretation}</p>
              </article>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid">
        <Card title="Assay Recommendation Engine" icon={Microscope}>
          <div className="assayGrid">
            {assayRecommendations.map((item) => (
              <article className="assayCard" key={item.condition}>
                <h3>{item.condition}</h3>
                <p><strong>Likely bottleneck:</strong> {item.likelyBottleneck}</p>
                <div className="tagWrap">
                  {item.assays.map((assay) => (
                    <span key={assay}>{assay}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Card>

        <Card title="Linked Scientific Resources" icon={Network} className="resourceAnchor">
          <div className="resourceGrid" id="resources">
            {externalResources.map((r) => (
              <a className="resourceLink" href={r.url} target="_blank" rel="noreferrer" key={r.name}>
                <span>{r.type}</span>
                <strong>{r.name}</strong>
              </a>
            ))}
          </div>
        </Card>
      </section>


      <section className="aaideaEcosystem" id="aaidea-apps">
        <div className="sectionHeader">
          <p className="eyebrow">aAidea linked app ecosystem</p>
          <h2>Related scientific apps and platforms</h2>
          <p>
            Use these linked apps to extend MitoGatekeeper Systems Studio into DNA repair,
            cancer metabolism, synthetic lethality, RNA-seq, chemoproteomics, seed science,
            forecasting and scientific communication workflows.
          </p>
        </div>

        <div className="appLinkGrid">
          {aaideaApps.map((app) => (
            <a className="appLinkCard" href={app.url} target="_blank" rel="noreferrer" key={app.name}>
              <span>{app.category}</span>
              <strong>{app.name}</strong>
              <p>{app.description}</p>
              <em>Open app</em>
            </a>
          ))}
        </div>
      </section>


      <footer className="footer">
        <div className="footerBrand">
          <div className="brandLogo">aA</div>
          <div>
            <strong>MitoGatekeeper Systems Studio by {aaideaBrand.name}</strong>
            <p>
              Educational and hypothesis-generation app inspired by NADH-sensitive AIFM1–AK2
              regulation of ATP synthase substrate supply, mitochondrial substrate logistics,
              IF1 protection, ANT transport, cristae architecture, calcium signalling, NAD⁺ biology,
              DNA repair, sirtuins, inflammation and tissue-specific energy demand.
            </p>
            <a href={aaideaBrand.website} target="_blank" rel="noreferrer">
              {aaideaBrand.website}
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default App;
