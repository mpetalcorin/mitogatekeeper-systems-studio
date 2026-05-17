export const mechanismCards = [
  {
    id: "nad_aifm1_ak2",
    title: "NADH–AIFM1–AK2 Gatekeeper",
    category: "Core mechanism",
    plain:
      "AIFM1 acts like a fuel-sensitive gatekeeper. When NADH is high, it recruits AK2 close to ATP synthase so that ADP can be regenerated locally for ATP production.",
    expert:
      "This module links NADH-sensitive AIFM1 conformational switching to AK2 recruitment, local adenine nucleotide buffering and ATP synthase substrate supply.",
    appUse:
      "Controls AIFM1 competence, AK2 recruitment, ADP regeneration and ATP production mode.",
    link: "https://doi.org/10.1016/j.molcel.2025.06.007"
  },
  {
    id: "nad_aging",
    title: "NAD⁺ Decline and Aging Stress",
    category: "Aging biology",
    plain:
      "NAD⁺ helps cells make energy, repair DNA and coordinate stress responses. With aging or chronic stress, cells may use NAD⁺ faster than they can replace it.",
    expert:
      "NAD⁺ availability constrains PARP-dependent repair, sirtuin signalling, redox metabolism and inflammatory stress responses.",
    appUse:
      "Controls effective NAD⁺, repair capacity, sirtuin function and aging-stress score.",
    link: "https://pubmed.ncbi.nlm.nih.gov/32097708/"
  },
  {
    id: "if1",
    title: "IF1 Protection Against ATP Wasting",
    category: "ATP synthase regulation",
    plain:
      "When mitochondria are damaged, ATP synthase can run backward and waste ATP. IF1 helps stop this energy loss.",
    expert:
      "IF1 regulates ATP synthase reversal and contributes to ATP conservation under stress-associated bioenergetic collapse.",
    appUse:
      "Controls ATP wasting risk and ATP conservation mode.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=ATPase+inhibitory+factor+1+mitochondria"
  },
  {
    id: "ant",
    title: "ANT ADP/ATP Exchange",
    category: "Transport",
    plain:
      "ANT exports newly made ATP from mitochondria and imports ADP so ATP synthase can keep working.",
    expert:
      "Adenine nucleotide translocases couple matrix ATP export to cytosolic ADP import across the inner mitochondrial membrane.",
    appUse:
      "Controls ATP export, ADP import and substrate-supply limitation.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=adenine+nucleotide+translocator+ATP+ADP+mitochondria"
  },
  {
    id: "pic",
    title: "Phosphate Carrier",
    category: "Transport",
    plain:
      "ATP synthase needs phosphate as well as ADP. Without phosphate supply, ATP production becomes limited.",
    expert:
      "The mitochondrial phosphate carrier supplies inorganic phosphate required for ATP synthesis.",
    appUse:
      "Controls phosphate limitation and ATP synthasome substrate supply.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=mitochondrial+phosphate+carrier+ATP+synthesis"
  },
  {
    id: "calcium",
    title: "Calcium-Coupled ATP Demand",
    category: "Signalling",
    plain:
      "Calcium tells mitochondria when cells are active and need more energy, but too much calcium can damage mitochondria.",
    expert:
      "Mitochondrial calcium can activate dehydrogenase activity and ATP production but contributes to permeability transition under overload.",
    appUse:
      "Controls calcium boost, stress risk and tissue-specific demand.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=mitochondrial+calcium+ATP+production"
  },
  {
    id: "ros",
    title: "ROS and Redox Stress",
    category: "Stress biology",
    plain:
      "Mitochondria can leak electrons and make reactive oxygen species. Some ROS are signals, but too much damages cells.",
    expert:
      "Electron transport chain imbalance, high NADH pressure, impaired ATP flux and membrane hyperpolarisation can increase ROS generation.",
    appUse:
      "Should be used to extend oxidative stress, damage and disease-like vulnerability modules.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=mitochondrial+ROS+NADH+oxidative+phosphorylation"
  },
  {
    id: "cristae",
    title: "Cristae Architecture",
    category: "Mitochondrial structure",
    plain:
      "Cristae are folds inside mitochondria. Their shape helps organise ATP synthase and affects how efficiently energy is made.",
    expert:
      "Cristae morphology, ATP synthase dimer rows and inner membrane organisation influence local proton circuits and OXPHOS efficiency.",
    appUse:
      "Controls cristae efficiency, ATP synthasome organisation and disease-like vulnerability.",
    link: "https://pubmed.ncbi.nlm.nih.gov/?term=ATP+synthase+dimer+cristae+mitochondria"
  }
];

