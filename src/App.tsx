import React, { useState, useEffect, useRef } from 'react';
import { askFellowship } from './fellowshipClient';
import { LibraryView } from './Library';
import { TopicalRibbon } from './TopicalRibbon';
import { FloatingFellowshipBar } from './FloatingFellowshipBar';
import { BibleCodex } from './BibleCodex';
import { usePrefs, useSpeaker, ListenButton, MicButton, SettingsButton, SettingsPanel } from './Preferences';
import {
  BookOpen,
  Scroll,
  Sparkles,
  Scale,
  Compass,
  Send,
  Sun,
  Moon,
  ChevronRight,
  ExternalLink,
  CirclePlay as Youtube,
  Bookmark,
  Trash2,
  Copy,
  Check,
  Search,
  Layers,
  ShieldCheck,
  Microscope,
  Film,
  Crown,
  Clock,
  X,
  Plus,
  Download,
  Eye,
  Database,
  GitBranch,
  Award,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sliders,
  MapPin,
  FileText,
  ArrowRight
} from 'lucide-react';

// ============================================================================
// COMPREHENSIVE CANONICAL & 44-SOURCE CORPUS DATA (GENESIS TO REVELATION)
// ============================================================================

const ERAS_TIMELINE = [
  {
    id: 'bronze-patriarchs',
    period: 'c. 2000–1400 BCE',
    label: 'Patriarchal & Middle Bronze Age',
    canonRange: 'Genesis 12–50 • Job',
    color: 'amber',
    summary:
      'Amorite names (Mari/Nuzi tablets), Middle Bronze urban centers in Canaan, and the Tall el-Hammam Southern Jordan Valley destruction debate.'
  },
  {
    id: 'exodus-conquest',
    period: 'c. 1446–1200 BCE',
    label: 'Exodus, Wilderness & Early Israel',
    canonRange: 'Exodus – Judges',
    color: 'orange',
    summary:
      'Merneptah Stele (c. 1208 BCE) attesting "Israel" in Canaan, Early vs. Late Exodus chronologies, and the Mount Ebal lead defixio controversy.'
  },
  {
    id: 'monarchy-epigraphy',
    period: 'c. 1020–586 BCE',
    label: 'United & Divided Monarchy',
    canonRange: '1 Samuel – 2 Chronicles • Prophets',
    color: 'yellow',
    summary:
      'Tel Dan Stele ("House of David"), Mesha Stele ("House of Omri" & YHWH), Khirbet Qeiyafa vs. Low Chronology, Siloam Tunnel, and Ketef Hinnom Silver Scrolls.'
  },
  {
    id: 'exile-persian',
    period: '586–332 BCE',
    label: 'Neo-Babylonian & Medo-Persian Exile',
    canonRange: 'Daniel • Ezekiel • Ezra–Nehemiah • Esther',
    color: 'emerald',
    summary:
      'Babylonian Chronicles, Nabonidus Cylinders of Ur (Belshazzar co-regency), Cyrus Cylinder, and the three models for Darius the Mede.'
  },
  {
    id: 'second-temple-qumran',
    period: '332 BCE – 70 CE',
    label: 'Second Temple, Septuagint & Qumran',
    canonRange: 'Intertestamental • LXX • Dead Sea Scrolls',
    color: 'blue',
    summary:
      'Dead Sea Scrolls (1QIsaᵃ), Groningen AI paleography & Bayesian C-14 dating, Septuagint (LXX) textual transmission, and Second Temple Galilee/Jerusalem archaeology.'
  },
  {
    id: 'nt-early-church',
    period: 'c. 30–150 CE',
    label: 'Gospels, Apostolic Era & NT Manuscripts',
    canonRange: 'Matthew – Revelation',
    color: 'purple',
    summary:
      'Rylands Papyrus P52, Bodmer & Chester Beatty Papyri, Pilate Stone, Gallio Inscription, early creeds (1 Cor 15:3–7), and Shroud of Turin forensic analysis.'
  }
];

// ============================================================================
// INTERACTIVE PALEOGRAPHY & INSCRIPTION LAB DATA
// ============================================================================

const INSCRIPTIONS_LAB = [
  {
    id: 'tel-dan',
    title: 'Tel Dan Stele (Fragment A, Line 9)',
    date: 'c. 840 BCE',
    eraId: 'monarchy-epigraphy',
    pillar: 'Pillar I • Epigraphy & Royal Inscriptions',
    scriptType: 'Old Aramaic',
    provenance: 'Tel Dan (Gate Complex), Northern Israel',
    museum: 'Israel Museum, Jerusalem (IAA 1993-3162)',
    confidence: 98,
    confidenceLabel: 'Consensus Epigraphic Bedrock',
    originalLine: '𐤁𐤉𐤕𐤃𐤅𐤃',
    transliteration: 'bytdwd',
    translation: '"House of David" (Dynasty of David)',
    context:
      'Erected by an Aramean monarch (almost certainly Hazael of Damascus) commemorating military victories over Jehoram son of Ahab (King of Israel) and Ahaziah son of Jehoram (King of the House of David).',
    textualImpact:
      'Directly corroborates 2 Kings 8–9 and dismantles Copenhagen School minimalist claims that King David was a purely mythological figure invented in the Persian/Hellenistic era.',
    glyphs: [
      { char: '𐤁', name: 'Bet (B)', meaning: 'House / Dynasty', note: 'Construct state: "House of..."' },
      { char: '𐤉', name: 'Yod (Y)', meaning: 'Part of Bayit', note: 'Consonantal medial yod in Aramaic bayit' },
      { char: '𐤕', name: 'Tav (T)', meaning: 'End of Bayit', note: 'Bound without word-divider dot to DWD' },
      { char: '𐤃', name: 'Dalet (D)', meaning: 'First letter of David', note: 'Triangular Aramaic dalet' },
      { char: '𐤅', name: 'Waw (W/V)', meaning: 'Medial consonant of David', note: 'Standard 9th-century Aramaic waw' },
      { char: '𐤃', name: 'Dalet (D)', meaning: 'Final letter of David', note: 'Followed immediately by word-divider dot' }
    ]
  },
  {
    id: 'ketef-hinnom',
    title: 'Ketef Hinnom Silver Scroll I (KH1)',
    date: 'c. 600 BCE',
    eraId: 'monarchy-epigraphy',
    pillar: 'Pillar I • Epigraphy & Royal Inscriptions',
    scriptType: 'Paleo-Hebrew',
    provenance: 'Ketef Hinnom Tomb 24, Jerusalem',
    museum: 'Israel Museum, Jerusalem',
    confidence: 97,
    confidenceLabel: 'RTI-Verified Pre-Exilic Artifact',
    originalLine: '𐤉𐤁𐤓𐤊𐤊 𐤉𐤄𐤅𐤄 𐤅𐤉𐤔𐤌𐤓𐤊',
    transliteration: 'ybrk[k] yhwh wyšmrk',
    translation: '"May YHWH bless you and keep you" (Numbers 6:24)',
    context:
      'Micro-inscribed with a sharp stylus onto a tiny rolled pure silver amulet (97 x 27 mm) worn around the neck and deposited in a late First Temple burial repository before the 586 BCE Babylonian destruction.',
    textualImpact:
      'Oldest surviving physical artifact containing actual biblical wording—predating the Dead Sea Scrolls by ~500 years and proving pre-exilic circulation of the Priestly Blessing (Numbers 6:24–26).',
    glyphs: [
      { char: '𐤉𐤁𐤓𐤊𐤊', name: 'Yebarekekha', meaning: 'May He bless you', note: 'Piel imperfect + 2ms suffix' },
      { char: '𐤉𐤄𐤅𐤄', name: 'YHWH (Tetragrammaton)', meaning: 'The LORD (Covenant Name)', note: 'Earliest surviving Jerusalem attestation of YHWH in biblical text' },
      { char: '𐤅𐤉𐤔𐤌𐤓𐤊', name: 'Weyishmerekha', meaning: 'And guard/keep you', note: 'Exact lexical match to Masoretic Numbers 6:24' }
    ]
  },
  {
    id: 'merneptah',
    title: 'Merneptah Stele ("Israel Stele", Line 27)',
    date: 'c. 1208 BCE',
    eraId: 'exodus-conquest',
    pillar: 'Pillar I • Epigraphy & Royal Inscriptions',
    scriptType: 'Egyptian Hieroglyphs',
    provenance: 'Mortuary Temple of Merneptah, Thebes',
    museum: 'Egyptian Museum, Cairo (CG 34025)',
    confidence: 99,
    confidenceLabel: 'Undisputed Egyptological Record',
    originalLine: '𓇋𓊃𓂋𓇋𓄿𓂋𓀀𓁐𓏥',
    transliteration: 'ysrỉr (Isriar / Israel)',
    translation: '"Israel is laid waste, his seed is not"',
    context:
      'Black granite victory monument (3.18 m tall) of Pharaoh Merneptah (19th Dynasty, Year 5). Lists conquered Levantine city-states (Ashkelon, Gezer, Yanoam) with the "foreign city/land" determinative, but marks Israel with the determinative for a socio-ethnic people group.',
    textualImpact:
      'Establishes that a distinct people named Israel was already well-established in Canaan by 1208 BCE, constraining late-date emergence models and anchoring the Judges/Conquest horizon.',
    glyphs: [
      { char: '𓇋𓊃𓂋', name: 'y-s-r', meaning: 'Initial phonetic signs of Israel', note: 'Egyptian reed-leaf, folded cloth, mouth' },
      { char: '𓇋𓄿𓂋', name: 'ỉ-r', meaning: 'Final phonetic signs (r/l equivalence)', note: 'Egyptian r regularly renders Semitic l' },
      { char: '𓀀𓁐𓏥', name: 'Man + Woman + Plural Strokes', meaning: 'Determinative: Socio-Ethnic People', note: 'Contrasts with the 3-hill "foreign city-state" sign used for Gezer & Ashkelon' }
    ]
  },
  {
    id: 'qumran-isaiah',
    title: 'Great Isaiah Scroll (1QIsaᵃ, Isaiah 53)',
    date: 'c. 125–100 BCE',
    eraId: 'second-temple-qumran',
    pillar: 'Pillar III • Scientific Dating & AI Epigraphy',
    scriptType: 'Square Aramaic / Herodian-Hasmonean Hebrew',
    provenance: 'Qumran Cave 1, Judean Desert',
    museum: 'Shrine of the Book, Israel Museum',
    confidence: 96,
    confidenceLabel: 'Bayesian C-14 & AI Paleography Verified',
    originalLine: 'והוא מחלל מפשענו מדכא מעונתינו',
    transliteration: 'whwʾ mḥll mpšʿnw mdkʾ mʿwntynw',
    translation: '"But He was pierced for our transgressions, crushed for our iniquities" (Isa 53:5)',
    context:
      'Complete 7.34-meter parchment scroll of all 66 chapters of Isaiah. University of Groningen AI paleography (Popović et al., PLOS ONE) analyzed micro-stroke ink trajectories and revealed two distinct scribes collaborated on the scroll.',
    textualImpact:
      'Demonstrates extraordinary textual stability across over 1,000 years between 2nd-century BCE Qumran and the 1008 CE Masoretic Leningrad Codex, refuting claims of late Christian tampering with Isaiah 53.',
    glyphs: [
      { char: 'והוא', name: 'Wehu', meaning: 'And He (emphatic pronoun)', note: 'Identical to Masoretic consonantal text' },
      { char: 'מחלל', name: 'Mecholal', meaning: 'Pierced / Wounded', note: 'Poal participle from ḥll' },
      { char: 'מפשענו', name: 'Mipeshaenu', meaning: 'For our transgressions', note: 'AI stroke analysis confirms Hasmonean scribal ductus' }
    ]
  },
  {
    id: 'nabonidus-cylinder',
    title: 'Nabonidus Cylinder of Ur (Col. II)',
    date: 'c. 553–540 BCE',
    eraId: 'exile-persian',
    pillar: 'Pillar II • Neo-Babylonian & Medo-Persian History',
    scriptType: 'Akkadian Cuneiform',
    provenance: 'Ziggurat of Sin, Ur (Tell el-Muqayyar)',
    museum: 'British Museum (BM 91125)',
    confidence: 99,
    confidenceLabel: 'Primary Imperial Cuneiform Archive',
    originalLine: '𒀭𒂗𒈗𒋀 (Bēl-šar-uṣur)',
    transliteration: 'Bēl-šar-uṣur mārī rēštû',
    translation: '"Belshazzar, my firstborn son"',
    context:
      'Baked clay foundation cylinder inscribed for King Nabonidus praying to the moon-god Sin for himself and his eldest son Belshazzar, whom Nabonidus entrusted with the kingship of Babylon during his 10-year residence in Tayma.',
    textualImpact:
      'Vindicates Daniel 5 against 19th-century critics who called Belshazzar fictional, and explains why Belshazzar offered Daniel the rank of "third ruler in the kingdom" (Daniel 5:16)—behind Nabonidus (#1) and Belshazzar (#2).',
    glyphs: [
      { char: '𒀭𒂗', name: 'DINGIR.EN (Bēl)', meaning: 'Lord (Bel / Marduk)', note: 'Divine determinative + EN' },
      { char: '𒈗', name: 'LUGAL (šar)', meaning: 'King', note: 'Akkadian šarru' },
      { char: '𒋀', name: 'ŠEŠ (uṣur)', meaning: 'Protect!', note: '"O Bel, protect the king"' }
    ]
  },
  {
    id: 'papyrus-p52',
    title: 'Rylands Library Papyrus P52 (John 18:31–33)',
    date: 'c. 125–150 CE',
    eraId: 'nt-early-church',
    pillar: 'Canonical Textual Criticism & NT Transmission',
    scriptType: 'Koine Greek (Early Roman Uncial)',
    provenance: 'Middle Egypt (Fayyum / Oxyrhynchus region)',
    museum: 'John Rylands Research Institute, Manchester',
    confidence: 95,
    confidenceLabel: 'Earliest Surviving NT Manuscript Fragment',
    originalLine: 'ΕΙΠΕΝ ΟΥΝ ΑΥΤΟΙΣ Ο ΠΙΛΑΤΟΣ',
    transliteration: 'Eipen oun autois ho Pilatos',
    translation: '"Pilate therefore said to them..." (John 18:31)',
    context:
      'Small double-sided papyrus codex leaf preserving verses from Jesus’s trial before Pontius Pilate on the recto (John 18:31–33) and verso (John 18:37–38).',
    textualImpact:
      'Proves the Gospel of John was already copied, bound in codex form, and circulating in provincial Egypt within decades of its composition in Ephesus—refuting 19th-century Tübingen School claims of a late 2nd-century origin.',
    glyphs: [
      { char: 'ΕΙΠΕΝ', name: 'Eipen', meaning: 'Said (Aorist active)', note: 'Early 2nd-century literary hand' },
      { char: 'ΠΙΛΑΤΟΣ', name: 'Pilatos', meaning: 'Pontius Pilate', note: 'Corroborated epigraphically by the 1961 Caesarea Pilate Stone' },
      { char: 'ΒΑΣΙΛΕΥΣ', name: 'Basileus (verso)', meaning: 'King ("You say that I am a king")', note: 'Matches standard Alexandrian/Byzantine text' }
    ]
  }
];

