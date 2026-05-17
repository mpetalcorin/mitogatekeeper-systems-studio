import React, { useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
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
import "./styles.css";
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
        <rect width="900" height="430" fill="white" />
        <ellipse cx="450" cy="215" rx="385" ry="150" fill="#fff" stroke="#111827" strokeWidth="3" />
        <ellipse cx="450" cy="215" rx="330" ry="105" fill="#fff" stroke="#374151" strokeWidth="2" strokeDasharray="8 7" />

        <path d="M150 220 C230 120, 290 320, 365 210 S510 125, 575 220 S690 310, 760 205" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" opacity="0.45" />
        <path d="M170 245 C250 145, 315 340, 390 235 S525 150, 600 245 S710 335, 780 230" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" opacity="0.35" />

        <g transform="translate(610 170)">
          <circle cx="0" cy="0" r="48" fill="#f8fafc" stroke="#111827" strokeWidth="3" />
          <circle cx="0" cy="0" r="25" fill="#fff" stroke="#111827" strokeWidth="2" />
          <text x="-38" y="78" fontSize="20" fontWeight="700">ATP synthase</text>
        </g>

        <g transform="translate(500 165)">
          <rect x="-44" y="-30" width="88" height="60" rx="18" fill="#f8fafc" stroke="#111827" strokeWidth="3" />
          <text x="-20" y="7" fontSize="22" fontWeight="800">ANT</text>
        </g>

        <g transform="translate(405 265)">
          <rect x="-38" y="-28" width="76" height="56" rx="16" fill="#f8fafc" stroke="#111827" strokeWidth="3" />
          <text x="-18" y="7" fontSize="20" fontWeight="800">PiC</text>
        </g>

        <g transform={`translate(${ak2X * 5.8} 125)`} opacity={ak2Opacity}>
          <circle cx="0" cy="0" r="34" fill="#fff" stroke="#be123c" strokeWidth="4" />
          <text x="-20" y="7" fontSize="22" fontWeight="800" fill="#be123c">AK2</text>
        </g>

        <g transform="translate(295 155)">
          <circle cx="0" cy="0" r="45" fill="#fff" stroke="#2563eb" strokeWidth="4" />
          <text x="-34" y="7" fontSize="22" fontWeight="800" fill="#2563eb">AIFM1</text>
        </g>

        <g opacity={model.effectiveNadh / 100}>
          <circle cx="247" cy="94" r="18" fill="#fff" stroke="#16a34a" strokeWidth="4" />
          <text x="222" y="65" fontSize="20" fontWeight="800" fill="#16a34a">NADH</text>
          <path d="M260 107 C285 118, 292 132, 296 154" stroke="#16a34a" strokeWidth="4" fill="none" markerEnd="url(#arrow)" />
        </g>

        <g opacity={model.effectiveNad / 100}>
          <circle cx="165" cy="135" r="20" fill="#fff" stroke="#7c3aed" strokeWidth="4" />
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

  async function downloadPdf() {
    const node = reportRef.current;
    if (!node) return;

    const dataUrl = await htmlToImage.toPng(node, {
      backgroundColor: "white",
      pixelRatio: 1.4,
    });

    const pdf = new jsPDF("p", "mm", "a4");
    const width = 210;
    const imgProps = pdf.getImageProperties(dataUrl);
    const height = (imgProps.height * width) / imgProps.width;

    pdf.addImage(dataUrl, "PNG", 0, 0, width, Math.min(height, 295));
    pdf.save("MitoGatekeeper_NAD_Biology_Report.pdf");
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
  }

  const TissueIcon = tissueProfiles[tissue].icon;

  return (
    <main className="app" ref={reportRef}>
      <nav className="brandNav">
        <a className="brandMark" href={aaideaBrand.website} target="_blank" rel="noreferrer">
          <div className="brandLogo">aA</div>
          <div>
            <strong>{aaideaBrand.name}</strong>
            <span>{aaideaBrand.tagline}</span>
          </div>
        </a>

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
        <button onClick={downloadPdf}>
          <Download size={16} /> Export PDF
        </button>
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
              <Bar dataKey="value" radius={[10, 10, 0, 0]} />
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
              <Radar dataKey="value" fillOpacity={0.35} />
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
              <Bar dataKey="value" radius={[10, 10, 0, 0]} />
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
              <Line type="monotone" dataKey="ATP" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="ADP" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="NADH" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="NADplus" strokeWidth={3} dot={false} />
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
              <Area type="monotone" dataKey="y" fillOpacity={0.25} strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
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

createRoot(document.getElementById("root")).render(<App />);