export const drugPerturbations = [
  {
    name: "Rotenone",
    target: "Complex I",
    effect: "Blocks NADH electron entry into the respiratory chain.",
    nadh: 85,
    oxphos: 25,
    ros: 80,
    atp: 35,
    interpretation:
      "NADH may accumulate because Complex I cannot efficiently process electrons. ATP production falls and ROS risk rises."
  },
  {
    name: "Antimycin A",
    target: "Complex III",
    effect: "Blocks electron flow through Complex III.",
    nadh: 80,
    oxphos: 20,
    ros: 90,
    atp: 25,
    interpretation:
      "Electron flow stalls downstream of Complex I and II, increasing respiratory stress and ROS risk."
  },
  {
    name: "Oligomycin",
    target: "ATP synthase",
    effect: "Blocks proton flow through ATP synthase.",
    nadh: 70,
    oxphos: 30,
    ros: 75,
    atp: 20,
    interpretation:
      "ATP synthase cannot use the proton gradient efficiently. ATP falls and mitochondrial stress rises."
  },
  {
    name: "FCCP",
    target: "Membrane potential",
    effect: "Uncouples respiration from ATP synthesis.",
    nadh: 45,
    oxphos: 75,
    ros: 45,
    atp: 30,
    interpretation:
      "Respiration can increase, but ATP synthesis becomes inefficient because the proton gradient is dissipated."
  },
  {
    name: "Iodoacetate",
    target: "Glycolysis, GAPDH-like inhibition",
    effect: "Suppresses glycolytic NADH production.",
    nadh: 28,
    oxphos: 55,
    ros: 50,
    atp: 45,
    interpretation:
      "Lower glycolytic NADH weakens the NADH-sensitive AIFM1–AK2 gatekeeper mechanism."
  },
  {
    name: "2-Deoxyglucose",
    target: "Glycolysis",
    effect: "Limits glycolytic ATP and carbon flux.",
    nadh: 40,
    oxphos: 60,
    ros: 45,
    atp: 50,
    interpretation:
      "Cells become more dependent on mitochondrial ATP production and may struggle if OXPHOS is impaired."
  },
  {
    name: "Metformin-like Complex I stress",
    target: "Complex I-linked metabolism",
    effect: "Models partial Complex I pressure and energetic stress.",
    nadh: 65,
    oxphos: 45,
    ros: 55,
    atp: 55,
    interpretation:
      "Partial respiratory limitation can shift metabolism and activate energetic stress responses."
  }
];

export const assayRecommendations = [
  {
    condition: "Low ATP production with high NADH",
    likelyBottleneck: "Respiratory chain processing, ATP synthase flux, ANT transport or phosphate supply.",
    assays: ["Seahorse OCR", "NADH autofluorescence", "ATP assay", "TMRM/TMRE", "Blue native PAGE"]
  },
  {
    condition: "Low NAD⁺ with high DNA damage",
    likelyBottleneck: "Repair demand may exceed NAD⁺ supply.",
    assays: ["PARylation assay", "NAD⁺/NADH metabolomics", "γH2AX", "Comet assay", "Sirtuin activity readout"]
  },
  {
    condition: "High stress with low IF1 protection",
    likelyBottleneck: "ATP synthase reversal and ATP wasting risk.",
    assays: ["ATP assay", "membrane potential assay", "oligomycin response", "IF1 immunoblot"]
  },
  {
    condition: "Low AK2 recruitment",
    likelyBottleneck: "AIFM1 NADH sensing, AK2 C-terminal binding or glycolytic NADH supply.",
    assays: ["AIFM1 co-IP", "AK2 pull-down", "crosslinking mass spectrometry", "NADH measurement"]
  },
  {
    condition: "High ROS risk",
    likelyBottleneck: "Electron transport imbalance, high membrane potential or antioxidant insufficiency.",
    assays: ["MitoSOX", "roGFP", "GSH/GSSG", "Complex I/III activity", "proteomic oxidative damage"]
  }
];

export const externalResources = [
  {
    name: "AIFM1 PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=AIFM1+mitochondria"
  },
  {
    name: "AK2 PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=AK2+adenylate+kinase+mitochondria"
  },
  {
    name: "NAD⁺ aging PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=NAD%2B+aging+human+tissue"
  },
  {
    name: "ATP synthase PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=mitochondrial+ATP+synthase+regulation"
  },
  {
    name: "ANT PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=adenine+nucleotide+translocator+mitochondria"
  },
  {
    name: "Mitochondrial calcium PubMed",
    type: "Literature",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=mitochondrial+calcium+ATP+production"
  },
  {
    name: "AIFM1 UniProt",
    type: "Protein database",
    url: "https://www.uniprot.org/uniprotkb/O95831/entry"
  },
  {
    name: "AK2 UniProt",
    type: "Protein database",
    url: "https://www.uniprot.org/uniprotkb/P54819/entry"
  },
  {
    name: "Reactome Respiratory Electron Transport",
    type: "Pathway",
    url: "https://reactome.org/content/detail/R-HSA-611105"
  },
  {
    name: "Human Protein Atlas",
    type: "Expression database",
    url: "https://www.proteinatlas.org/"
  }
];