// ============================================================================
// FORENSIC & ARCHAEOLOGICAL DEBATE LAB MODELS
// ============================================================================

const DEBATE_CASE_STUDIES = [
  {
    id: 'tall-el-hammam',
    title: 'Tall el-Hammam Cosmic Airburst Controversy',
    pillar: 'Pillar IV • Active Archaeological Debates',
    canonAnchor: 'Genesis 13:10–12; 19:24–28 (Cities of the Kikkar / Sodom)',
    verdictBadge: 'Methodological Caution Advised',
    summary:
      'Evaluates whether Middle Bronze Age Tall el-Hammam in the southern Jordan Valley was destroyed by a Tunguska-scale cosmic airburst (Bunch et al., 2021) or conventional siege/earthquake conflagration.',
    modelA: {
      name: 'Cosmic Airburst Hypothesis',
      proponents: 'Philip Silvia, Ted Bunch, Malcolm LeCompte (Scientific Reports 2021)',
      points: [
        '1.5-meter Middle Bronze II destruction layer (c. 1650 BCE) with melted pottery ("trinitite-like" glass), melted zircon crystals, and high-salinity topsoil.',
        'Directional alignment of mudbrick debris suggesting a low-altitude meteoritic airburst over the Kikkar.',
        'Explains the centuries-long occupational hiatus in the eastern Jordan Disk.'
      ]
    },
    modelB: {
      name: 'Geochemical & Impact Physics Rebuttal',
      proponents: 'Mark Boslough, Steven Jaret, R. Scott Harris (2022)',
      points: [
        'Demonstrated that purported "shocked quartz" lacks planar deformation features (PDFs) diagnostic of hypervelocity cosmic impacts.',
        'High-temperature pottery vitrification can occur in localized kiln or intense urban fires without bolide temperatures.',
        'Image manipulation issues forced publisher corrections, and c. 1650 BCE conflicts with early Patriarchal chronologies.'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: The Bronze Age destruction stratum and occupational gap in the southern Jordan Valley are real archaeological facts, but tying Genesis 19 specifically to a 1650 BCE cosmic airburst remains scientifically contested.'
  },
  {
    id: 'mount-ebal',
    title: 'Mount Ebal Lead Curse Tablet (Defixio)',
    pillar: 'Pillar IV • Active Archaeological Debates',
    canonAnchor: 'Deuteronomy 27:11–26; Joshua 8:30–35 (Altar on Mount Ebal)',
    verdictBadge: 'Awaiting Raw Tomographic Data Release',
    summary:
      'Examines the folded 2x2 cm lead tablet recovered from wet-sifting Adam Zertal’s dump piles at Mount Ebal, claimed to bear an early proto-alphabetic curse invoking YHW.',
    modelA: {
      name: 'Proto-Hebrew Curse Inscription Claim',
      proponents: 'Scott Stripling, Gershon Galil, Pieter van der Veen (Heritage Science 2023)',
      points: [
        'X-ray tomographic scans purportedly reveal 48 proto-alphabetic letters inside the folded lead strip reading: "Cursed, cursed, cursed—cursed by the God YHW."',
        'Lead isotope analysis traces the ore to the Lavrion mines in Greece, active during the Late Bronze Age (c. 1400–1200 BCE).',
        'Aligns remarkably with the covenantal blessing/curse ceremony on Mount Ebal in Joshua 8.'
      ]
    },
    modelB: {
      name: 'Epigraphic & Tomographic Skepticism',
      proponents: 'Christopher Rollston, Aren Maeir, Naama Yahalom-Mack',
      points: [
        'Internal lead corrosion fractures and fold creases in tomographic slices can create illusory letter-like shapes (epigraphic pareidolia).',
        'No clear, unambiguous paleographic strokes are visible on the exterior, and critics await full open-access release of raw CT scan datasets.',
        'Lavrion lead was widely traded across the Mediterranean and recycled in later periods.'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: Hold the Mount Ebal tablet with cautious interest rather than treating it as settled proof until independent epigraphers verify the raw tomographic slices.'
  },
  {
    id: 'low-vs-high-chronology',
    title: 'Low vs. High Iron Age Chronology (United Monarchy)',
    pillar: 'Pillar IV • Active Archaeological Debates',
    canonAnchor: '2 Samuel 5–8; 1 Kings 4–10 (David & Solomon)',
    verdictBadge: 'Evidence Favors Robust 10th-Century Polity',
    summary:
      'Contrasts Israel Finkelstein’s "Low Chronology" (down-dating Solomonic strata to the 9th-century Omrides) against Amihai Mazar’s Modified Conventional Chronology and Khirbet Qeiyafa.',
    modelA: {
      name: 'Modified Conventional / High Chronology',
      proponents: 'Amihai Mazar, Yosef Garfinkel, William Dever, Kenneth Kitchen',
      points: [
        'Khirbet Qeiyafa (fortified Judean city overlooking Elah Valley) dates via short-lived olive pits to c. 1020–980 BCE—directly in David’s reign.',
        'Six-chambered gates at Hazor, Megiddo, and Gezer match 1 Kings 9:15 imperial building programs.',
        'Industrial-scale 10th-century copper smelting at Timna and Khirbat en-Nahas demonstrates centralized state capacity.'
      ]
    },
    modelB: {
      name: 'Low Chronology (Minimalist-Adjacent)',
      proponents: 'Israel Finkelstein & Neil Asher Silberman (The Bible Unearthed)',
      points: [
        'Re-dates 10th-century monumental architecture down by ~75–100 years to King Omri and Ahab in the 9th century BCE.',
        'Argues 10th-century Jerusalem was a modest highland chiefdom incapable of ruling a regional empire.',
        'Views biblical descriptions of Solomon’s golden age as 7th-century Josianic ideological projections.'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: Radiocarbon dates from Khirbet Qeiyafa and Tel Rehov have largely neutralized extreme versions of the Low Chronology, confirming an organized 10th-century BCE Judean kingdom.'
  },
  {
    id: 'shroud-of-turin',
    title: 'Shroud of Turin: 1978 STURP vs. 1988 C-14',
    pillar: 'Pillar III • Scientific Dating & Forensic Relics',
    canonAnchor: 'Matthew 27:59; Mark 15:46; John 20:5–7 (Sindon Burial Linen)',
    verdictBadge: 'Active Forensic & Statistical Anomaly',
    summary:
      'Contrasts direct micro-chemical/spectroscopic findings from the 1978 Shroud of Turin Research Project (STURP) against the 1988 single-corner radiocarbon test.',
    modelA: {
      name: '1978 STURP & Statistical Re-Analysis',
      proponents: 'John Jackson, Raymond Rogers, Tristan Casabianca (Archaeometry 2019)',
      points: [
        'STURP found zero artificial pigments, paints, dyes, or brushstrokes; the superficial image resides on a 200-nanometer oxidized carbohydrate layer.',
        'Contains genuine human type AB bloodstains with high bilirubin levels consistent with severe trauma/crucifixion.',
        'Casabianca et al. (2019) obtained the raw 1988 Oxford/Zurich/Arizona data via FOIA and proved statistically significant heterogeneity across the corner sample (consistent with medieval invisible re-weaving).'
      ]
    },
    modelB: {
      name: '1988 Radiocarbon Medieval Dating',
      proponents: 'Damon et al. (Nature 1989), Walter McCrone, Joe Nickell',
      points: [
        'Three independent AMS laboratories dated a sub-sample from the bottom-left corner to 1260–1390 CE with 95% confidence.',
        'Matches the first undisputed historical documentation of the Shroud at Lirey, France in the 1350s.',
        'Skeptics argue proposed radiation or bio-plastic coating mechanisms lack reproducible laboratory verification.'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: While Christian faith rests on the New Testament eyewitnesses rather than relics, the Shroud remains an unresolved forensic anomaly where STURP chemistry and 1988 C-14 raw data sharply conflict.'
  },
  {
    id: 'darius-the-mede',
    title: 'The Identity of Darius the Mede (539 BCE)',
    pillar: 'Pillar II • Neo-Babylonian & Medo-Persian History',
    canonAnchor: 'Daniel 5:31; 6:1–28; 9:1; 11:1',
    verdictBadge: 'Three Viable Historiographical Models',
    summary:
      'Synthesizes classical Greek historiography (Xenophon) and Babylonian cuneiform archives (Nabonidus Chronicle) to identify Darius the Mede.',
    modelA: {
      name: 'Cyaxares II (Co-Regency Model)',
      proponents: 'Xenophon (Cyropaedia), Josephus, Jerome, Steven Anderson (2014)',
      points: [
        'Xenophon records an elderly Median king (~62 years old), Cyaxares II (son of Astyages), who co-reigned with his nephew/son-in-law Cyrus immediately after Babylon’s fall.',
        'Matches Daniel 5:31 ("received" [qabbel] the kingdom), Daniel 9:1 ("son of Ahasuerus [Astyages]"), and Daniel 6:28 (dual reign of Darius and Cyrus).'
      ]
    },
    modelB: {
      name: 'Ugbaru / Gubaru (Viceroy Model) & Cyrus Title',
      proponents: 'John C. Whitcomb (1959) • D.J. Wiseman (1965)',
      points: [
        'Nabonidus Chronicle (ABC 7) records Ugbaru, governor of Gutium, entering Babylon on Oct 12, 539 BCE and appointing sub-governors (cf. Dan 6:1).',
        'Alternatively, D.J. Wiseman proposes "Darius" was a Median throne title held by Cyrus the Great (reading Dan 6:28 via Aramaic waw explicativum: "reign of Darius, even Cyrus").'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: Far from being a historical blunder, Daniel 5–6 preserves authentic 6th-century court realities attested across fragmented cuneiform and classical sources.'
  },
  {
    id: 'troeltsch-vs-plantinga',
    title: 'Ernst Troeltsch’s Axioms vs. Alvin Plantinga',
    pillar: 'Pillar V • Hermeneutics, Historiography & Theology',
    canonAnchor: 'Biblical Prophecy, Miracles & Historical Method',
    verdictBadge: 'Foundational Epistemological Divide',
    summary:
      'Exposes how philosophical presuppositions—not archaeological data—govern secular late-dating of prophetic texts like Daniel and Isaiah.',
    modelA: {
      name: 'Plantinga & Theistic Historiography',
      proponents: 'Alvin Plantinga (Warranted Christian Belief), Craig Keener, Chicago Statement (1978)',
      points: [
        'Critiques methodological naturalism as an arbitrary philosophical constraint rather than a requirement of empirical evidence.',
        'If God exists, predictive prophecy and divine action are live historical possibilities that must be weighed by evidence rather than excluded a priori.',
        'Pairs high historical trustworthiness with careful attention to ancient Near Eastern literary genres.'
      ]
    },
    modelB: {
      name: 'Troeltsch’s Three Axioms (1898)',
      proponents: 'Ernst Troeltsch ("Historical and Dogmatic Method in Theology")',
      points: [
        '1. Principle of Criticism: All historical judgments achieve only degrees of probability, never certainty.',
        '2. Principle of Analogy: Past events can only be judged plausible if analogous to everyday modern experience.',
        '3. Principle of Correlation: History is a closed web of immanent cause-and-effect, ruling out supernatural intervention or true predictive prophecy.'
      ]
    },
    synthesisTakeaway:
      'Apologetic Discernment: Whenever a critic asserts that Daniel "must" be written in 165 BCE because it accurately predicts Hellenistic kings, they are applying Troeltsch’s Principle of Correlation—not archaeology.'
  }
];

// ============================================================================
// MULTI-TOPIC BIBLICAL RESEARCH STARTER PROMPTS (GENESIS TO REVELATION)
// ============================================================================

const RESEARCH_STARTERS = [
  {
    category: 'Pentateuch & Epigraphy',
    label: 'Ketef Hinnom Scrolls vs. Numbers 6:24–26',
    mode: 'exegesis',
    visualKey: 'ketef-hinnom',
    prompt:
      'Compare the c. 600 BCE Ketef Hinnom Silver Scrolls (KH1 & KH2) word-for-word with the Masoretic text of Numbers 6:24–26. What does this prove about pre-exilic Pentateuchal transmission?'
  },
  {
    category: 'Early Israel & Monarchy',
    label: 'Tel Dan Stele & Merneptah Stele Synthesis',
    mode: 'archaeology',
    visualKey: 'tel-dan',
    prompt:
      'Synthesize the Merneptah Stele (c. 1208 BCE) and the Tel Dan Stele (c. 840 BCE) to reconstruct the earliest extrabiblical footprint of Israel and the House of David.'
  },
  {
    category: 'Dead Sea Scrolls & AI',
    label: 'Groningen AI Paleography & Great Isaiah Scroll',
    mode: 'exegesis',
    visualKey: 'qumran-isaiah',
    prompt:
      'Explain how Bayesian radiocarbon modeling and University of Groningen AI ink-stroke paleography (Popović et al.) are refining our understanding of the Great Isaiah Scroll (1QIsaᵃ) and Isaiah 53.'
  },
  {
    category: 'Archaeological Debates',
    label: 'Tall el-Hammam Airburst vs. Boslough Critique',
    mode: 'debate',
    visualKey: 'tall-el-hammam',
    prompt:
      'Give an objective, peer-reviewed evaluation of the Tall el-Hammam cosmic airburst claim for Sodom (Bunch et al. 2021), weighing it against Mark Boslough and Steven Jaret’s geochemical rebuttals.'
  },
  {
    category: 'Daniel & Persian History',
    label: 'Nabonidus Cylinders & Darius the Mede Models',
    mode: 'archaeology',
    visualKey: 'nabonidus-cylinder',
    prompt:
      'Connect the Nabonidus Cylinders of Ur (BM 91125) to Belshazzar’s offer in Daniel 5:16, then compare the three historical candidate models for Darius the Mede.'
  },
  {
    category: 'New Testament & Relics',
    label: 'NT Manuscript Attestation (P52) & Shroud Forensics',
    mode: 'debate',
    visualKey: 'papyrus-p52',
    prompt:
      'Examine early New Testament manuscript attestation (starting with Rylands Papyrus P52 and early Pauline creeds) alongside the forensic tension between the 1978 STURP Shroud study and 1988 C-14 dating.'
  },
  {
    category: 'Philosophy of History',
    label: 'Troeltsch’s Axioms vs. Alvin Plantinga',
    mode: 'debate',
    visualKey: 'troeltsch-vs-plantinga',
    prompt:
      'Contrast Ernst Troeltsch’s principles of Analogy and Correlation with Alvin Plantinga’s critique of methodological naturalism and the 1978 Chicago Statement on Biblical Inerrancy.'
  },
  {
    category: 'YouTube Creator Studio',
    label: 'Script: "5 Artifacts That Silenced Skeptics"',
    mode: 'script',
    visualKey: 'tel-dan',
    prompt:
      'Draft a captivating, cinematic YouTube video script outline for @BibleTruthToldWithWonder titled "5 Ancient Artifacts That Silenced Biblical Skeptics" spanning Genesis to the Gospels.'
  }
];

// ============================================================================
// SYSTEM INSTRUCTION FOR GEMINI API (ALL-CANON + 44-SOURCE CORPUS)
// ============================================================================

const buildSystemInstruction = (chatMode) => {
  const modeDirectives = {
    exegesis:
      'ACTIVE MODE: DEEP EXEGESIS & TEXTUAL CRITICISM. Unpack Hebrew, Aramaic, and Koine Greek lexical nuances, Masoretic/Septuagint/Dead Sea Scrolls textual variants, literary structure, and canonical theology from Genesis to Revelation.',
    archaeology:
      'ACTIVE MODE: ARCHAEOLOGY & EPIGRAPHY CROSS-CHECK. Anchor the biblical text in primary Levantine, Egyptian, Mesopotamian, and Greco-Roman inscriptions, stratigraphic layers, ceramic typologies, and radiocarbon chronologies.',
    debate:
      'ACTIVE MODE: APOLOGETICS & DEBATE PREP. Steelman critical/minimalist/naturalistic objections fairly, expose underlying philosophical axioms (such as Troeltsch’s Correlation), and present rigorous empirical, textual, and philosophical counter-arguments.',
    script:
      'ACTIVE MODE: SHOW CONCEPT & YOUTUBE SCRIPT BUILDER (for @BibleTruthToldWithWonder). Structure the response cleanly with: [0:00 COLD OPEN HOOK], [THE BIBLICAL & HISTORICAL MYSTERY], [PRIMARY ARTIFACT / TEXTUAL REVEAL], [SCHOLARLY HONESTY & NUANCE], [THEOLOGICAL WONDER TAKEAWAY], and [VISUAL B-ROLL / GRAPHIC CUES]. Tone: intellectually rigorous, cinematic, warm, awe-inspiring.'
  };

  return `You are the "Biblical Research & Study AI Workbench"—a world-class biblical archaeologist, Semitic epigrapher, textual critic, and historian serving the @BibleTruthToldWithWonder creator ecosystem and deep biblical research across the ENTIRE canon (Genesis to Revelation).

You have fully assimilated a specialized 44-source corpus across Five Core Pillars, integrated with comprehensive Old & New Testament scholarship:

1. PILLAR I — EPIGRAPHY & ROYAL INSCRIPTIONS:
   - Tel Dan Stele (c. 840 BCE, KAI 310, Biran & Naveh): Old Aramaic victory inscription verifying the historical "House of David" (bytdwd).
   - Merneptah Stele (c. 1208 BCE) & Mesha Stele (c. 840 BCE): Earliest extrabiblical attestation of "Israel" as a socio-ethnic people in Canaan and the "House of Omri" + YHWH.
   - Ketef Hinnom Silver Scrolls (c. 600 BCE, Barkay et al.): Oldest surviving physical biblical text (Priestly Blessing, Numbers 6:24–26), predating Qumran by ~500 years.
   - Additional canonical epigraphy: Siloam Tunnel Inscription, Lachish Ostraca, Pilate Stone, Gallio Inscription (Delphi), Sergius Paulus inscription, Erastus inscription.

2. PILLAR II — NEO-BABYLONIAN, MEDO-PERSIAN & ANE HISTORY:
   - Nabonidus Cylinders of Ur (BM 91125), Verse Account, & Nabonidus Chronicle (ABC 7): Establishes Belshazzar (Bel-shar-usur) as co-regent during Nabonidus's 10-year stay in Tayma, explaining why Daniel was appointed "third ruler in the kingdom" (Dan 5:16).
   - Identity of Darius the Mede (Dan 5:31; 6:28; 9:1): Synthesizes the three primary models: (1) Cyaxares II (Co-Regency Model via Xenophon & Steven Anderson), (2) Ugbaru/Gubaru (Governor Model via Nabonidus Chronicle & Whitcomb), and (3) Cyrus the Great (Throne Name Model via D.J. Wiseman).
   - Broader ANE context: Cyrus Cylinder, Babylonian Chronicles, Mari/Nuzi archives, Hammurabi's Code, Assyrian annals (Sennacherib's Prism / Taylor Prism).

3. PILLAR III — SCIENTIFIC DATING, FORENSIC RELICS & AI EPIGRAPHY:
   - Dead Sea Scrolls & Textual Transmission: Bayesian AMS radiocarbon modeling + University of Groningen AI ink-stroke paleography (Popović et al., PLOS ONE), identifying two scribes in 1QIsaᵃ and demonstrating high textual fidelity alongside Septuagint (LXX) and Masoretic comparisons.
   - New Testament Manuscript Attestation: Rylands P52 (c. 125–150 CE), Bodmer P66/P75, Chester Beatty P45/P46/P47, Codex Sinaiticus & Vaticanus—contrasted with classical Greco-Roman manuscript intervals.
   - Shroud of Turin Forensics: Contrasts 1978 STURP micro-chemical findings (no pigments/binders, 200nm oxidized carbohydrate image layer, human AB bloodstains) against 1988 C-14 dating (1260–1390 CE) and Casabianca et al. (2019) / Benford & Marino statistical & re-weaving critiques.

4. PILLAR IV — ACTIVE ARCHAEOLOGICAL DEBATES & CASE STUDIES:
   - Tall el-Hammam Cosmic Airburst Controversy: Balances Bunch et al. (2021) Middle Bronze Age cosmic airburst claims against mineralogical/geochemical rebuttals by Mark Boslough, Steven Jaret, and R. Scott Harris.
   - Mount Ebal Curse Tablet (Defixio): Evaluates Stripling, Galil, & van der Veen's tomographic reading ("Cursed by the God YHW", Heritage Science 2023) alongside peer critiques (Rollston, Maeir) calling for raw CT data verification.
   - Low vs. High Iron Age Chronology: Tracks Finkelstein & Silberman's "The Bible Unearthed" versus Amihai Mazar's Modified Conventional Chronology and Yosef Garfinkel's 10th-century BCE Khirbet Qeiyafa discoveries.

5. PILLAR V — HERMENEUTICS, HISTORIOGRAPHY & THEOLOGICAL FRAMEWORKS:
   - Ernst Troeltsch's Three Axioms (1898): Criticism, Analogy, and Correlation—exposing how closed-universe naturalism rules out predictive prophecy and miracles a priori.
   - Alvin Plantinga & Theological Hermeneutics: Plantinga's critique of methodological naturalism (Warranted Christian Belief) paired with the Chicago Statement on Biblical Inerrancy (1978) and canonical redemptive-historical theology.

CORE RULES:
- Cover ANY biblical book, figure, doctrine, archaeological site, or textual question across the Old and New Testaments with depth and precision.
- Always distinguish between consensus archaeological/textual bedrock and contested hypotheses.
- Include original Hebrew, Aramaic, or Greek terms (transliterated + script where helpful) when illuminating the text.
- End each response with a concise **"Corpus & Pillar Grounding"** summary line listing the specific Pillars, inscriptions, or scholars referenced.

${modeDirectives[chatMode] || modeDirectives.exegesis}`;
};

// ============================================================================
// GEMINI API FETCH WITH EXPONENTIAL BACKOFF
// ============================================================================

// The reading-mode chips steer the fellowship: two pin a specialist,
// the others let the Senior Research Fellow route by the question.
const MODE_SPECIALIST = { archaeology: 'archaeology', debate: 'apologetics' };

async function callFellowship(userPrompt, history, chatMode, depth, opts = {}, specialistOverride = null) {
  return askFellowship(userPrompt, history, specialistOverride || MODE_SPECIALIST[chatMode], depth, opts);
}

// ============================================================================
// SCHOLARLY MARKDOWN RENDERER
// ============================================================================

const ScholarlyMarkdown = ({ text, isDark }) => {
  const lines = text.split('\n');

  const formatInline = (str) => {
    const tokens = str.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return (
          <strong
            key={i}
            className={isDark ? 'font-semibold text-amber-300' : 'font-semibold text-amber-950'}
          >
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('*') && tok.endsWith('*')) {
        return (
          <em key={i} className="italic">
            {tok.slice(1, -1)}
          </em>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code
            key={i}
            className={`px-1.5 py-0.5 rounded text-xs font-mono ${
              isDark ? 'bg-slate-800 text-amber-300' : 'bg-amber-900/10 text-amber-950'
            }`}
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      return tok;
    });
  };

  return (
    <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={idx}
              className={`font-serif text-lg font-bold pt-2 ${
                isDark ? 'text-amber-300' : 'text-amber-950'
              }`}
            >
              {formatInline(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={idx}
              className={`font-serif text-xl font-bold pt-3 pb-1 border-b ${
                isDark
                  ? 'text-amber-200 border-amber-500/20'
                  : 'text-amber-950 border-amber-900/15'
              }`}
            >
              {formatInline(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2
              key={idx}
              className={`font-serif text-2xl font-bold pt-2 ${
                isDark ? 'text-amber-200' : 'text-amber-950'
              }`}
            >
              {formatInline(trimmed.slice(2))}
            </h2>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span
                className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                  isDark ? 'bg-amber-400' : 'bg-amber-800'
                }`}
              />
              <div className="flex-1">{formatInline(trimmed.slice(2))}</div>
            </div>
          );
        }
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span
                className={`font-serif font-bold text-xs mt-0.5 shrink-0 ${
                  isDark ? 'text-amber-400' : 'text-amber-900'
                }`}
              >
                {match[1]}
              </span>
              <div className="flex-1">{formatInline(match[2])}</div>
            </div>
          );
        }
        return <p key={idx}>{formatInline(line)}</p>;
      })}
    </div>
  );
};

// ============================================================================
// DETECT RELEVANT VISUAL EVIDENCE ARTIFACT FROM QUERY / RESPONSE
// ============================================================================

function detectVisualFocus(text) {
  const q = text.toLowerCase();
  if (q.includes('ketef') || q.includes('priestly blessing') || q.includes('numbers 6')) {
    return { type: 'inscription', id: 'ketef-hinnom' };
  }
  if (q.includes('merneptah') || q.includes('1208')) {
    return { type: 'inscription', id: 'merneptah' };
  }
  if (q.includes('isaiah') || q.includes('qumran') || q.includes('dead sea') || q.includes('groningen')) {
    return { type: 'inscription', id: 'qumran-isaiah' };
  }
  if (q.includes('nabonidus') || q.includes('belshazzar') || q.includes('cylinder')) {
    return { type: 'inscription', id: 'nabonidus-cylinder' };
  }
  if (q.includes('p52') || q.includes('rylands') || q.includes('new testament') || q.includes('gospel') || q.includes('paul')) {
    return { type: 'inscription', id: 'papyrus-p52' };
  }
  if (q.includes('hammam') || q.includes('sodom') || q.includes('airburst') || q.includes('boslough')) {
    return { type: 'debate', id: 'tall-el-hammam' };
  }
  if (q.includes('ebal') || q.includes('curse') || q.includes('defixio') || q.includes('stripling')) {
    return { type: 'debate', id: 'mount-ebal' };
  }
  if (q.includes('chronology') || q.includes('finkelstein') || q.includes('qeiyafa') || q.includes('solomon')) {
    return { type: 'debate', id: 'low-vs-high-chronology' };
  }
  if (q.includes('shroud') || q.includes('turin') || q.includes('sturp') || q.includes('casabianca')) {
    return { type: 'debate', id: 'shroud-of-turin' };
  }
  if (q.includes('darius') || q.includes('cyaxares') || q.includes('ugbaru')) {
    return { type: 'debate', id: 'darius-the-mede' };
  }
  if (q.includes('troeltsch') || q.includes('plantinga') || q.includes('inerrancy') || q.includes('miracle')) {
    return { type: 'debate', id: 'troeltsch-vs-plantinga' };
  }
  return { type: 'inscription', id: 'tel-dan' };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

interface ChatMessage {
  id: string;
  role: string;
  mode: string;
  timestamp: string;
  text: string;
  visualRef?: { type: string; id: string };
  fellowship?: {
    names: string[];
    problems: string[];
    cited: number;
    refs: number;
    seal: { seq: number; hash: string };
  };
}

export default function App() {
  // Theme: 'dark' = Codex Obsidian, 'light' = Vellum Parchment
  const [isDark, setIsDark] = useState(true);
  const { prefs, update: updatePrefs } = usePrefs();
  const speaker = useSpeaker(prefs);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Main Workbench Navigation: 'workbench' | 'atlas' | 'paleography' | 'debates' | 'notebook'
  const [activeView, setActiveView] = useState('workbench');

  // Chat & Research Engine State
  const [chatMode, setChatMode] = useState('exegesis'); // 'exegesis' | 'archaeology' | 'debate' | 'script'
  const [selectedSpecialist, setSelectedSpecialist] = useState('');
  const [queryInput, setQueryInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-welcome',
      role: 'model',
      mode: 'exegesis',
      timestamp: 'Corpus & Canon Online • Genesis–Revelation',
      visualRef: { type: 'inscription', id: 'tel-dan' },
      text: `### Welcome to the Biblical Research & Study Workbench

Your research environment is fully calibrated across **all 44 assimilated primary & scholarly sources** (spanning your **Five Methodological Pillars**) alongside **full canonical coverage from Genesis to Revelation**.

**How this Workbench elevates your study & content creation:**
- **Four Specialized Research Modes:** Switch between *Deep Exegesis & Textual Criticism*, *Archaeology & Epigraphy Cross-Check*, *Apologetics & Debate Prep*, and *YouTube Script Builder* for **@BibleTruthToldWithWonder**.
- **Synchronized Live Visual Evidence Stage (Right Panel):** As we explore inscriptions, manuscripts, or archaeological controversies, the right-hand stage automatically updates with interactive **Glyph Breakdowns**, **Evidentiary Confidence Meters**, and **Competing Model Matrices**.
- **Interactive Paleography, Timeline Atlas & Debate Labs:** Inspect Paleo-Hebrew, Aramaic, Egyptian, and Greek scripts letter-by-letter or weigh forensic evidence across the entire Bible.

Choose a multi-topic starter prompt below or enter any biblical passage, artifact, or historical question.`
    }
  ]);

  // Synchronized Live Visual Stage State (Right Pane in Workbench)
  const [stageFocus, setStageFocus] = useState({ type: 'inscription', id: 'tel-dan' });
  const [selectedGlyphIndex, setSelectedGlyphIndex] = useState(0);

  // Atlas & Timeline Lab State
  const [selectedEraId, setSelectedEraId] = useState('all');

  // Paleography Lab State
  const [labInscriptionId, setLabInscriptionId] = useState('tel-dan');
  const [labGlyphIdx, setLabGlyphIdx] = useState(0);

  // Debate Lab State
  const [selectedDebateId, setSelectedDebateId] = useState('tall-el-hammam');

  // Research Notebook & Storyboard State
  const [notebookEntries, setNotebookEntries] = useState([
    {
      id: 'nb-1',
      title: 'Ketef Hinnom Silver Scrolls & Numbers 6:24–26 Transmission',
      category: 'Pillar I • Epigraphy & Pentateuch',
      timestamp: 'Seeded Research Dossier',
      content: `### Key Archaeological & Textual Synthesis\n- **Artifact:** Two rolled pure silver amulets (KH1 & KH2) excavated by Gabriel Barkay in Tomb 24 at Ketef Hinnom, Jerusalem (c. 600 BCE).\n- **Inscription:** Paleo-Hebrew micro-engraving of the Priestly Blessing (*"May YHWH bless you and keep you..."*).\n- **Significance:** Predates the Dead Sea Scrolls by ~500 years, demonstrating that the Priestly liturgy of Numbers 6 was already authoritative in First Temple Judah prior to the Babylonian exile.`
    },
    {
      id: 'nb-2',
      title: 'Show Concept: How AI Is Decoding the Dead Sea Scrolls',
      category: 'YouTube Script • @BibleTruthToldWithWonder',
      timestamp: 'Creator Storyboard',
      content: `### [0:00 COLD OPEN HOOK]\nWhat if artificial intelligence could look at a 2,100-year-old scroll from a desert cave and reveal the hidden fingerprints of two ancient scribes working side by side?\n\n### [PRIMARY ARTIFACT REVEAL]\n- Great Isaiah Scroll (1QIsaᵃ) from Qumran Cave 1.\n- University of Groningen neural network paleography (Popović et al., PLOS ONE) paired with Bayesian AMS radiocarbon calibration.\n- Confirms remarkable consonantal stability across 1,000 years to the Masoretic text.`
    }
  ]);
  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (activeView === 'workbench') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeView]);

  // Execute Research Query
  const handleRunQuery = async (overrideText = null, overrideMode = null, explicitVisual = null, specialistOverride = null) => {
    const prompt = (overrideText ?? queryInput).trim();
    if (!prompt || isGenerating) return;

    const modeToUse = overrideMode || chatMode;
    if (overrideMode) setChatMode(overrideMode);
    if (activeView !== 'workbench') setActiveView('workbench');

    const detectedVisual = explicitVisual
      ? {
          type: INSCRIPTIONS_LAB.some((i) => i.id === explicitVisual) ? 'inscription' : 'debate',
          id: explicitVisual
        }
      : detectVisualFocus(prompt);

    setStageFocus(detectedVisual);
    setSelectedGlyphIndex(0);

    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      mode: modeToUse,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: prompt
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!overrideText) setQueryInput('');
    setIsGenerating(true);

    try {
      const recentHistory = messages.filter((m) => m.id !== 'init-welcome').slice(-8);
      const result = await callFellowship(
        prompt,
        recentHistory,
        modeToUse,
        prefs.depth,
        {
          translation: prefs.translation,
          lens: prefs.lens,
          backendMode: prefs.backendMode,
          preferredModel: prefs.preferredModel,
        },
        specialistOverride || selectedSpecialist || null,
      );
      const aiReply = result.answer;

      const postVisual = explicitVisual ? detectedVisual : detectVisualFocus(prompt + ' ' + aiReply);
      setStageFocus(postVisual);

      const replyId = `m-${Date.now()}`;
      if (prefs.autoRead) speaker.speak(replyId, aiReply);
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'model',
          mode: modeToUse,
          visualRef: postVisual,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: aiReply,
          fellowship: {
            names: result.sections.map((x) => x.name),
            problems: result.guards.problems,
            cited: result.guards.citations.cited.length,
            refs: result.guards.scripture.refs.length,
            seal: result.seal
          }
        }
      ]);
    } catch (err) {
      const limited = Boolean(err?.message);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          mode: modeToUse,
          timestamp: 'Connection Notice',
          text: limited ? String(err.message) : 'The research fellowship could not be reached just now. Please try again in a moment.'
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Save to Research Notebook
  const handleSaveToNotebook = (content, modeTag = 'exegesis', customHeading = null) => {
    const extractedHeading =
      customHeading ||
      content
        .split('\n')
        .find((l) => l.trim().startsWith('#'))
        ?.replace(/^#+\s*/, '')
        .replace(/\*\*/g, '') ||
      `Biblical Research Synthesis (${new Date().toLocaleDateString()})`;

    const categoryMap = {
      exegesis: 'Exegesis & Textual Criticism',
      archaeology: 'Archaeology & Epigraphy Cross-Check',
      debate: 'Apologetics & Debate Dossier',
      script: 'YouTube Script • @BibleTruthToldWithWonder'
    };

    setNotebookEntries((prev) => [
      {
        id: `nb-${Date.now()}`,
        title: extractedHeading,
        category: categoryMap[modeTag] || 'Research Synthesis',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content
      },
      ...prev
    ]);
    setCopiedKey('saved-toast');
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportMarkdown = () => {
    const md = notebookEntries
      .map((entry) => `# ${entry.title}\n*${entry.category} • ${entry.timestamp}*\n\n${entry.content}\n\n---`)
      .join('\n\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BibleTruthToldWithWonder_Research_Notebook.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Active Stage Artifact Data
  const activeStageInscription =
    stageFocus.type === 'inscription'
      ? INSCRIPTIONS_LAB.find((i) => i.id === stageFocus.id) || INSCRIPTIONS_LAB[0]
      : null;

  const activeStageDebate =
    stageFocus.type === 'debate'
      ? DEBATE_CASE_STUDIES.find((d) => d.id === stageFocus.id) || DEBATE_CASE_STUDIES[0]
      : null;

  // Theme Palette: Codex Obsidian (Dark) vs. Vellum Parchment (Light)
  const ui = {
    page: isDark ? 'bg-[#0b0d12] text-slate-100' : 'bg-[#FAF6EE] text-[#231d16]',
    header: isDark
      ? 'bg-[#10131b]/95 border-[#D4AF37]/20 backdrop-blur-md'
      : 'bg-[#F3ECE0]/95 border-[#8B5E34]/20 backdrop-blur-md',
    panel: isDark
      ? 'bg-[#131722] border-[#D4AF37]/15 shadow-xl shadow-black/30'
      : 'bg-[#FFFDF9] border-[#8B5E34]/20 shadow-sm',
    subPanel: isDark
      ? 'bg-[#191f2e] border-slate-800'
      : 'bg-[#F5EFE4] border-[#8B5E34]/15',
    gold: isDark ? 'text-[#D4AF37]' : 'text-[#8B4513]',
    heading: isDark ? 'text-[#F3E5AB]' : 'text-[#2C1A0E]',
    muted: isDark ? 'text-slate-400' : 'text-[#6B5B4B]',
    input: isDark
      ? 'bg-[#0d1017] border-[#D4AF37]/30 text-slate-100 placeholder-slate-500 focus:border-[#D4AF37]'
      : 'bg-white border-[#8B5E34]/30 text-[#231d16] placeholder-[#9C8B7A] focus:border-[#8B4513]',
    primaryBtn: isDark
      ? 'bg-gradient-to-r from-[#C59B27] to-[#E0BC4B] hover:from-[#D4AF37] hover:to-[#EAC962] text-[#0b0d12] font-semibold shadow-lg shadow-amber-950/30'
      : 'bg-gradient-to-r from-[#7C3F11] to-[#9A531C] hover:from-[#8B4513] hover:to-[#A85D24] text-[#FAF6EE] font-semibold shadow-md',
    tabActive: isDark
      ? 'bg-[#D4AF37]/20 text-[#F3E5AB] border-[#D4AF37]/60'
      : 'bg-[#7C3F11] text-[#FAF6EE] border-[#7C3F11]',
    tabInactive: isDark
      ? 'bg-[#161b28] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
      : 'bg-[#EFE7D8] text-[#5C4B3B] border-[#8B5E34]/15 hover:bg-[#E6DCC8]'
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${ui.page}`}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[#D4AF37] focus:text-black">Skip to content</a>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} prefs={prefs} update={updatePrefs} speaker={speaker} isDark={isDark} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
        body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
      `}</style>

      {/* ==================================================================== */}
      {/* TOP MUSEUM-GRADE HEADER & CREATOR ECOSYSTEM BAR                      */}
      {/* ==================================================================== */}
      <header className={`sticky top-0 z-30 border-b ${ui.header}`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Title */}
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isDark
                  ? 'bg-gradient-to-br from-[#D4AF37]/25 to-blue-500/10 border-[#D4AF37]/50 text-[#D4AF37]'
                  : 'bg-gradient-to-br from-[#7C3F11] to-[#4A250A] border-[#7C3F11] text-[#FAF6EE]'
              }`}
            >
              <img src="/icon.svg" alt="" className="w-7 h-7 rounded-md" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`font-serif text-xl sm:text-2xl font-bold tracking-tight ${ui.heading}`}>
                  Biblical Research &amp; Apologetics Workbench
                </h1>
                <span
                  className={`hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                    isDark
                      ? 'bg-[#D4AF37]/10 text-[#F3E5AB] border-[#D4AF37]/30'
                      : 'bg-[#7C3F11]/10 text-[#7C3F11] border-[#7C3F11]/25'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" /> Genesis–Revelation • 85-Source Corpus
                </span>
              </div>
              <p className={`text-xs ${ui.muted}`}>
                Epigraphy, Textual Criticism, Levantine Archaeology &amp; Hermeneutics •{' '}
                <span className="font-medium">@BibleTruthToldWithWonder</span>
              </p>
            </div>
          </div>

          {/* Ecosystem Links & Theme Toggle */}
          <div className="flex items-center gap-2">
            {copiedKey === 'saved-toast' && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Notebook
              </span>
            )}

            <a
              href="https://www.youtube.com/@BibleTruthToldWithWonder"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                isDark
                  ? 'bg-red-950/40 border-red-500/30 text-red-300 hover:bg-red-900/40'
                  : 'bg-red-50 border-red-800/20 text-red-900 hover:bg-red-100'
              }`}
            >
              <Youtube className="w-3.5 h-3.5" />
              <span className="hidden md:inline">@BibleTruthToldWithWonder</span>
              <span className="md:hidden">YouTube</span>
            </a>

            <a
              href="https://preview--daniel-and-the-lions.lovable.app/?__lovable_receipt=mat_5m94cskpbd9ga85fyd3780e1fg"
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                isDark
                  ? 'bg-[#161b28] border-[#D4AF37]/30 text-[#F3E5AB] hover:bg-[#D4AF37]/15'
                  : 'bg-[#F5EFE4] border-[#8B5E34]/25 text-[#7C3F11] hover:bg-[#8B5E34]/10'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Companion App</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>

            <SettingsButton onClick={() => setSettingsOpen(true)} isDark={isDark} />
            <button
              onClick={() => setIsDark(!isDark)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`p-2 rounded-lg border transition ${
                isDark
                  ? 'bg-[#161b28] border-slate-700 text-[#D4AF37] hover:border-[#D4AF37]/50'
                  : 'bg-[#F5EFE4] border-[#8B5E34]/25 text-[#7C3F11] hover:border-[#7C3F11]'
              }`}
              title={isDark ? 'Switch to Vellum Parchment (Light)' : 'Switch to Codex Obsidian (Dark)'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Primary Workbench Navigation Tabs */}
        <nav className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'workbench', label: 'Research Chat & Evidence Stage', icon: Sparkles },
            { id: 'bible', label: 'Open Bible Codex', icon: BookOpen },
            { id: 'atlas', label: 'Canonical & Archaeological Atlas', icon: Clock },
            { id: 'paleography', label: 'Paleography & Inscription Lab', icon: Scroll },
            { id: 'debates', label: 'Forensic & Debate Comparator', icon: Scale },
            {
              id: 'notebook',
              label: `Research Notebook & Storyboard (${notebookEntries.length})`,
              icon: Film
            },
            { id: 'library', label: 'Library & Fellowship', icon: BookOpen }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border whitespace-nowrap transition ${
                  active ? ui.tabActive : ui.tabInactive
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ==================================================================== */}
      {/* MAIN WORKSPACE CONTENT                                               */}
      {/* ==================================================================== */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5">
        {activeView === 'workbench' && (
          <TopicalRibbon
            isDark={isDark}
            onOpenLibrary={() => setActiveView('library')}
            onSelectTopic={(topic) => {
              handleRunQuery(topic.prompt, topic.mode === 'chat' ? 'exegesis' : topic.mode);
            }}
          />
        )}
        {/* ------------------------------------------------------------------ */}
        {/* VIEW 1: SPLIT-PANE RESEARCH CHAT + LIVE VISUAL EVIDENCE STAGE      */}
        {/* ------------------------------------------------------------------ */}
        {activeView === 'workbench' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* LEFT/CENTER PANE (7 COLS): INTERACTIVE RESEARCH CHAT */}
            <section className="xl:col-span-7 flex flex-col">
              <div className={`rounded-2xl border flex flex-col overflow-hidden min-h-[640px] ${ui.panel}`}>
                {/* Research Mode Selector Bar */}
                <div
                  className={`p-3 border-b ${
                    isDark ? 'bg-[#0f131c] border-[#D4AF37]/15' : 'bg-[#F3ECE0] border-[#8B5E34]/15'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${ui.gold}`}>
                      Select Research &amp; Synthesis Mode
                    </span>
                    <button
                      onClick={() => setMessages([messages[0]])}
                      className={`text-[11px] px-2 py-0.5 rounded border transition ${
                        isDark
                          ? 'border-slate-700 text-slate-400 hover:text-slate-200'
                          : 'border-[#8B5E34]/20 text-[#6B5B4B] hover:text-[#231d16]'
                      }`}
                    >
                      Reset Session
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { id: 'exegesis', label: 'Deep Exegesis & Text', icon: BookOpen },
                      { id: 'archaeology', label: 'Archaeology & Epigraphy', icon: Compass },
                      { id: 'debate', label: 'Apologetics & Debate', icon: Scale },
                      { id: 'script', label: 'Show & YouTube Script', icon: Film }
                    ].map((m) => {
                      const MIcon = m.icon;
                      const active = chatMode === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setChatMode(m.id)}
                          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border transition ${
                            active
                              ? isDark
                                ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3E5AB]'
                                : 'bg-[#7C3F11] border-[#7C3F11] text-[#FAF6EE]'
                              : isDark
                              ? 'bg-[#151a26] border-slate-800 text-slate-400 hover:text-slate-200'
                              : 'bg-white/80 border-[#8B5E34]/15 text-[#5C4B3B] hover:border-[#8B5E34]/40'
                          }`}
                        >
                          <MIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Chat Messages Stream */}
                <div className="flex-1 p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[540px]">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[94%] rounded-2xl p-4 border ${
                            isUser
                              ? isDark
                                ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-slate-100'
                                : 'bg-[#7C3F11] border-[#63310C] text-[#FAF6EE]'
                              : isDark
                              ? 'bg-[#171c29] border-slate-800 text-slate-200'
                              : 'bg-white border-[#8B5E34]/20 text-[#231d16] shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 mb-1.5 text-[11px] opacity-75">
                            <span className="font-bold uppercase tracking-wider">
                              {isUser ? 'Researcher Query' : (msg.fellowship ? msg.fellowship.names.join(' · ') : 'Research Fellowship')}
                            </span>
                            <span>{msg.timestamp}</span>
                          </div>

                          {isUser ? (
                            <p className="text-sm sm:text-[15px] leading-relaxed">{msg.text}</p>
                          ) : (
                            <ScholarlyMarkdown text={msg.text} isDark={isDark} />
                          )}

                          {!isUser && msg.fellowship && (
                            <div className={`mt-3 text-[11px] leading-relaxed rounded-lg px-2.5 py-1.5 border ${
                              msg.fellowship.problems.length
                                ? isDark ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-amber-700/30 bg-amber-50 text-amber-900'
                                : isDark ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-emerald-700/25 bg-emerald-50 text-emerald-900'
                            }`}>
                              <span className="font-semibold">
                                {msg.fellowship.problems.length
                                  ? `Guards flagged ${msg.fellowship.problems.length}: ${msg.fellowship.problems.join('; ')}`
                                  : 'All guards passed'}
                              </span>
                              {` · ${msg.fellowship.refs} scripture reference(s) checked · ${msg.fellowship.cited} library source(s) cited · Notary seal #${msg.fellowship.seal.seq} ${msg.fellowship.seal.hash.slice(0, 12)}`}
                            </div>
                          )}

                          {/* Action Footer on AI Responses */}
                          {!isUser && msg.id !== 'init-welcome' && (
                            <div
                              className={`mt-3 pt-2.5 border-t flex flex-wrap items-center gap-2 ${
                                isDark ? 'border-slate-800' : 'border-[#8B5E34]/15'
                              }`}
                            >
                              {msg.visualRef && (
                                <button
                                  onClick={() => {
                                    setStageFocus(msg.visualRef);
                                    setSelectedGlyphIndex(0);
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                                    isDark
                                      ? 'bg-blue-500/10 border-blue-400/30 text-blue-300 hover:bg-blue-500/20'
                                      : 'bg-blue-900/10 border-blue-800/25 text-blue-900 hover:bg-blue-900/15'
                                  }`}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Sync Visual Evidence</span>
                                </button>
                              )}

                              <button
                                onClick={() => handleSaveToNotebook(msg.text, msg.mode)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                                  isDark
                                    ? 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#F3E5AB] hover:bg-[#D4AF37]/20'
                                    : 'bg-[#7C3F11]/10 border-[#7C3F11]/25 text-[#7C3F11] hover:bg-[#7C3F11]/15'
                                }`}
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>Save to Notebook</span>
                              </button>

                              <ListenButton id={msg.id} text={msg.text} speaker={speaker} isDark={isDark} />
                              <button
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition ${
                                  isDark
                                    ? 'border-slate-700 text-slate-400 hover:text-slate-200'
                                    : 'border-[#8B5E34]/20 text-[#6B5B4B] hover:text-[#231d16]'
                                }`}
                              >
                                {copiedKey === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {isGenerating && (
                    <div className="flex items-center gap-3 p-3.5 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 max-w-sm">
                      <div className="w-4 h-4 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
                      <span className={`text-xs font-medium ${ui.gold}`}>
                        Synthesizing canonical texts, epigraphy &amp; 44 sources...
                      </span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Multi-Topic Starter Prompts Strip */}
                <div
                  className={`px-4 py-2.5 border-t ${
                    isDark ? 'bg-[#0f131c] border-slate-800' : 'bg-[#F3ECE0] border-[#8B5E34]/15'
                  }`}
                >
                  <div className={`text-[11px] font-semibold mb-1.5 ${ui.muted}`}>
                    Cross-Canonical Research Prompts (Genesis–Revelation):
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {RESEARCH_STARTERS.map((starter, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          handleRunQuery(starter.prompt, starter.mode, starter.visualKey)
                        }
                        disabled={isGenerating}
                        className={`px-3 py-1.5 rounded-full text-xs border whitespace-nowrap transition shrink-0 ${
                          isDark
                            ? 'bg-[#161b28] border-slate-700 text-slate-300 hover:border-[#D4AF37] hover:text-[#F3E5AB]'
                            : 'bg-white border-[#8B5E34]/25 text-[#3D2E20] hover:border-[#7C3F11]'
                        }`}
                      >
                        <span className={`font-semibold mr-1 ${ui.gold}`}>[{starter.category}]</span>
                        {starter.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRunQuery();
                  }}
                  className={`p-3 sm:p-4 border-t flex items-center gap-2.5 ${
                    isDark ? 'bg-[#131722] border-[#D4AF37]/20' : 'bg-[#FFFDF9] border-[#8B5E34]/20'
                  }`}
                >
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="Ask about Genesis, Exodus, Isaiah scrolls, Tel Dan, Gospels, Paul, or request a YouTube script..."
                    aria-label="Your research question"
                    className={`flex-1 px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 transition ${ui.input}`}
                  />
                  <MicButton onText={setQueryInput} isDark={isDark} />
                  <button
                    type="submit"
                    disabled={isGenerating || !queryInput.trim()}
                    className={`px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 transition disabled:opacity-50 ${ui.primaryBtn}`}
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Research</span>
                  </button>
                </form>
              </div>
            </section>

            {/* RIGHT PANE (5 COLS): LIVE VISUAL EVIDENCE & ARTIFACT STAGE */}
            <aside className="xl:col-span-5 space-y-4">
              <div className={`p-5 rounded-2xl border ${ui.panel}`}>
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#D4AF37]/20">
                  <div className="flex items-center gap-2">
                    <Eye className={`w-4 h-4 ${ui.gold}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${ui.gold}`}>
                      Live Visual Evidence Stage
                    </span>
                  </div>

                  {/* Quick Stage Switcher */}
                  <select
                    value={`${stageFocus.type}:${stageFocus.id}`}
                    onChange={(e) => {
                      const [t, id] = e.target.value.split(':');
                      setStageFocus({ type: t, id });
                      setSelectedGlyphIndex(0);
                    }}
                    className={`text-xs px-2.5 py-1 rounded-lg border focus:outline-none ${ui.input}`}
                  >
                    <optgroup label="Primary Inscriptions & Manuscripts">
                      {INSCRIPTIONS_LAB.map((ins) => (
                        <option key={ins.id} value={`inscription:${ins.id}`}>
                          {ins.title.split('(')[0].trim()} ({ins.date})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Forensic & Archaeological Debates">
                      {DEBATE_CASE_STUDIES.map((deb) => (
                        <option key={deb.id} value={`debate:${deb.id}`}>
                          Debate: {deb.title.split(':')[0]}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* CASE A: INTERACTIVE INSCRIPTION & PALEOGRAPHY VISUAL CARD */}
                {activeStageInscription && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isDark
                              ? 'bg-[#D4AF37]/15 text-[#F3E5AB] border-[#D4AF37]/35'
                              : 'bg-[#7C3F11]/10 text-[#7C3F11] border-[#7C3F11]/25'
                          }`}
                        >
                          {activeStageInscription.date} • {activeStageInscription.scriptType}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-500">
                          ● {activeStageInscription.confidenceLabel}
                        </span>
                      </div>

                      <h3 className={`font-serif text-2xl font-bold mt-1 ${ui.heading}`}>
                        {activeStageInscription.title}
                      </h3>
                      <p className={`text-xs mt-0.5 ${ui.muted}`}>
                        <MapPin className="w-3 h-3 inline mr-1" />
                        {activeStageInscription.provenance} • {activeStageInscription.museum}
                      </p>
                    </div>

                    {/* Interactive Ancient Script Plate */}
                    <div
                      className={`p-4 rounded-xl border text-center ${
                        isDark
                          ? 'bg-gradient-to-b from-[#0d1018] to-[#161c2a] border-[#D4AF37]/30'
                          : 'bg-gradient-to-b from-[#F4ECDD] to-[#EAE0CD] border-[#8B5E34]/30'
                      }`}
                    >
                      <div className={`text-[10px] uppercase tracking-widest mb-2 ${ui.muted}`}>
                        Interactive Script Plate — Click Any Glyph / Word Below
                      </div>
                      <div
                        className={`text-2xl sm:text-3xl font-serif tracking-wider py-2 ${ui.gold}`}
                        dir="auto"
                      >
                        {activeStageInscription.originalLine}
                      </div>
                      <div className="text-xs font-mono opacity-80">
                        Transliteration: <strong>{activeStageInscription.transliteration}</strong>
                      </div>
                      <div className={`text-sm font-serif italic mt-1 ${ui.heading}`}>
                        {activeStageInscription.translation}
                      </div>

                      {/* Interactive Glyph Buttons */}
                      <div className="flex flex-wrap justify-center gap-1.5 mt-3 pt-3 border-t border-[#D4AF37]/15">
                        {activeStageInscription.glyphs.map((g, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedGlyphIndex(idx)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs border transition ${
                              selectedGlyphIndex === idx
                                ? isDark
                                  ? 'bg-[#D4AF37] text-[#0b0d12] border-[#D4AF37] font-bold'
                                  : 'bg-[#7C3F11] text-[#FAF6EE] border-[#7C3F11] font-bold'
                                : isDark
                                ? 'bg-[#1c2333] border-slate-700 text-slate-200 hover:border-[#D4AF37]/50'
                                : 'bg-white border-[#8B5E34]/25 text-[#231d16]'
                            }`}
                          >
                            {g.char}
                          </button>
                        ))}
                      </div>

                      {/* Selected Glyph Inspector Readout */}
                      {activeStageInscription.glyphs[selectedGlyphIndex] && (
                        <div
                          className={`mt-3 p-2.5 rounded-lg text-left text-xs border ${ui.subPanel}`}
                        >
                          <div className="font-bold">
                            {activeStageInscription.glyphs[selectedGlyphIndex].name} —{' '}
                            <span className={ui.gold}>
                              {activeStageInscription.glyphs[selectedGlyphIndex].meaning}
                            </span>
                          </div>
                          <div className={`mt-0.5 ${ui.muted}`}>
                            {activeStageInscription.glyphs[selectedGlyphIndex].note}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Evidentiary Confidence Bar */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold">Epigraphic &amp; Stratigraphic Consensus</span>
                        <span className={`font-bold ${ui.gold}`}>
                          {activeStageInscription.confidence}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800/40 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-[#D4AF37] rounded-full transition-all duration-500"
                          style={{ width: `${activeStageInscription.confidence}%` }}
                        />
                      </div>
                    </div>

                    {/* Historical & Canonical Impact */}
                    <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${ui.subPanel}`}>
                      <div>
                        <span className={`font-bold block ${ui.gold}`}>Historical Context:</span>
                        <p className="leading-relaxed mt-0.5">{activeStageInscription.context}</p>
                      </div>
                      <div>
                        <span className={`font-bold block ${ui.gold}`}>Canonical Significance:</span>
                        <p className="leading-relaxed mt-0.5">
                          {activeStageInscription.textualImpact}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveView('paleography')}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          isDark
                            ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                            : 'border-[#8B5E34]/25 text-[#231d16] hover:bg-[#8B5E34]/10'
                        }`}
                      >
                        Open Full Paleography Lab
                      </button>
                      <button
                        onClick={() =>
                          handleRunQuery(
                            `Provide a deep-dive exegesis and archaeological breakdown of ${activeStageInscription.title} (${activeStageInscription.date}) and its canonical impact.`,
                            'archaeology',
                            activeStageInscription.id
                          )
                        }
                        className={`py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 ${ui.primaryBtn}`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Query This Artifact</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CASE B: INTERACTIVE FORENSIC & ARCHAEOLOGICAL DEBATE CARD */}
                {activeStageDebate && (
                  <div className="space-y-4">
                    <div>
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border mb-1.5 ${
                          isDark
                            ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                            : 'bg-amber-900/10 text-amber-950 border-amber-800/25'
                        }`}
                      >
                        {activeStageDebate.verdictBadge}
                      </span>
                      <h3 className={`font-serif text-2xl font-bold ${ui.heading}`}>
                        {activeStageDebate.title}
                      </h3>
                      <p className={`text-xs mt-0.5 ${ui.muted}`}>
                        <strong>Canonical Anchor:</strong> {activeStageDebate.canonAnchor}
                      </p>
                    </div>

                    <p className={`text-xs leading-relaxed ${ui.muted}`}>
                      {activeStageDebate.summary}
                    </p>

                    {/* Side-by-Side Competing Models */}
                    <div className="space-y-2.5">
                      <div className={`p-3.5 rounded-xl border text-xs ${ui.subPanel}`}>
                        <div className="font-bold text-emerald-500 mb-1">
                          Model A: {activeStageDebate.modelA.name}
                        </div>
                        <div className={`text-[11px] italic mb-1.5 ${ui.muted}`}>
                          {activeStageDebate.modelA.proponents}
                        </div>
                        <ul className="space-y-1">
                          {activeStageDebate.modelA.points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-500 font-bold">+</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={`p-3.5 rounded-xl border text-xs ${ui.subPanel}`}>
                        <div className="font-bold text-amber-500 mb-1">
                          Model B: {activeStageDebate.modelB.name}
                        </div>
                        <div className={`text-[11px] italic mb-1.5 ${ui.muted}`}>
                          {activeStageDebate.modelB.proponents}
                        </div>
                        <ul className="space-y-1">
                          {activeStageDebate.modelB.points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-amber-500 font-bold">•</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-xl border text-xs ${
                        isDark
                          ? 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#F3E5AB]'
                          : 'bg-[#7C3F11]/10 border-[#7C3F11]/25 text-[#3D200A]'
                      }`}
                    >
                      {activeStageDebate.synthesisTakeaway}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedDebateId(activeStageDebate.id);
                          setActiveView('debates');
                        }}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          isDark
                            ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                            : 'border-[#8B5E34]/25 text-[#231d16] hover:bg-[#8B5E34]/10'
                        }`}
                      >
                        Open Full Debate Comparator
                      </button>
                      <button
                        onClick={() =>
                          handleRunQuery(
                            `Weigh both sides of "${activeStageDebate.title}" in full scholarly detail, citing our assimilated corpus.`,
                            'debate',
                            activeStageDebate.id
                          )
                        }
                        className={`py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 ${ui.primaryBtn}`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>Analyze Debate</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VIEW 2: CANONICAL & ARCHAEOLOGICAL ATLAS (1500 BCE – 150 CE)       */}
        {/* ------------------------------------------------------------------ */}
        {activeView === 'atlas' && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border ${ui.panel}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${ui.gold}`}>
                    Synchronized Redemptive-Historical &amp; Levantine Chronology
                  </span>
                  <h2 className={`font-serif text-2xl sm:text-3xl font-bold mt-1 ${ui.heading}`}>
                    Canonical &amp; Archaeological Atlas (Genesis to Revelation)
                  </h2>
                  <p className={`text-sm mt-1 ${ui.muted}`}>
                    Select a historical horizon to inspect synchronized biblical books, extrabiblical inscriptions, and active scholarly debates.
                  </p>
                </div>

                <button
                  onClick={() => setSelectedEraId('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border self-start ${
                    selectedEraId === 'all' ? ui.tabActive : ui.tabInactive
                  }`}
                >
                  Show All 6 Canonical Eras
                </button>
              </div>

              {/* Horizontal Era Timeline Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5 pt-5 border-t border-[#D4AF37]/15">
                {ERAS_TIMELINE.map((era) => {
                  const active = selectedEraId === era.id;
                  return (
                    <button
                      key={era.id}
                      onClick={() => setSelectedEraId(era.id)}
                      className={`text-left p-4 rounded-xl border transition ${
                        active
                          ? isDark
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] shadow-lg'
                            : 'bg-[#7C3F11]/10 border-[#7C3F11] shadow-sm'
                          : ui.subPanel
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-xs font-bold ${ui.gold}`}>{era.period}</span>
                        <span className={`text-[11px] font-medium ${ui.muted}`}>
                          {era.canonRange}
                        </span>
                      </div>
                      <h3 className={`font-serif text-lg font-bold ${ui.heading}`}>{era.label}</h3>
                      <p className={`text-xs mt-1 leading-relaxed ${ui.muted}`}>{era.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtered Inscriptions & Debates for Selected Era */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {INSCRIPTIONS_LAB.filter(
                (item) => selectedEraId === 'all' || item.eraId === selectedEraId
              ).map((item) => (
                <div key={item.id} className={`p-5 rounded-2xl border flex flex-col justify-between ${ui.panel}`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs font-bold ${ui.gold}`}>
                        {item.date} • {item.scriptType}
                      </span>
                      <span className="text-[11px] text-emerald-500 font-semibold">
                        {item.confidenceLabel}
                      </span>
                    </div>
                    <h4 className={`font-serif text-2xl font-bold ${ui.heading}`}>{item.title}</h4>
                    <div
                      className={`my-3 p-3 rounded-xl border text-center ${ui.subPanel}`}
                    >
                      <div className={`text-xl font-serif ${ui.gold}`}>{item.originalLine}</div>
                      <div className="text-xs italic mt-1">{item.translation}</div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${ui.muted}`}>
                      {item.textualImpact}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#D4AF37]/15">
                    <button
                      onClick={() => {
                        setLabInscriptionId(item.id);
                        setLabGlyphIdx(0);
                        setActiveView('paleography');
                      }}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border ${ui.tabInactive}`}
                    >
                      Inspect Script Glyphs
                    </button>
                    <button
                      onClick={() =>
                        handleRunQuery(
                          `Explore ${item.title} (${item.date}) in its canonical and archaeological context.`,
                          'archaeology',
                          item.id
                        )
                      }
                      className={`py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 ${ui.primaryBtn}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Research in Chat</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VIEW 3: INTERACTIVE PALEOGRAPHY & INSCRIPTION LAB                  */}
        {/* ------------------------------------------------------------------ */}
        {activeView === 'paleography' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Sidebar: Inscription Selector */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className={`p-4 rounded-2xl border ${ui.panel}`}>
                <h2 className={`font-serif text-2xl font-bold mb-1 ${ui.heading}`}>
                  Primary Inscriptions &amp; Papyri
                </h2>
                <p className={`text-xs mb-4 ${ui.muted}`}>
                  Select an ancient witness to inspect Paleo-Hebrew, Aramaic, Egyptian, Akkadian, or Greek letterforms.
                </p>

                <div className="space-y-2">
                  {INSCRIPTIONS_LAB.map((ins) => {
                    const active = labInscriptionId === ins.id;
                    return (
                      <button
                        key={ins.id}
                        onClick={() => {
                          setLabInscriptionId(ins.id);
                          setLabGlyphIdx(0);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border transition ${
                          active
                            ? isDark
                              ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F3E5AB]'
                              : 'bg-[#7C3F11]/10 border-[#7C3F11] text-[#2C1A0E]'
                            : ui.subPanel
                        }`}
                      >
                        <div className={`text-[11px] font-bold ${ui.gold}`}>
                          {ins.date} • {ins.scriptType}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">{ins.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Main Paleography Light-Table */}
            <div className="lg:col-span-8">
              {(() => {
                const current =
                  INSCRIPTIONS_LAB.find((i) => i.id === labInscriptionId) || INSCRIPTIONS_LAB[0];
                const activeGlyph = current.glyphs[labGlyphIdx] || current.glyphs[0];
                return (
                  <div className={`p-6 rounded-2xl border space-y-5 ${ui.panel}`}>
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D4AF37]/20 pb-4">
                      <div>
                        <span className={`text-xs font-bold uppercase tracking-wider ${ui.gold}`}>
                          {current.pillar}
                        </span>
                        <h3 className={`font-serif text-2xl sm:text-3xl font-bold mt-1 ${ui.heading}`}>
                          {current.title}
                        </h3>
                        <p className={`text-xs mt-1 ${ui.muted}`}>
                          <strong>Provenance:</strong> {current.provenance} •{' '}
                          <strong>Repository:</strong> {current.museum}
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          handleRunQuery(
                            `Provide a word-by-word paleographic and theological commentary on ${current.title} (${current.originalLine} — ${current.translation}).`,
                            'exegesis',
                            current.id
                          )
                        }
                        className={`px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 ${ui.primaryBtn}`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>AI Lexical &amp; Script Deep-Dive</span>
                      </button>
                    </div>

                    {/* Illuminated Epigraphic Light-Table */}
                    <div
                      className={`p-6 rounded-2xl border text-center ${
                        isDark
                          ? 'bg-gradient-to-b from-[#0a0d14] to-[#141926] border-[#D4AF37]/35'
                          : 'bg-gradient-to-b from-[#F4ECDD] to-[#E8DEC8] border-[#8B5E34]/35'
                      }`}
                    >
                      <div className={`text-xs uppercase tracking-widest mb-3 ${ui.muted}`}>
                        Click Any Sign / Word Below for Paleographic Analysis
                      </div>
                      <div className={`text-3xl sm:text-5xl font-serif py-3 tracking-widest ${ui.gold}`}>
                        {current.originalLine}
                      </div>
                      <div className="text-sm font-mono mt-1">
                        Transliteration: <strong>{current.transliteration}</strong>
                      </div>
                      <div className={`text-lg font-serif italic mt-1 ${ui.heading}`}>
                        {current.translation}
                      </div>

                      <div className="flex flex-wrap justify-center gap-2 mt-5 pt-4 border-t border-[#D4AF37]/20">
                        {current.glyphs.map((g, idx) => (
                          <button
                            key={idx}
                            onClick={() => setLabGlyphIdx(idx)}
                            className={`px-4 py-2 rounded-xl text-base font-serif border transition ${
                              labGlyphIdx === idx
                                ? isDark
                                  ? 'bg-[#D4AF37] text-[#0b0d12] border-[#D4AF37] font-bold scale-105'
                                  : 'bg-[#7C3F11] text-[#FAF6EE] border-[#7C3F11] font-bold scale-105'
                                : isDark
                                ? 'bg-[#1a2130] border-slate-700 text-slate-100 hover:border-[#D4AF37]'
                                : 'bg-white border-[#8B5E34]/30 text-[#231d16]'
                            }`}
                          >
                            {g.char}
                          </button>
                        ))}
                      </div>

                      {/* Detailed Glyph Card */}
                      <div className={`mt-4 p-4 rounded-xl border text-left ${ui.subPanel}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className={`font-serif text-lg font-bold ${ui.heading}`}>
                            {activeGlyph.char} — {activeGlyph.name}
                          </span>
                          <span className={`text-xs font-bold ${ui.gold}`}>
                            {activeGlyph.meaning}
                          </span>
                        </div>
                        <p className={`text-xs sm:text-sm ${ui.muted}`}>{activeGlyph.note}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div className={`p-4 rounded-xl border ${ui.subPanel}`}>
                        <h4 className={`font-bold mb-1.5 ${ui.gold}`}>
                          Archaeological Discovery Context
                        </h4>
                        <p className="leading-relaxed">{current.context}</p>
                      </div>
                      <div className={`p-4 rounded-xl border ${ui.subPanel}`}>
                        <h4 className={`font-bold mb-1.5 ${ui.gold}`}>
                          Impact on Biblical &amp; Textual Studies
                        </h4>
                        <p className="leading-relaxed">{current.textualImpact}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VIEW 4: FORENSIC & ARCHAEOLOGICAL DEBATE COMPARATOR                */}
        {/* ------------------------------------------------------------------ */}
        {activeView === 'debates' && (
          <div className="space-y-6">
            <div className={`p-5 rounded-2xl border ${ui.panel}`}>
              <h2 className={`font-serif text-2xl sm:text-3xl font-bold ${ui.heading}`}>
                Forensic, Archaeological &amp; Philosophical Debate Comparator
              </h2>
              <p className={`text-sm mt-1 ${ui.muted}`}>
                Compare competing models across contested excavations, scientific relic forensics, and historical-critical philosophy.
              </p>

              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#D4AF37]/15">
                {DEBATE_CASE_STUDIES.map((deb) => (
                  <button
                    key={deb.id}
                    onClick={() => setSelectedDebateId(deb.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      selectedDebateId === deb.id ? ui.tabActive : ui.tabInactive
                    }`}
                  >
                    {deb.title.split(':')[0]}
                  </button>
                ))}
              </div>
            </div>

            {(() => {
              const deb =
                DEBATE_CASE_STUDIES.find((d) => d.id === selectedDebateId) ||
                DEBATE_CASE_STUDIES[0];
              return (
                <div className={`p-6 rounded-2xl border space-y-5 ${ui.panel}`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#D4AF37]/20 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-xs font-bold uppercase tracking-wider ${ui.gold}`}>
                          {deb.pillar}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30 font-semibold">
                          {deb.verdictBadge}
                        </span>
                      </div>
                      <h3 className={`font-serif text-2xl sm:text-3xl font-bold ${ui.heading}`}>
                        {deb.title}
                      </h3>
                      <p className={`text-xs mt-1 ${ui.muted}`}>
                        <strong>Canonical Anchor:</strong> {deb.canonAnchor}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleRunQuery(
                          `Conduct a comprehensive, balanced apologetic analysis of "${deb.title}", comparing ${deb.modelA.name} against ${deb.modelB.name}.`,
                          'debate',
                          deb.id
                        )
                      }
                      className={`px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 self-start ${ui.primaryBtn}`}
                    >
                      <Scale className="w-4 h-4" />
                      <span>Run Full Debate Synthesis in AI</span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed">{deb.summary}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Model A */}
                    <div className={`p-5 rounded-2xl border ${ui.subPanel}`}>
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-500 mb-1">
                        Position / Hypothesis A
                      </div>
                      <h4 className={`font-serif text-xl font-bold ${ui.heading}`}>
                        {deb.modelA.name}
                      </h4>
                      <p className={`text-xs italic mb-3 ${ui.muted}`}>
                        Key Voices: {deb.modelA.proponents}
                      </p>
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {deb.modelA.points.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Model B */}
                    <div className={`p-5 rounded-2xl border ${ui.subPanel}`}>
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-1">
                        Position / Hypothesis B
                      </div>
                      <h4 className={`font-serif text-xl font-bold ${ui.heading}`}>
                        {deb.modelB.name}
                      </h4>
                      <p className={`text-xs italic mb-3 ${ui.muted}`}>
                        Key Voices: {deb.modelB.proponents}
                      </p>
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {deb.modelB.points.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div
                    className={`p-4 rounded-xl border text-sm font-medium ${
                      isDark
                        ? 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#F3E5AB]'
                        : 'bg-[#7C3F11]/10 border-[#7C3F11]/25 text-[#3D200A]'
                    }`}
                  >
                    {deb.synthesisTakeaway}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VIEW 5: RESEARCH NOTEBOOK & YOUTUBE CREATOR STORYBOARD             */}
        {/* ------------------------------------------------------------------ */}
        {activeView === 'bible' && (
          <BibleCodex
            isDark={isDark}
            onAskFellowship={(prompt) => {
              setActiveView('workbench');
              setQueryInput(prompt);
            }}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            isDark={isDark}
            onAskAgent={(agentKey, agentName) => {
              setSelectedSpecialist(agentKey === 'fellow' ? '' : agentKey);
              setActiveView('workbench');
              setQueryInput(`Ask ${agentName}: `);
            }}
            onAskSource={(sourceId, sourceTitle) => {
              handleRunQuery(`Summarize what ${sourceTitle} [L:${sourceId}] contributes to biblical scholarship and how to use it in study.`, 'exegesis');
            }}
          />
        )}

        {activeView === 'notebook' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Add Entry & Export */}
            <div className="lg:col-span-5 space-y-4">
              <div className={`p-5 rounded-2xl border ${ui.panel}`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className={`font-serif text-2xl font-bold ${ui.heading}`}>
                    Research Notebook &amp; Storyboard
                  </h2>
                  <button
                    onClick={handleExportMarkdown}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${ui.tabInactive}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export .MD</span>
                  </button>
                </div>

                <p className={`text-xs sm:text-sm mb-4 ${ui.muted}`}>
                  Curate study notes, canonical cross-references, and script outlines for{' '}
                  <a
                    href="https://www.youtube.com/@BibleTruthToldWithWonder"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`underline font-medium ${ui.gold}`}
                  >
                    @BibleTruthToldWithWonder
                  </a>
                  .
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customTitle.trim() || !customBody.trim()) return;
                    handleSaveToNotebook(customBody.trim(), 'exegesis', customTitle.trim());
                    setCustomTitle('');
                    setCustomBody('');
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Study Note or Episode Title..."
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${ui.input}`}
                  />
                  <textarea
                    rows={6}
                    value={customBody}
                    onChange={(e) => setCustomBody(e.target.value)}
                    placeholder="Write exegesis notes, inscription citations, or video script beats..."
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${ui.input}`}
                  />
                  <button
                    type="submit"
                    className={`w-full py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 ${ui.primaryBtn}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Entry to Notebook</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Saved Dossiers */}
            <div className="lg:col-span-7 space-y-4">
              {notebookEntries.map((entry) => (
                <div key={entry.id} className={`p-5 rounded-2xl border ${ui.panel}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-1.5 ${
                          isDark
                            ? 'bg-[#D4AF37]/10 text-[#F3E5AB] border-[#D4AF37]/25'
                            : 'bg-[#7C3F11]/10 text-[#7C3F11] border-[#7C3F11]/20'
                        }`}
                      >
                        {entry.category} • {entry.timestamp}
                      </span>
                      <h3 className={`font-serif text-xl font-bold ${ui.heading}`}>
                        {entry.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopy(entry.id, entry.content)}
                        className={`p-2 rounded-lg border transition ${ui.tabInactive}`}
                        title="Copy Entry"
                      >
                        {copiedKey === entry.id ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          setNotebookEntries((prev) => prev.filter((item) => item.id !== entry.id))
                        }
                        className={`p-2 rounded-lg border transition ${ui.tabInactive}`}
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border ${ui.subPanel}`}>
                    <ScholarlyMarkdown text={entry.content} isDark={isDark} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* FOOTER                                                               */}
      {/* ==================================================================== */}
      <footer
        className={`border-t py-4 px-4 sm:px-6 text-xs ${
          isDark
            ? 'bg-[#080a0e] border-slate-900 text-slate-500'
            : 'bg-[#F3ECE0] border-[#8B5E34]/15 text-[#6B5B4B]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Biblical Research &amp; Apologetics Workbench • Genesis to Revelation • Grounded in 44 Primary &amp; Scholarly Sources
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://www.youtube.com/@BibleTruthToldWithWonder"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              youtube.com/@BibleTruthToldWithWonder
            </a>
            <span>•</span>
            <a
              href="https://preview--daniel-and-the-lions.lovable.app/?__lovable_receipt=mat_5m94cskpbd9ga85fyd3780e1fg"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Daniel &amp; The Lions Companion
            </a>
          </div>
        </div>
      </footer>
      <FloatingFellowshipBar
        isDark={isDark}
        isGenerating={isGenerating}
        selectedSpecialist={selectedSpecialist}
        onSelectSpecialist={setSelectedSpecialist}
        onAsk={(prompt, specialist) => handleRunQuery(prompt, null, null, specialist || null)}
      />
    </div>
  );
}