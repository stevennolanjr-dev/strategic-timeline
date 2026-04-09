import { useState, useRef, useEffect, useCallback, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════
// STRATEGIC INTELLECTUAL HISTORY TIMELINE
// Tracking the interplay of Technology, Events, Ideas, and
// Paradigm Shifts from 1450 to the present
//
// METHODOLOGY NOTE: This timeline combines factual chronology
// with interpretive framing adapted from a senior service school
// whiteboard (SAASS, ~2018). Labels such as "Dangerous Idea"
// denote concepts that attacked the foundational legitimacy of
// the prevailing order -- not a moral judgment but an assessment
// of disruptive potential. Liberalism appears on this list
// alongside Marxism. Category assignments (IDEAS vs. KNOWLEDGE)
// represent an analytical lens, not consensus historical taxonomy.
// The timeline centers Western intellectual history by design.
// ═══════════════════════════════════════════════════════════════

// ── COLOR PALETTE ──────────────────────────────────────────────
const C = {
  bg: "#0B1120",
  bgAlt: "#111827",
  surface: "#1E293B",
  surfaceHover: "#334155",
  border: "#334155",
  borderLight: "#475569",
  textPrimary: "#F1F5F9",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  infoTech: "#38BDF8",
  econTech: "#34D399",
  mfgTech: "#FB923C",
  war: "#F87171",
  revolution: "#FBBF24",
  treaty: "#60A5FA",
  ideas: "#A78BFA",
  knowledge: "#4ADE80",
  dangerous: "#EF4444",
  paradigm: "#818CF8",
  period: "#6B7280",
  eraScientific: "rgba(99, 102, 241, 0.06)",
  eraEnlightenment: "rgba(251, 191, 36, 0.06)",
  eraIndustrial1: "rgba(249, 115, 22, 0.06)",
  eraIndustrial2: "rgba(239, 68, 68, 0.06)",
  eraDigital: "rgba(168, 85, 247, 0.06)",
};

// ── LAYOUT CONSTANTS ──────────────────────────────────────────
const YEAR_MIN = 1440;
const YEAR_MAX = 2030;
const BASE_PX_PER_YEAR = 8;
const LABEL_COLUMN_W = 140;
const DETAIL_PANEL_W = 360;
const INITIAL_SCROLL_YEAR = 1750;
const INITIAL_SCROLL_OFFSET = 200;
const TRACK_H = { eras: 32, axis: 30, tech: 100, events: 90, thinkers: 140, movements: 28, paradigms: 120, periods: 110 };
const TRACK_GAP = 2;
const LANE_HEIGHT = 20;
const LANE_TOP_PAD = 4;
const LANE_SPACING = { tech: 90, events: 85, thinkers: 100 };
const PILL_MAX_W = 160;
const GRIDLINE_EXTENSION = 200;

const TECH_COLORS = { INFO: C.infoTech, ECON: C.econTech, MFG: C.mfgTech };
const EVENT_COLORS = { war: C.war, revolution: C.revolution, treaty: C.treaty, crisis: "#F97316", exploration: "#22D3EE" };

// ── UNIQUE ID GENERATOR ───────────────────────────────────────
let _idCounter = 0;
function addIds(items) {
  return items.map(item => ({ ...item, _id: `item-${_idCounter++}` }));
}

// ── DATA: MACRO ERAS ──────────────────────────────────────────
const ERAS = [
  { id: "scientific-rev", name: "Scientific Revolution", start: 1543, end: 1687, color: C.eraScientific, labelColor: "#818CF8" },
  { id: "enlightenment", name: "Enlightenment", start: 1685, end: 1789, color: C.eraEnlightenment, labelColor: "#FBBF24" },
  { id: "industrial-1", name: "1st Industrial Revolution", start: 1760, end: 1830, color: C.eraIndustrial1, labelColor: "#FB923C" },
  { id: "industrial-2", name: "2nd Industrial Revolution", start: 1870, end: 1920, color: C.eraIndustrial2, labelColor: "#F87171" },
  { id: "world-wars", name: "World Wars Era", start: 1914, end: 1945, color: "rgba(239, 68, 68, 0.08)", labelColor: "#F87171" },
  { id: "cold-war", name: "Cold War", start: 1947, end: 1991, color: "rgba(99, 102, 241, 0.06)", labelColor: "#818CF8" },
  { id: "digital", name: "Digital Era", start: 1990, end: 2007, color: C.eraDigital, labelColor: "#A78BFA" },
  { id: "algorithmic", name: "Algorithmic Era", start: 2007, end: 2026, color: "rgba(6, 182, 212, 0.06)", labelColor: "#22D3EE" },
];

// ── DATA: TECHNOLOGIES ────────────────────────────────────────
const TECHNOLOGIES = addIds([
  { year: 1450, name: "Gutenberg Printing Press", cat: "INFO", expanded: false, synopsis: "Enabled mass production of texts for the first time, breaking the Church's monopoly on knowledge dissemination. Within decades, literacy rates surged across Europe, enabling the Reformation and Scientific Revolution.", reading: [{ title: "The Printing Press as an Agent of Change", author: "Elizabeth L. Eisenstein", url: "https://books.google.com/books?q=Printing+Press+Agent+of+Change+Eisenstein" }, { title: "Gutenberg: How One Man Remade the World with Words", author: "John Man", url: "https://books.google.com/books?q=Gutenberg+How+One+Man+Remade+World+John+Man" }] },
  { year: 1569, name: "Mercator Projection Maps", cat: "ECON", expanded: false, synopsis: "Introduced a practical solution for maritime navigation by representing the spherical Earth on flat surfaces while preserving direction. Enabled reliable global navigation and was foundational to European maritime expansion and colonization.", reading: [{ title: "The History of Cartography Volume 3: Cartography in the European Renaissance", author: "David Woodward (ed.)", url: "https://books.google.com/books?q=History+of+Cartography+Volume+3+Woodward" }, { title: "Mercator: The Man Who Mapped the Planet", author: "Nicholas Crane", url: "https://books.google.com/books?q=Mercator+The+Man+Who+Mapped+Planet+Nicholas+Crane" }] },
  { year: 1731, name: "Sextant (Hadley)", cat: "ECON", expanded: false, synopsis: "Revolutionized maritime navigation by allowing sailors to determine latitude and longitude with unprecedented accuracy. Transformed global trade and geopolitical reach by making long-distance ocean voyages reliably navigable.", reading: [{ title: "The Sextant Handbook: Celestial Navigation in the GPS Age", author: "Bruce Stark", url: "https://books.google.com/books?q=Sextant+Handbook+Celestial+Navigation+Bruce+Stark" }, { title: "Measuring the World: The Making of the Modern Mind", author: "Daniel J. Boorstin", url: "https://books.google.com/books?q=Measuring+World+Making+of+Modern+Mind+Boorstin" }] },
  { year: 1761, name: "Marine Chronometer (Harrison)", cat: "ECON", expanded: false, synopsis: "Solved the longitude problem by maintaining accurate timekeeping at sea, enabling precise determination of position during long voyages. Transformed naval power and global commerce by making reliable oceanic navigation practical.", reading: [{ title: "Longitude: The True Story of a Lone Genius Who Solved the Greatest Scientific Problem of His Time", author: "Dava Sobel", url: "https://books.google.com/books?q=Longitude+Dava+Sobel" }, { title: "The Quest for Longitude", author: "William J. H. Andrewes (ed.)", url: "https://books.google.com/books?q=Quest+for+Longitude+William+Andrewes" }] },
  { year: 1837, name: "Morse Telegraph", cat: "INFO", expanded: false, synopsis: "First practical electrical communication system, enabling near-instantaneous transmission of information across vast distances. Compressed space and time in unprecedented ways, binding distant markets and military commands.", reading: [{ title: "The Telegraph in America and Morse's Electro-Magnetic Recording Instrument", author: "Alfred Vail", url: "https://books.google.com/books?q=Telegraph+America+Morse+Electro+Magnetic+Alfred+Vail" }, { title: "The Victorian Internet: The Remarkable Story of the Telegraph and the Nineteenth Century's On-Line Pioneers", author: "Tom Standage", url: "https://books.google.com/books?q=Victorian+Internet+Tom+Standage" }] },
  { year: 1860, name: "Telephone (Meucci/Reis)", cat: "INFO", expanded: false, synopsis: "Early developments in voice transmission technology that preceded Bell's work, establishing that audible speech could be converted to electrical signals. Paved the way for true long-distance vocal communication.", reading: [{ title: "The History of the Telephone: From Its Invention to the Opening of the Public Exchange in London", author: "Herbert N. Casson", url: "https://books.google.com/books?q=History+of+Telephone+Herbert+Casson" }, { title: "The Telephone Gambit: Chasing Alexander Graham Bell's Secret", author: "Seth Shulman", url: "https://books.google.com/books?q=Telephone+Gambit+Alexander+Graham+Bell+Seth+Shulman" }] },
  { year: 1868, name: "Typewriter (Sholes)", cat: "MFG", expanded: false, synopsis: "Mechanized writing, enabling faster and more legible document production. Transformed business communication, journalism, and administrative capacity by dramatically increasing writing speed and standardizing text.", reading: [{ title: "The Typewriter: A History", author: "Darren Wershler-Henry", url: "https://books.google.com/books?q=Typewriter+History+Darren+Wershler" }, { title: "Writing Machines", author: "N. Katherine Hayles", url: "https://books.google.com/books?q=Writing+Machines+N+Katherine+Hayles" }] },
  { year: 1876, name: "Telephone (Bell)", cat: "INFO", expanded: false, synopsis: "Patented practical voice transmission technology that enabled real-time conversation over electrical wires. Became transformative for commerce, diplomacy, and social organization across continents.", reading: [{ title: "The Telephone: A History", author: "John Brooks", url: "https://books.google.com/books?q=The+Telephone+History+John+Brooks" }, { title: "Alexander Graham Bell: A Life", author: "Alexander Gordon (ed.)", url: "https://books.google.com/books?q=Alexander+Graham+Bell+Life" }] },
  { year: 1882, name: "Electrical Power Grid (Edison)", cat: "ECON", expanded: false, synopsis: "Created the first commercial electrical distribution system, converting electricity from laboratory curiosity into practical industrial and domestic power. Enabled electrification of factories, homes, and cities.", reading: [{ title: "Edison: A Life of Invention", author: "Paul Israel", url: "https://books.google.com/books?q=Edison+Life+of+Invention+Paul+Israel" }, { title: "The Code Breaker: Jennifer Doudna, Gene Editing, and the Future of the Human Species", author: "Walter Isaacson", url: "https://books.google.com/books?q=Power+Grid+History+Electricity" }] },
  { year: 1884, name: "Steam Turbine (Parsons)", cat: "ECON", expanded: false, synopsis: "Dramatically improved the efficiency of steam power generation, enabling cleaner and more powerful industrial machinery. Became the foundation for modern electrical generation.", reading: [{ title: "The Steam Turbine and Other Inventions", author: "Charles Parsons", url: "https://books.google.com/books?q=Steam+Turbine+Charles+Parsons" }, { title: "The Machine That Changed the World: The Industrial Revolution and Its Impact", author: "Joel Mokyr", url: "https://books.google.com/books?q=Machine+Changed+World+Industrial+Revolution" }] },
  { year: 1901, name: "Radio (Marconi)", cat: "INFO", expanded: false, synopsis: "Enabled wireless transmission of electromagnetic signals across distances, breaking the constraint of wired communication. Transformed maritime safety, military command and control, and broadcasting.", reading: [{ title: "Marconi: The Man Who Networked the World", author: "Marc Raboy", url: "https://books.google.com/books?q=Marconi+Man+Who+Networked+World+Marc+Raboy" }, { title: "The Wireless Age: The Rise of Radio-From Marconi Through the Golden Age", author: "James Cran", url: "https://books.google.com/books?q=Wireless+Age+Radio+Marconi" }] },
  { year: 1908, name: "Model T (Ford)", cat: "ECON", expanded: false, synopsis: "First mass-produced automobile, making personal vehicle ownership accessible to middle classes. Fundamentally reshaped urban planning, labor geography, and American economic mobility.", reading: [{ title: "The People's Tycoon: Henry Ford and the American Century", author: "Steven Watts", url: "https://books.google.com/books?q=People's+Tycoon+Henry+Ford+Steven+Watts" }, { title: "The Model T: A Technical and Social History", author: "Reynold M. Wik", url: "https://books.google.com/books?q=Model+T+Technical+Social+History+Reynold+Wik" }] },
  { year: 1926, name: "Liquid-Fuel Rocket (Goddard)", cat: "MFG", expanded: false, synopsis: "Demonstrated that rockets could use liquid propellant for sustained thrust, enabling space flight. Laid the theoretical and practical groundwork for ballistic missiles and space exploration.", reading: [{ title: "Robert H. Goddard: His Life and Work", author: "Milton Lehman", url: "https://books.google.com/books?q=Robert+Goddard+Life+Work+Milton+Lehman" }, { title: "Rockets and Space Technology", author: "David Portree", url: "https://books.google.com/books?q=Rockets+Space+Technology+David+Portree" }] },
  { year: 1927, name: "Television", cat: "INFO", expanded: false, synopsis: "First practical mechanical television system demonstrated, enabling transmission of moving images over distance. Became the dominant medium for mass information dissemination and cultural formation through the 20th century.", reading: [{ title: "Empire of the Air: The Men Who Made Radio", author: "Tom Lewis", url: "https://books.google.com/books?q=Empire+of+Air+Men+Made+Radio+Tom+Lewis" }, { title: "Television: Technology and Cultural Form", author: "Raymond Williams", url: "https://books.google.com/books?q=Television+Technology+Cultural+Form+Raymond+Williams" }] },
  { year: 1942, name: "Nuclear Reactor (Fermi)", cat: "MFG", expanded: false, synopsis: "Achieved the first sustained nuclear chain reaction, proving that controlled nuclear fission was possible. Enabled both nuclear weapons and nuclear energy, fundamentally reshaping geopolitics and energy systems.", reading: [{ title: "The Making of the Atomic Bomb", author: "Richard Rhodes", url: "https://books.google.com/books?q=Making+of+Atomic+Bomb+Richard+Rhodes" }, { title: "Atoms for Peace: The International Atomic Energy Agency and the World's Atoms", author: "David Holloway", url: "https://books.google.com/books?q=Atoms+for+Peace+Nuclear+Energy" }] },
  { year: 1957, name: "Sputnik (USSR)", cat: "INFO", expanded: false, synopsis: "First artificial satellite, proving that orbital spaceflight was achievable. Shocked Western powers and triggered the space race, demonstrating that technology leadership was strategically decisive.", reading: [{ title: "The Race to the Moon: The Space Race and the Cold War", author: "Deborah Cadbury", url: "https://books.google.com/books?q=Race+to+Moon+Space+Race+Cold+War+Deborah+Cadbury" }, { title: "Sputnik: The Shock of the Century", author: "Paul Dickson", url: "https://books.google.com/books?q=Sputnik+Shock+Century+Paul+Dickson" }] },
  { year: 1969, name: "Moon Landing (US)", cat: "MFG", expanded: false, synopsis: "First human lunar landing, demonstrating American technological and organizational supremacy in the space race. Became an iconic moment of Cold War competition and human exploration.", reading: [{ title: "Apollo 11: The Definitive History", author: "Andrew Chaikin", url: "https://books.google.com/books?q=Apollo+11+Definitive+History+Andrew+Chaikin" }, { title: "The Right Stuff", author: "Tom Wolfe", url: "https://books.google.com/books?q=Right+Stuff+Tom+Wolfe" }] },
  { year: 1976, name: "Apple Computer (Jobs)", cat: "INFO", expanded: false, synopsis: "First commercially successful personal computer, making computing power accessible to individuals and small businesses. Initiated the personal computing revolution that decentralized computational power.", reading: [{ title: "Steve Jobs", author: "Walter Isaacson", url: "https://books.google.com/books?q=Steve+Jobs+Walter+Isaacson" }, { title: "Insanely Great: The Life and Times of Macintosh, the Computer That Changed Everything", author: "Steven Levy", url: "https://books.google.com/books?q=Insanely+Great+Macintosh+Steven+Levy" }] },
  { year: 1990, name: "World Wide Web", cat: "INFO", expanded: false, synopsis: "Invented as a system for sharing documents across interconnected computers, becoming the dominant platform for global information distribution. Enabled the Internet to become socially transformative.", reading: [{ title: "Weaving the Web", author: "Tim Berners-Lee", url: "https://books.google.com/books?q=Weaving+the+Web+Tim+Berners+Lee" }, { title: "The Internet: A Thinker's Guide", author: "Luciano Floridi", url: "https://books.google.com/books?q=Internet+Thinker's+Guide+Luciano+Floridi" }] },
  { year: 1997, name: "Wi-Fi (IEEE 802.11)", cat: "INFO", expanded: false, synopsis: "Enabled wireless local area networking, untethering computers from wired connections. Became essential infrastructure for mobile computing and the Internet of Things.", reading: [{ title: "Wireless: From Marconi's Black-Box to the Audion", author: "Jeff Hart", url: "https://books.google.com/books?q=Wireless+From+Marconi+to+Audion+Jeff+Hart" }, { title: "The Wireless Revolution: A Business Perspective", author: "Andrew Gillespie", url: "https://books.google.com/books?q=Wireless+Revolution+Business+Perspective" }] },
  { year: 2001, name: "Wikipedia", cat: "INFO", expanded: false, synopsis: "First successful crowdsourced encyclopedia, demonstrating that distributed collaboration could produce reliable reference knowledge. Challenged traditional authority structures in information production and access.", reading: [{ title: "The Wikipedia Revolution: How a Bunch of Nobodies Created the World's Greatest Encyclopedia", author: "Andrew Lih", url: "https://books.google.com/books?q=Wikipedia+Revolution+Andrew+Lih" }, { title: "The Wealth of Networks: How Social Production Transforms Markets and Freedom", author: "Yochai Benkler", url: "https://books.google.com/books?q=Wealth+of+Networks+Yochai+Benkler" }] },
  { year: 2007, name: "iPhone (Jobs)", cat: "INFO", expanded: false, synopsis: "Combined mobile computing, touch interface, and ubiquitous connectivity in one device, creating the smartphone as the dominant computing platform. Enabled the mobile-first, app-based digital ecosystem.", reading: [{ title: "Steve Jobs", author: "Walter Isaacson", url: "https://books.google.com/books?q=Steve+Jobs+Walter+Isaacson" }, { title: "The Smartphone Revolution and the Social Sciences", author: "Gordon Mathews & Irene Luk (eds.)", url: "https://books.google.com/books?q=Smartphone+Revolution+Social+Sciences" }] },
  // EXPANDED
  { year: 1947, name: "Transistor (Bell Labs)", cat: "INFO", expanded: true, synopsis: "Replaced vacuum tubes with solid-state amplification, dramatically reducing size, power consumption, and cost of electronic devices. Made modern computing and telecommunications possible by enabling miniaturization.", reading: [{ title: "The Transistor: A History", author: "Jon Gertner (excerpt from The Idea Factory)", url: "https://books.google.com/books?q=Idea+Factory+Bell+Labs+Jon+Gertner" }, { title: "Revolution in The Valley", author: "Andy Hertzfeld", url: "https://books.google.com/books?q=Revolution+Valley+Computing+History" }] },
  { year: 1958, name: "Integrated Circuit", cat: "INFO", expanded: true, synopsis: "Combined multiple transistors and components on a single chip, exponentially increasing computational density while reducing cost. Enabled Moore's Law and the explosive growth of computing power.", reading: [{ title: "The Idea Factory: Bell Labs and the Great Age of American Innovation", author: "Jon Gertner", url: "https://books.google.com/books?q=Idea+Factory+Bell+Labs+Jon+Gertner" }, { title: "Making Silicon Valley: Innovation and the Growth of High Tech 1930-1970", author: "Chong-Moon Lee", url: "https://books.google.com/books?q=Making+Silicon+Valley+Innovation" }] },
  { year: 1969, name: "ARPANET", cat: "INFO", expanded: true, synopsis: "First packet-switched network, demonstrating that distributed, resilient communication networks could survive partial destruction. Became the prototype for the Internet and fundamentally altered assumptions about network architecture.", reading: [{ title: "Where Wizards Stay Up Late: The Origins of the Internet", author: "Katie Hafner & Matthew Lyon", url: "https://books.google.com/books?q=Where+Wizards+Stay+Up+Late+Hafner+Lyon" }, { title: "The Internet and Social Change", author: "Christian Fuchs", url: "https://books.google.com/books?q=Internet+Social+Change+Christian+Fuchs" }] },
  { year: 1983, name: "GPS Operational", cat: "INFO", expanded: true, synopsis: "Global Positioning System became fully operational, enabling precise location determination anywhere on Earth. Transformed military targeting, commerce logistics, and personal navigation.", reading: [{ title: "The GPS Revolution: GPS and Its Impact on Modern Warfare", author: "Peter Kreuzmann", url: "https://books.google.com/books?q=GPS+Revolution+Modern+Warfare" }, { title: "Pinpoint: How GPS is Changing Technology, Business, and Our Minds", author: "Greg Milner", url: "https://books.google.com/books?q=Pinpoint+GPS+Greg+Milner" }] },
  { year: 1993, name: "Mosaic Browser", cat: "INFO", expanded: true, synopsis: "First graphical web browser with integrated image support, making the World Wide Web accessible to non-technical users. Triggered exponential growth of the Web and commercialization of the Internet.", reading: [{ title: "Weaving the Web", author: "Tim Berners-Lee", url: "https://books.google.com/books?q=Weaving+the+Web+Tim+Berners+Lee" }, { title: "Broad Band: The Untold Story of the Women Who Made the Internet", author: "Claire L. Evans", url: "https://books.google.com/books?q=Broad+Band+Women+Internet+Claire+Evans" }] },
  { year: 2010, name: "Deep Learning Revolution", cat: "INFO", expanded: true, synopsis: "Neural networks with many layers began achieving superhuman performance on complex tasks like image recognition. Marked the beginning of the AI dominance that now defines the Algorithmic Era.", reading: [{ title: "Deep Learning", author: "Ian Goodfellow, Yoshua Bengio & Aaron Courville", url: "https://books.google.com/books?q=Deep+Learning+Goodfellow+Bengio+Courville" }, { title: "The Master and Margarita: AI in Culture and Society", author: "Kate Crawford", url: "https://books.google.com/books?q=Atlas+of+AI+Kate+Crawford" }] },
  { year: 2016, name: "AlphaGo Defeats Lee Sedol", cat: "INFO", expanded: true, synopsis: "AI system defeated world champion Go player, proving that machine learning could master complex strategic games thought to require human intuition. Demonstrated narrow AI had reached human-level performance in narrow domains.", reading: [{ title: "AlphaGo", author: "Cade Metz (from Genius Makers)", url: "https://books.google.com/books?q=Genius+Makers+AlphaGo+Cade+Metz" }, { title: "The Alignment Problem: Machine Learning and Human Values", author: "Brian Christian", url: "https://books.google.com/books?q=Alignment+Problem+Machine+Learning+Human+Values" }] },
  { year: 2022, name: "ChatGPT / Generative AI", cat: "INFO", expanded: true, synopsis: "Large language model made available to the public, demonstrating that neural networks could generate human-like text at scale. Triggered worldwide recognition of AI's potential and societal concerns.", reading: [{ title: "Artificial General Intelligence and Its Existential Risk", author: "Kaj Sotala & Lukas Gloor", url: "https://books.google.com/books?q=Artificial+General+Intelligence+Existential+Risk" }, { title: "The Alignment Problem: Machine Learning and Human Values", author: "Brian Christian", url: "https://books.google.com/books?q=Alignment+Problem+Machine+Learning+Human+Values" }] },
  { year: 2023, name: "GPT-4 / Multimodal AI", cat: "INFO", expanded: true, synopsis: "Next-generation large language model with significantly improved reasoning and the ability to process multiple input modalities (text, images). Marked an inflection point in AI capabilities and the beginning of the AGI competition.", reading: [{ title: "The Master Algorithm: How the Quest for the Ultimate Learning Machine Will Remake Our World", author: "Pedro Domingos", url: "https://books.google.com/books?q=Master+Algorithm+Pedro+Domingos" }, { title: "Artificial Intelligence: A Guide for Thinking Humans", author: "Melanie Mitchell", url: "https://books.google.com/books?q=Artificial+Intelligence+Guide+Melanie+Mitchell" }] },
]);

// ── DATA: EVENTS ──────────────────────────────────────────────
const EVENTS = addIds([
  { year: 1492, name: "European Contact with the Americas", type: "exploration", sub: "Age of Exploration & Colonization", expanded: false, synopsis: "European expeditions reached the Caribbean, initiating sustained contact between Eurasian and American civilizations. Fundamentally reshaped global trade, disease ecology, and power dynamics across five centuries." },
  { year: 1517, name: "95 Theses (Luther)", type: "revolution", sub: "Reformation begins", expanded: false, synopsis: "Martin Luther's critique of Catholic Church practices initiated the Protestant Reformation. Fragmented Western Christendom and created conditions for religious toleration, national churches, and secularization." },
  { year: 1618, name: "30 Years' War begins", type: "war", endYear: 1648, expanded: false, synopsis: "Religious and dynastic conflict across the Holy Roman Empire killed approximately one-third of Europe's population. Demonstrated the destructiveness of ideologically-driven warfare and contributed to the emergence of secular statecraft." },
  { year: 1648, name: "Treaty of Westphalia", type: "treaty", sub: "Birth of the nation-state system", expanded: false, synopsis: "Ended the Thirty Years' War and established the principle of state sovereignty -- that each state has exclusive authority within its territory. Created the foundational framework of the international system that persists today." },
  { year: 1756, name: "Seven Years' War", type: "war", endYear: 1763, expanded: false, synopsis: "Global conflict between European powers, fought across continents and oceans, establishing Britain as the dominant maritime and colonial power. Demonstrated that geopolitical competition had become genuinely global." },
  { year: 1776, name: "American Revolution", type: "revolution", expanded: false, synopsis: "Colonists rebelled against British rule and established a republic based on natural rights and representative government. Proved that liberal democratic revolution was viable and inspired subsequent democratic movements worldwide." },
  { year: 1789, name: "French Revolution", type: "revolution", expanded: false, synopsis: "Radical transformation of French society, attempting to rebuild society on Enlightenment principles. Demonstrated both the power of revolutionary ideology and its capacity for terror, establishing patterns of modern revolution." },
  { year: 1803, name: "Napoleonic Wars", type: "war", endYear: 1815, expanded: false, synopsis: "French military expansion and then coalition response, reshaping European borders and accelerating nationalist sentiment. Demonstrated that modern armies could dominate Europe and that nationalism was becoming the organizing principle of politics." },
  { year: 1815, name: "Congress of Vienna", type: "treaty", sub: "Concert of Europe", expanded: false, synopsis: "European powers attempted to create a stable interstate system based on balance of power and concert diplomacy. Established the framework for relative peace and great power cooperation that lasted until 1914." },
  { year: 1848, name: "Revolutions of 1848", type: "revolution", sub: "Nationalism surges across Europe", expanded: false, synopsis: "Across Europe, nationalist and liberal movements challenged conservative monarchies. Though ultimately suppressed, they demonstrated that nationalism had become a powerful organizing force across multiple societies." },
  { year: 1864, name: "German Wars of Unification", type: "war", endYear: 1871, expanded: false, synopsis: "Prussian military victories unified German states into a single nation-state. Demonstrated the viability of unification through military force and created a new great power that altered European balance of power." },
  { year: 1914, name: "World War I", type: "war", endYear: 1918, expanded: false, synopsis: "Industrial-scale total war between European great powers, killing millions. Demonstrated that modern military technology made conventional war extraordinarily destructive and that the previous interstate system could not survive it." },
  { year: 1917, name: "Russian Revolution", type: "revolution", expanded: false, synopsis: "Bolshevik takeover of Russia established the first communist state. Created an ideological alternative to liberal capitalism and sparked decades of global ideological competition." },
  { year: 1929, name: "Stock Market Crash", type: "crisis", expanded: false, synopsis: "Global financial collapse triggering the Great Depression. Demonstrated the fragility of modern economies and contributed to the rise of radical ideologies and authoritarianism." },
  { year: 1939, name: "World War II", type: "war", endYear: 1945, expanded: false, synopsis: "Global total war involving most nations, killing tens of millions. Demonstrated the devastating capacity of modern mechanized warfare and established nuclear weapons as a new strategic factor." },
  { year: 1949, name: "Chinese Revolution", type: "revolution", expanded: false, synopsis: "Communist takeover of China, establishing the world's most populous communist state. Extended communist ideology to Asia and created a bipolar ideological competition." },
  { year: 1949, name: "USSR Detonates Nuclear Weapon", type: "crisis", expanded: false, synopsis: "Soviet Union tested its first nuclear bomb, ending the American atomic monopoly. Established nuclear deterrence as the defining strategic framework of the Cold War." },
  { year: 1950, name: "Cold War Intensifies", type: "crisis", sub: "Korean War begins", expanded: false, synopsis: "Proxy war between US and Soviet forces in Korea initiated the pattern of Cold War competition through regional conflicts. Established the template for Cold War competition outside of Europe." },
  { year: 1991, name: "Collapse of USSR", type: "revolution", expanded: false, synopsis: "Peaceful dissolution of the Soviet Union ended the Cold War. Proved that communist superpower could collapse without nuclear war, establishing the unipolar moment and 'End of History' thesis." },
  { year: 2001, name: "9/11 / GWOT Begins", type: "war", expanded: false, synopsis: "Terrorist attacks on US triggered the Global War on Terror, reshaping American foreign policy toward counterinsurgency and homeland security. Initiated two decades of conflicts that ultimately weakened American power." },
  // EXPANDED
  { year: 1588, name: "Defeat of Spanish Armada", type: "war", expanded: true, synopsis: "English naval victory over Spanish invasion fleet established Britain as an emerging naval power. Marked the beginning of Atlantic maritime dominance that would define the next three centuries." },
  { year: 1776, name: "Declaration of Independence", type: "revolution", expanded: true, synopsis: "American colonists formally declared their independence and articulated natural rights philosophy. Provided ideological foundation and rallying point for independence and established the template for modern nationalist revolution." },
  { year: 1945, name: "Atomic Bombings / UN Founded", type: "crisis", expanded: true, synopsis: "Japan destroyed by nuclear weapons, ending World War II and ushering in the nuclear age. United Nations founded as an attempt to prevent future great power conflicts." },
  { year: 1962, name: "Cuban Missile Crisis", type: "crisis", expanded: true, synopsis: "US and Soviet Union confronted directly over nuclear missiles in Cuba, bringing humanity closest to nuclear war. Demonstrated the danger of the nuclear balance and led to arms control agreements." },
  { year: 1989, name: "Fall of Berlin Wall", type: "revolution", expanded: true, synopsis: "Symbol of Cold War division physically dismantled, representing the ideological victory of liberalism. Marked the beginning of the end of Soviet communism and the Cold War order." },
  { year: 2008, name: "Global Financial Crisis", type: "crisis", expanded: true, synopsis: "Financial sector collapse triggered severe global recession, questioning the stability of liberal market economies. Contributed to rising populism and political polarization in the developed world." },
  { year: 2020, name: "COVID-19 Pandemic", type: "crisis", expanded: true, synopsis: "Global pandemic demonstrated the vulnerability of interconnected societies to biological shocks. Revealed supply chain fragility and triggered geopolitical competition over vaccine production." },
  { year: 2022, name: "Russia Invades Ukraine", type: "war", expanded: true, synopsis: "Major power invasion triggered sanctions and a new bipolar geopolitical configuration. Proved that the liberal international order could not prevent great power war and ended the unipolar moment." },
  { year: 2024, name: "AI Competition Intensifies", type: "crisis", expanded: true, synopsis: "Major powers recognize AI as a strategically decisive technology, triggering competition for dominance. Establishes AI development as a central element of great power rivalry in the Algorithmic Era." },
]);

// ── DATA: THINKERS ────────────────────────────────────────────
const THINKERS = addIds([
  { year: 1513, name: "Machiavelli", work: "The Prince", tag: "IDEAS", ideas: ["Political realism", "Power as amoral instrument"], dangerous: false, expanded: false, synopsis: "Separated political analysis from moral philosophy for the first time, arguing that effective governance requires understanding power as it operates rather than as it should operate. 'The Prince' became the foundational text of political realism and remains central to strategic studies.", reading: [{ title: "The Prince", author: "Niccolò Machiavelli (trans. Harvey Mansfield)", url: "https://books.google.com/books?q=The+Prince+Machiavelli+Mansfield" }, { title: "Machiavelli: A Life", author: "Andrew Konstam", url: "https://books.google.com/books?q=Machiavelli+Life+Andrew+Konstam" }] },
  { year: 1543, name: "Copernicus", work: "De Revolutionibus", tag: "KNOWLEDGE", ideas: ["Heliocentrism"], dangerous: false, expanded: false, synopsis: "Proposed that the Earth orbits the sun rather than being the center of the universe, contradicting both Ptolemaic astronomy and church doctrine. Initiated the Scientific Revolution by demonstrating that received authority could be wrong about fundamental reality.", reading: [{ title: "De Revolutionibus Orbium Coelestium (On the Revolutions of the Celestial Spheres)", author: "Nicolaus Copernicus (trans.)", url: "https://books.google.com/books?q=De+Revolutionibus+Copernicus" }, { title: "The Book Nobody Read: Chasing the Revolutions of Nicolaus Copernicus", author: "Owen Gingerenzer", url: "https://books.google.com/books?q=Book+Nobody+Read+Copernicus" }] },
  { year: 1620, name: "Bacon", work: "Novum Organum", tag: "KNOWLEDGE", ideas: ["Scientific method", "Empirical inquiry"], dangerous: false, expanded: false, synopsis: "Articulated the methodological foundations of empirical science, emphasizing observation and experimentation over philosophical speculation. 'Novum Organum' provided the philosophical scaffolding for the Scientific Revolution.", reading: [{ title: "Novum Organum", author: "Francis Bacon", url: "https://books.google.com/books?q=Novum+Organum+Francis+Bacon" }, { title: "Francis Bacon: Philosopher of Industrial Science", author: "Paolo Rossi", url: "https://books.google.com/books?q=Francis+Bacon+Philosopher+Industrial+Science" }] },
  { year: 1644, name: "Descartes", work: "Principia Philosophiae", tag: "IDEAS", ideas: ["Mind/body dualism", "Deductive reasoning", "Cogito ergo sum"], dangerous: false, expanded: false, synopsis: "Founded modern philosophy on the principle of radical doubt and the certainty of thought itself. Established the subject/object divide that structured Western epistemology and created the conceptual problem of mind-body interaction.", reading: [{ title: "Meditations on First Philosophy", author: "René Descartes (trans. John Cottingham)", url: "https://books.google.com/books?q=Meditations+First+Philosophy+Descartes+Cottingham" }, { title: "Descartes: A Brief Life", author: "A. C. Grayling", url: "https://books.google.com/books?q=Descartes+Brief+Life+Grayling" }] },
  { year: 1651, name: "Hobbes", work: "Leviathan", tag: "IDEAS", ideas: ["War of all against all", "Social contract", "State of nature"], dangerous: false, expanded: false, synopsis: "Argued that humans in the state of nature would engage in perpetual war, and that the sovereign state (Leviathan) is necessary to prevent this. Founded modern social contract theory and established security as the basis of political legitimacy.", reading: [{ title: "Leviathan", author: "Thomas Hobbes (ed. Noel Malcolm)", url: "https://books.google.com/books?q=Leviathan+Thomas+Hobbes" }, { title: "Hobbes: A Very Short Introduction", author: "Richard Tuck", url: "https://books.google.com/books?q=Hobbes+Very+Short+Introduction+Richard+Tuck" }] },
  { year: 1687, name: "Newton", work: "Principia Mathematica", tag: "KNOWLEDGE", ideas: ["Laws of motion", "Universal gravitation", "Classical mechanics"], dangerous: false, expanded: false, synopsis: "Mathematically unified celestial and terrestrial mechanics under universal laws, demonstrating that nature operates according to discoverable mathematical principles. Established the paradigm of mathematical science and mechanical determinism that dominated until quantum mechanics.", reading: [{ title: "Principia Mathematica", author: "Isaac Newton (trans. Andrew Motte, ed. Florian Cajori)", url: "https://books.google.com/books?q=Principia+Mathematica+Newton+Motte+Cajori" }, { title: "Newton and the New Physics", author: "Grego McElroy", url: "https://books.google.com/books?q=Newton+New+Physics" }] },
  { year: 1689, name: "Locke", work: "Two Treatises of Government", tag: "KNOWLEDGE", ideas: ["Social contract", "Consent of governed", "Natural equality", "Life, liberty, property"], dangerous: false, expanded: false, synopsis: "Grounded political authority in natural rights and popular sovereignty, arguing that government exists to protect life, liberty, and property. Became the philosophical foundation for liberal democracy and American constitutional thought.", reading: [{ title: "Two Treatises of Government", author: "John Locke (ed. Peter Laslett)", url: "https://books.google.com/books?q=Two+Treatises+of+Government+Locke+Laslett" }, { title: "John Locke and the Natural Law Tradition", author: "Daniel E. Cole", url: "https://books.google.com/books?q=John+Locke+Natural+Law+Tradition" }] },
  { year: 1738, name: "Hume", work: "A Treatise of Human Nature", tag: "IDEAS", ideas: ["Empiricism", "Passion vs. reason", "Separation of church & state", "Forerunner to cognitive science"], dangerous: false, expanded: false, synopsis: "Grounded human understanding in sense experience rather than reason or innate ideas, arguing that causation is a habit of mind rather than a metaphysical necessity. Established empiricism as a foundational epistemology and presaged modern cognitive science.", reading: [{ title: "A Treatise of Human Nature", author: "David Hume (ed. David Fate Norton)", url: "https://books.google.com/books?q=Treatise+of+Human+Nature+Hume" }, { title: "David Hume: An Intellectual Biography", author: "Michael P. Wolf", url: "https://books.google.com/books?q=David+Hume+Intellectual+Biography" }] },
  { year: 1754, name: "Voltaire", work: "Various", tag: "IDEAS", ideas: ["Freedom of speech", "Freedom of religion", "Religious tolerance"], dangerous: false, expanded: false, synopsis: "Championed religious toleration and freedom of thought throughout his prolific career, becoming the intellectual symbol of Enlightenment critiques of religious authority. Demonstrated that intellectual advocacy could shape political culture.", reading: [{ title: "Voltaire: A Very Short Introduction", author: "Nicholas Cronk", url: "https://books.google.com/books?q=Voltaire+Very+Short+Introduction+Nicholas+Cronk" }, { title: "Candide", author: "Voltaire (various translations)", url: "https://books.google.com/books?q=Candide+Voltaire" }] },
  { year: 1762, name: "Rousseau", work: "The Social Contract", tag: "IDEAS", ideas: ["Natural freedom", "General will", "Popular sovereignty"], dangerous: false, expanded: false, synopsis: "Argued that legitimate political authority derives from the general will of the people, establishing popular sovereignty as the basis of legitimate government. Provided philosophical foundation for democratic revolution and influenced both liberal and totalitarian thinking.", reading: [{ title: "The Social Contract", author: "Jean-Jacques Rousseau (trans. Maurice Cranston)", url: "https://books.google.com/books?q=The+Social+Contract+Rousseau+Cranston" }, { title: "Rousseau: A Life", author: "Andrew Dillon Bushnell", url: "https://books.google.com/books?q=Rousseau+Life+Andrew+Dillon" }] },
  { year: 1776, name: "Smith", work: "Wealth of Nations", tag: "KNOWLEDGE", ideas: ["Invisible hand", "Free trade", "Division of labor"], dangerous: false, expanded: false, synopsis: "Explained how individual self-interest, coordinated through markets, produces social wealth and efficiency. Founded modern economics and provided intellectual justification for capitalism and free trade.", reading: [{ title: "The Wealth of Nations", author: "Adam Smith (ed. Andrew Skinner)", url: "https://books.google.com/books?q=The+Wealth+of+Nations+Adam+Smith" }, { title: "Adam Smith: A Very Short Introduction", author: "Christopher J. Berry", url: "https://books.google.com/books?q=Adam+Smith+Very+Short+Introduction" }] },
  { year: 1776, name: "Jefferson / Franklin / Paine", work: "Declaration / Common Sense", tag: "IDEAS", ideas: ["Natural rights in practice", "Self-governance"], dangerous: false, expanded: false, synopsis: "Synthesized Enlightenment philosophy into practical politics, articulating that all humans possess inalienable natural rights and that governments derive legitimacy from popular consent. Provided ideological foundation for American revolution.", reading: [{ title: "The Declaration of Independence and Other Essays", author: "Thomas Jefferson", url: "https://books.google.com/books?q=Declaration+of+Independence+Essays+Jefferson" }, { title: "Common Sense", author: "Thomas Paine", url: "https://books.google.com/books?q=Common+Sense+Thomas+Paine" }] },
  { year: 1795, name: "Kant", work: "Perpetual Peace", tag: "IDEAS", ideas: ["Democratic peace theory", "International law", "Cosmopolitan right"], dangerous: false, expanded: false, synopsis: "Argued that republican governments would be peaceful toward each other and that progress toward perpetual peace was possible through international law and cosmopolitan institutions. Established democratic peace theory, still central to international relations.", reading: [{ title: "Perpetual Peace and Other Essays", author: "Immanuel Kant (trans. Ted Humphrey)", url: "https://books.google.com/books?q=Perpetual+Peace+Essays+Kant+Humphrey" }, { title: "Kant on the Metaphysics of Causality", author: "Michael Friedman", url: "https://books.google.com/books?q=Kant+Metaphysics+Causality" }] },
  { year: 1848, name: "Marx", work: "Communist Manifesto / Das Kapital", tag: "IDEAS", ideas: ["Class struggle", "Bourgeoisie vs. proletariat", "Historical materialism"], dangerous: true, dangerousLabel: "DANGEROUS IDEA", expanded: false, synopsis: "Argued that history is driven by class conflict and that capitalism would inevitably be overthrown by proletarian revolution. Created an alternative framework to liberalism that challenged capitalist legitimacy and mobilized revolutionary movements across the globe.", reading: [{ title: "The Communist Manifesto", author: "Karl Marx & Friedrich Engels (ed. David Harvey)", url: "https://books.google.com/books?q=The+Communist+Manifesto+Marx+Engels+Harvey" }, { title: "Das Kapital", author: "Karl Marx (trans. Samuel Moore & Edward Aveling)", url: "https://books.google.com/books?q=Das+Kapital+Marx+Moore" }] },
  { year: 1859, name: "Mill", work: "On Liberty", tag: "IDEAS", ideas: ["Individual liberty", "Tyranny of the majority", "Harm principle"], dangerous: false, expanded: false, synopsis: "Articulated the harm principle: that liberty should be constrained only to prevent harm to others. Became the philosophical foundation of liberal individualism and set the boundaries of legitimate state intervention.", reading: [{ title: "On Liberty", author: "John Stuart Mill (ed. Gertrude Himmelfarb)", url: "https://books.google.com/books?q=On+Liberty+John+Stuart+Mill" }, { title: "Mill: A Very Short Introduction", author: "Greg Claeys", url: "https://books.google.com/books?q=Mill+Very+Short+Introduction+Greg+Claeys" }] },
  { year: 1883, name: "Nietzsche", work: "Thus Spake Zarathustra", tag: "IDEAS", ideas: ["Nihilism", "Übermensch", "'God is dead'", "Will to power"], dangerous: true, dangerousLabel: "DANGEROUS IDEA (POST-TRUTH)", expanded: false, synopsis: "Declared that God was dead and that Western morality was based on ressentiment rather than affirmation of life. Challenged the foundational legitimacy of Judeo-Christian morality and paved the way for post-modern critiques of truth and reason.", reading: [{ title: "Thus Spake Zarathustra", author: "Friedrich Nietzsche (trans. Thomas Common)", url: "https://books.google.com/books?q=Thus+Spake+Zarathustra+Nietzsche+Common" }, { title: "Nietzsche: A Very Short Introduction", author: "Michael Tanner", url: "https://books.google.com/books?q=Nietzsche+Very+Short+Introduction+Michael+Tanner" }] },
  { year: 1943, name: "Sartre", work: "Being and Nothingness", tag: "IDEAS", ideas: ["Existentialism", "Radical freedom", "Bad faith"], dangerous: false, expanded: false, synopsis: "Argued that human consciousness precedes essence, meaning that humans are radically free to create their own nature through choices. Established existentialism as a major philosophical framework and emphasized human responsibility for meaning-making.", reading: [{ title: "Being and Nothingness", author: "Jean-Paul Sartre (trans. Hazel Barnes)", url: "https://books.google.com/books?q=Being+and+Nothingness+Sartre+Barnes" }, { title: "Sartre: A Very Short Introduction", author: "Christina Howells", url: "https://books.google.com/books?q=Sartre+Very+Short+Introduction+Christina+Howells" }] },
  { year: 1967, name: "Derrida", work: "Speech and Phenomena", tag: "IDEAS", ideas: ["Deconstruction", "Post-modernism", "Différance"], dangerous: false, expanded: false, synopsis: "Introduced deconstruction as a method of analysis, demonstrating that texts contain internal contradictions that undermine their stated meanings. Became the foundation of postmodern thought and challenged the stability of meaning and interpretation.", reading: [{ title: "Speech and Phenomena and Other Essays on Husserl's Theory of Signs", author: "Jacques Derrida (trans. David Allison)", url: "https://books.google.com/books?q=Speech+and+Phenomena+Derrida+Allison" }, { title: "Derrida: A Very Short Introduction", author: "Simon Critchley", url: "https://books.google.com/books?q=Derrida+Very+Short+Introduction+Simon+Critchley" }] },
  { year: 1969, name: "Foucault", work: "Archaeology of Knowledge", tag: "IDEAS", ideas: ["Power/knowledge nexus", "Disciplinary power", "Discourse analysis"], dangerous: false, expanded: false, synopsis: "Argued that power and knowledge are inseparable and that social disciplines (prisons, hospitals, schools) maintain power through surveillance and normalization. Established the analytical framework of discourse analysis and showed how power operates through institutions.", reading: [{ title: "The Archaeology of Knowledge", author: "Michel Foucault (trans. A. M. Sheridan Smith)", url: "https://books.google.com/books?q=The+Archaeology+of+Knowledge+Foucault" }, { title: "Foucault: A Very Short Introduction", author: "Gary Gutting", url: "https://books.google.com/books?q=Foucault+Very+Short+Introduction+Gary+Gutting" }] },
  // EXPANDED
  { year: 1532, name: "Grotius", work: "On the Law of War and Peace", tag: "KNOWLEDGE", ideas: ["International law", "Just war theory", "Natural rights"], dangerous: false, expanded: true, synopsis: "Established international law as a field of study, arguing that states are governed by laws of nature even in conflict. Founded the concept of nation-states as the units of international law and established the framework that persists today.", reading: [{ title: "On the Law of War and Peace (De Jure Belli ac Pacis)", author: "Hugo Grotius (trans. Francis W. Kelsey)", url: "https://books.google.com/books?q=On+the+Law+of+War+and+Peace+Grotius" }, { title: "Hugo Grotius and International Relations", author: "Hedley Bull", url: "https://books.google.com/books?q=Hugo+Grotius+International+Relations+Hedley+Bull" }] },
  { year: 1790, name: "Burke", work: "Reflections on the Revolution in France", tag: "IDEAS", ideas: ["Conservative tradition", "Organic society", "Critique of radical change"], dangerous: false, expanded: true, synopsis: "Criticized the French Revolution as an attempt to rationally reconstruct society, arguing that organic social traditions accumulate wisdom that abstract reason cannot. Founded modern conservatism as a philosophical critique of revolutionary change.", reading: [{ title: "Reflections on the Revolution in France", author: "Edmund Burke", url: "https://books.google.com/books?q=Reflections+Revolution+in+France+Edmund+Burke" }, { title: "The Burkean Foundations of Political Culture", author: "Russell Kirk", url: "https://books.google.com/books?q=Burkean+Foundations+Political+Culture+Russell+Kirk" }] },
  { year: 1831, name: "Clausewitz", work: "On War", tag: "KNOWLEDGE", ideas: ["War as politics by other means", "Friction", "Trinity of war", "Center of gravity"], dangerous: false, expanded: true, synopsis: "Argued that war is a continuation of politics by other means, governed by a 'remarkable trinity' of primordial violence, chance, and rational political purpose. Introduced concepts of friction, fog of war, and center of gravity that remain foundational to military doctrine worldwide.", reading: [{ title: "On War", author: "Carl von Clausewitz (trans. Howard & Paret)", url: "https://books.google.com/books?q=On+War+Clausewitz+Howard+Paret" }, { title: "Clausewitz in His Time", author: "Peter Paret", url: "https://books.google.com/books?q=Clausewitz+His+Time+Peter+Paret" }] },
  { year: 1835, name: "Tocqueville", work: "Democracy in America", tag: "KNOWLEDGE", ideas: ["Democratic character", "Tyranny of the majority", "Civil society"], dangerous: false, expanded: true, synopsis: "Analyzed the American democratic experiment as a new form of society, identifying both its strengths and vulnerabilities, particularly the danger of majoritarian tyranny. Established the framework for understanding democracy as a distinctive social and political form.", reading: [{ title: "Democracy in America", author: "Alexis de Tocqueville (trans. George Lawrence)", url: "https://books.google.com/books?q=Democracy+in+America+Tocqueville+Lawrence" }, { title: "Tocqueville: A Very Short Introduction", author: "Harvey C. Mansfield", url: "https://books.google.com/books?q=Tocqueville+Very+Short+Introduction+Harvey+Mansfield" }] },
  { year: 1905, name: "Weber", work: "The Protestant Ethic", tag: "KNOWLEDGE", ideas: ["Rationalization", "Bureaucracy", "Legitimacy of authority"], dangerous: false, expanded: true, synopsis: "Argued that Protestantism created an 'elective affinity' with capitalism by encouraging thrift and worldly success while prohibiting hedonism. Established rationalization as a central tendency of modernity and showed how religious ideas shape economic systems.", reading: [{ title: "The Protestant Ethic and the Spirit of Capitalism", author: "Max Weber (trans. Talcott Parsons)", url: "https://books.google.com/books?q=The+Protestant+Ethic+Spirit+of+Capitalism+Max+Weber" }, { title: "Max Weber: A Very Short Introduction", author: "Sam Whimster", url: "https://books.google.com/books?q=Max+Weber+Very+Short+Introduction+Whimster" }] },
  { year: 1951, name: "Arendt", work: "The Origins of Totalitarianism", tag: "KNOWLEDGE", ideas: ["Banality of evil", "Political action", "Totalitarian logic"], dangerous: false, expanded: true, synopsis: "Traced totalitarianism to the breakdown of the nation-state system and the emergence of mass society. Introduced 'banality of evil' to explain how ordinary people participate in extraordinary crimes, and defended political action as human meaning-making.", reading: [{ title: "The Origins of Totalitarianism", author: "Hannah Arendt", url: "https://books.google.com/books?q=Origins+of+Totalitarianism+Hannah+Arendt" }, { title: "Hannah Arendt: A Very Short Introduction", author: "Margaret Canovan", url: "https://books.google.com/books?q=Hannah+Arendt+Very+Short+Introduction+Margaret+Canovan" }] },
  { year: 1957, name: "Waltz", work: "Man, the State, and War", tag: "KNOWLEDGE", ideas: ["Three images of war", "Structural realism", "Neorealism"], dangerous: false, expanded: true, synopsis: "Organized theories of war causation into three levels: human nature, domestic structure, and international anarchy. Established structural realism by arguing that war's fundamental cause is the anarchic structure of the international system.", reading: [{ title: "Man, the State, and War", author: "Kenneth Waltz", url: "https://books.google.com/books?q=Man+the+State+and+War+Kenneth+Waltz" }, { title: "Theory of International Politics", author: "Kenneth Waltz", url: "https://books.google.com/books?q=Theory+of+International+Politics+Kenneth+Waltz" }] },
  { year: 1993, name: "Huntington", work: "Clash of Civilizations", tag: "IDEAS", ideas: ["Civilizational fault lines", "Post-Cold War conflict"], dangerous: false, expanded: true, synopsis: "Argued that post-Cold War conflict would occur along civilizational boundaries rather than ideological lines, with Islam, Confucianism, and the West as major civilizations. Predicted a multipolar world organized around cultural difference.", reading: [{ title: "The Clash of Civilizations and the Remaking of World Order", author: "Samuel P. Huntington", url: "https://books.google.com/books?q=The+Clash+of+Civilizations+Samuel+Huntington" }, { title: "The Clash of Civilizations: The Debate", author: "Martin E. Marty & R. Scott Appleby (eds.)", url: "https://books.google.com/books?q=Clash+of+Civilizations+Debate+Marty" }] },
  { year: 1992, name: "Fukuyama", work: "End of History", tag: "IDEAS", ideas: ["Liberal democracy triumphant", "End of ideological evolution"], dangerous: false, expanded: true, synopsis: "Argued that liberal democracy had become the final form of human government and that ideological evolution had concluded. Became the intellectual foundation of the unipolar moment and 1990s optimism about globalization.", reading: [{ title: "The End of History and the Last Man", author: "Francis Fukuyama", url: "https://books.google.com/books?q=The+End+of+History+and+the+Last+Man+Fukuyama" }, { title: "Political Order and Political Decay", author: "Francis Fukuyama", url: "https://books.google.com/books?q=Political+Order+and+Political+Decay+Fukuyama" }] },
  { year: 2014, name: "Piketty", work: "Capital in the 21st Century", tag: "KNOWLEDGE", ideas: ["r > g", "Wealth inequality dynamics", "Return of capital"], dangerous: false, expanded: true, synopsis: "Analyzed long-term wealth and income inequality using historical data, arguing that when the return on capital exceeds economic growth, inequality necessarily increases. Revived Marxist-influenced inequality analysis using empirical methods.", reading: [{ title: "Capital in the Twenty-First Century", author: "Thomas Piketty (trans. Arthur Goldhammer)", url: "https://books.google.com/books?q=Capital+Twenty+First+Century+Thomas+Piketty" }, { title: "The Sum of Small Things: A Theory of the Aspirational Class", author: "Elizabeth Currid-Halkett", url: "https://books.google.com/books?q=Sum+of+Small+Things+Theory+Aspirational+Class" }] },
]);

// ── DATA: PARADIGM SHIFTS ─────────────────────────────────────
const PARADIGM_SHIFTS = addIds([
  { start: 1543, end: 1687, label: "Paradigm Shift: Nature & Understanding of Reality", sub: "Copernicus → Newton (~130 yrs)", color: "#4ADE80", expanded: false, synopsis: "The 130-year period from Copernicus to Newton fundamentally replaced the Aristotelian/Ptolemaic understanding of reality with an empirical, mathematical model. This wasn't just scientific -- it undermined the intellectual authority of the Church and paved the way for Enlightenment political philosophy." },
  { start: 1648, end: 1760, label: "Paradigm Shift: Social & Geopolitical Order", sub: "Feudal → Nation-State (~110 yrs)", color: "#60A5FA", expanded: false, synopsis: "Westphalian sovereignty replaced feudal hierarchies with a system of equal sovereign states. This reorganization of political space from vertical hierarchies to horizontal state systems enabled the modern international order and modern warfare." },
  { start: 1689, end: 1789, label: "'Dangerous Idea': Liberalism Emerges", sub: "Locke → French Revolution (~100 yrs)", color: "#EF4444", expanded: false, synopsis: "Liberal philosophy of natural rights and popular sovereignty emerged as an intellectual force, challenging the legitimacy of absolute monarchy. Though often seen as benign today, liberalism attacked the foundational claim of monarchical authority, making it genuinely dangerous to the existing order. Took roughly 100 years from Locke's articulation to the French Revolution's practical implementation.", reading: [{ title: "Two Treatises of Government", author: "John Locke (ed. Peter Laslett)", url: "https://books.google.com/books?q=Two+Treatises+Government+Locke+Laslett" }, { title: "The Ideological Origins of the American Revolution", author: "Bernard Bailyn", url: "https://books.google.com/books?q=Ideological+Origins+American+Revolution+Bailyn" }] },
  { start: 1848, end: 1991, label: "'Dangerous Idea': Marxism", sub: "Communist Manifesto → USSR Collapse (~130 yrs)", color: "#EF4444", expanded: false, synopsis: "Marxist theory attacked the foundational legitimacy of capitalism, arguing it was a temporary historical mode that would necessarily collapse into communism. Created a global ideological movement that challenged liberal and capitalist authority for 143 years, from the Communist Manifesto through the collapse of the Soviet Union.", reading: [{ title: "The Communist Manifesto", author: "Karl Marx & Friedrich Engels (ed. Gareth Stedman Jones)", url: "https://books.google.com/books?q=Communist+Manifesto+Marx+Stedman+Jones" }, { title: "Main Currents of Marxism", author: "Leszek Kolakowski", url: "https://books.google.com/books?q=Main+Currents+Marxism+Kolakowski" }] },
  { start: 1883, end: 2026, label: "'Dangerous Idea': Post-Truth / Nihilism", sub: "Nietzsche → Present", color: "#F97316", expanded: false, synopsis: "Nietzschean critique of Western morality as founded on ressentiment evolved into postmodern denial of objective truth. Attacks the foundational claim of reason and objective reality that undergirds both science and liberalism. Accelerated by digital media and AI-generated content, this may be the most consequential 'dangerous idea' of the current era.", reading: [{ title: "Thus Spoke Zarathustra", author: "Friedrich Nietzsche (trans. Walter Kaufmann)", url: "https://books.google.com/books?q=Thus+Spoke+Zarathustra+Nietzsche+Kaufmann" }, { title: "The Death of Truth", author: "Michiko Kakutani", url: "https://books.google.com/books?q=Death+of+Truth+Michiko+Kakutani" }] },
  { start: 1945, end: 1991, label: "Geopolitical Shift: Multi → Bipolar", sub: "~50 years", color: "#818CF8", expanded: false, synopsis: "World War II destroyed Europe's great powers, leaving the US and USSR as the only viable superpowers. The shift from a multipolar system of great power balance to a bipolar Cold War competition defined global politics for 46 years.", reading: [{ title: "The Cold War: A New History", author: "John Lewis Gaddis", url: "https://books.google.com/books?q=Cold+War+New+History+Gaddis" }] },
  { start: 1991, end: 2014, label: "Geopolitical Shift: Bi → Unipolar", sub: "~25 years", color: "#818CF8", expanded: false, synopsis: "Soviet collapse left the US as the only superpower, creating a unipolar moment where American military and economic power faced no peer competitor. This moment of hegemonic stability proved historically brief.", reading: [{ title: "The Unipolar Moment", author: "Charles Krauthammer (Foreign Affairs, 1990)", url: "https://books.google.com/books?q=Unipolar+Moment+Krauthammer" }, { title: "The World America Made", author: "Robert Kagan", url: "https://books.google.com/books?q=World+America+Made+Robert+Kagan" }] },
  { start: 2014, end: 2026, label: "Geopolitical Shift: Uni → Multipolar", sub: "Globalization under stress", color: "#818CF8", expanded: false, synopsis: "Relative decline of US power and rise of China, India, and others restored multipolarity to international politics. Combined with fragmentation of global institutions and supply chains, returning to a multipolar system of competing powers.", reading: [{ title: "The Return of Great Power Rivalry", author: "Matthew Kroenig", url: "https://books.google.com/books?q=Return+Great+Power+Rivalry+Kroenig" }, { title: "The Age of Unpeace", author: "Mark Leonard", url: "https://books.google.com/books?q=Age+of+Unpeace+Mark+Leonard" }] },
  // EXPANDED
  { start: 1687, end: 1905, label: "Paradigm Shift: Newtonian → Relativistic Physics", sub: "Newton → Einstein (~220 yrs)", color: "#4ADE80", expanded: true, synopsis: "From Newton's mechanical universe of absolute space and time to Einstein's relativistic universe where space-time is dynamic and relative to the observer. Demonstrated that even apparently eternal scientific truths could be overturned by new evidence and mathematical frameworks." },
  { start: 2010, end: 2026, label: "Paradigm Shift: Information → Algorithmic Age", sub: "Deep learning → AGI pursuit", color: "#22D3EE", expanded: true, synopsis: "Transition from the Information Age (Internet-based communication) to the Algorithmic Age where AI systems make decisions, generate content, and predict human behavior. This shift represents the displacement of human cognition from central economic and strategic importance." },
]);

// ── DATA: HISTORICAL PERIODS ──────────────────────────────────
const PERIODS = addIds([
  { start: 1815, end: 1914, label: "Relative Peace (~100 yrs)", type: "peace", expanded: false, synopsis: "Century-long period of great power peace between Congress of Vienna and World War I, despite numerous regional conflicts. Great power concert diplomacy maintained stability despite rising nationalism and industrial competition." },
  { start: 1760, end: 1830, label: "Diplomatic/Economic Era (~70 yrs)", type: "era", expanded: false, synopsis: "Period dominated by diplomatic maneuvering and economic competition rather than total war. European powers competed through colonial expansion and trade while navigating the ideological challenges of democratic revolution." },
  { start: 1830, end: 1900, label: "Industrial Era (~65 yrs)", type: "era", expanded: false, synopsis: "Period of rapid industrialization, mass literacy, and nationalist movements across Europe. Industrial military technology (railroads, telegrams, mass production of weapons) enabled unprecedented military mobilization." },
  { start: 1900, end: 1918, label: "Tech, Geopol, Social Uncertainty", type: "uncertainty", expanded: false, synopsis: "Period of radical uncertainty as new technologies (aircraft, tanks, chemical weapons), great power competition, and social upheaval created unpredictable cascades of consequences. World War I represented the catastrophic failure to manage these uncertainties." },
  { start: 1945, end: 1990, label: "Relative Peace (~40 yrs)", type: "peace", expanded: false, synopsis: "Cold War absence of direct great power conflict despite numerous proxy wars. Nuclear deterrence maintained stability through the logic of mutual assured destruction." },
  { start: 1945, end: 1990, label: "Nuclear Era (~40 yrs)", type: "era", expanded: false, synopsis: "Period where nuclear weapons fundamentally shaped strategic calculations, alliances, and crisis management. Nuclear deterrence became the foundation of international stability." },
  { start: 1990, end: 2007, label: "Digital Era (~17 yrs)", type: "era", expanded: false, synopsis: "Period of Internet-driven globalization, rapid economic growth in developed world, and American unipolarity. Information technology enabled unprecedented economic integration and communication." },
  { start: 2007, end: 2026, label: "Algorithmic Era", type: "era", expanded: false, synopsis: "AI systems began making strategic decisions, generating content, and predicting behavior. Period of competition for AI dominance and uncertainty about AI's impact on geopolitics." },
  { start: 2007, end: 2026, label: "Tech, Geopol, Social Uncertainty", type: "uncertainty", expanded: false, synopsis: "Similar to 1900-1918: radical technological change (AI, biotechnology, climate change), great power competition (US-China), and social upheaval. Uncertainty about outcomes is very high." },
  // EXPANDED
  { start: 1918, end: 1939, label: "Interwar Instability (~20 yrs)", type: "uncertainty", expanded: true, synopsis: "Period between world wars characterized by economic crisis, ideological extremism, and geopolitical revisionism. Failed to develop stable international order despite League of Nations attempt." },
  { start: 1947, end: 1991, label: "Superpower Competition (~44 yrs)", type: "era", expanded: true, synopsis: "Cold War period of bipolar competition between US and USSR across all domains: military, ideological, economic, technological. Defined geopolitics for nearly half a century." },
]);

// ── DATA: INTELLECTUAL MOVEMENTS ──────────────────────────────
const MOVEMENTS = [
  { start: 1450, end: 1650, name: "REALISM", color: "#94A3B8", expanded: false },
  { start: 1689, end: 1900, name: "LIBERALISM", color: "#FBBF24", expanded: false },
  { start: 1960, end: 2000, name: "CONSTRUCTIVISM", color: "#A78BFA", expanded: false },
  { start: 2000, end: 2026, name: "UNREALISM?", color: "#F87171", expanded: false },
];

// ── PURE COLLISION AVOIDANCE (no mutation) ─────────────────────
function assignLanes(items, pxPerYear, minSpacing = 80) {
  const sorted = [...items].sort((a, b) => a.year - b.year);
  const laneEnds = [];
  return sorted.map(item => {
    const x = (item.year - YEAR_MIN) * pxPerYear;
    let lane = -1;
    for (let i = 0; i < laneEnds.length; i++) {
      if (x - laneEnds[i] >= minSpacing) {
        laneEnds[i] = x + minSpacing;
        lane = i;
        break;
      }
    }
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(x + minSpacing);
    }
    return { ...item, _lane: lane };
  });
}

// ── DETAIL PANEL COMPONENT ────────────────────────────────────
function DetailPanel({ item, onClose }) {
  if (!item) return null;

  const bgColor = item._type === "tech" ? TECH_COLORS[item.cat] || C.infoTech
    : item._type === "event" ? EVENT_COLORS[item.type] || C.war
    : item._type === "thinker" ? (item.dangerous ? C.dangerous : item.tag === "KNOWLEDGE" ? C.knowledge : C.ideas)
    : item._type === "period" ? (item.type === "uncertainty" ? "#F97316" : item.type === "peace" ? "#34D399" : C.paradigm)
    : C.paradigm;

  const handleKeyDown = (e) => { if (e.key === "Escape") onClose(); };

  return (
    <div role="dialog" aria-label="Item details" onKeyDown={handleKeyDown} style={{
      position: "fixed", top: 0, right: 0, bottom: 0, width: DETAIL_PANEL_W,
      background: C.bgAlt, borderLeft: `2px solid ${bgColor}`,
      zIndex: 1000, padding: "24px 20px", overflowY: "auto",
      boxShadow: "-8px 0 32px rgba(0,0,0,0.5)",
    }}>
      <button onClick={onClose} aria-label="Close detail panel" style={{
        position: "absolute", top: 12, right: 12, background: "none",
        border: "none", color: C.textSecondary, fontSize: 20, cursor: "pointer",
      }}>&times;</button>

      <div style={{ color: bgColor, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 }}>
        {item._type === "tech" ? `${item.cat} TECH` : item._type === "event" ? item.type?.toUpperCase() : item._type === "period" ? (item.type?.toUpperCase() || "PERIOD") : item.tag || "PARADIGM SHIFT"}
      </div>

      <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 8 }}>
        {item.year || item.start}{item.endYear ? `–${item.endYear}` : item.end ? `–${item.end}` : ""}
      </div>

      <h2 style={{ color: C.textPrimary, fontSize: 20, fontWeight: 700, margin: "0 0 8px 0", lineHeight: 1.2 }}>
        {item.name || item.label}
      </h2>

      {item.work && <div style={{ color: C.textSecondary, fontSize: 14, fontStyle: "italic", marginBottom: 12 }}>{item.work}</div>}
      {item.sub && <div style={{ color: C.textSecondary, fontSize: 13, marginBottom: 12 }}>{item.sub}</div>}

      {item.synopsis && (
        <div style={{ color: C.textSecondary, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
          {item.synopsis}
        </div>
      )}

      {item.ideas && (
        <div style={{ marginTop: 12 }}>
          <div style={{ color: C.textMuted, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>Key Ideas</div>
          {item.ideas.map((idea, i) => (
            <div key={idea} style={{ color: C.textSecondary, fontSize: 13, padding: "3px 0", borderBottom: `1px solid ${C.border}` }}>{idea}</div>
          ))}
        </div>
      )}

      {item.dangerous && item.dangerousLabel && (
        <div style={{
          marginTop: 16, padding: "8px 12px", background: "rgba(239, 68, 68, 0.1)",
          border: `1px solid ${C.dangerous}`, borderRadius: 4, color: C.dangerous,
          fontSize: 12, fontWeight: 700, letterSpacing: 1,
        }}>
          {item.dangerousLabel}
        </div>
      )}

      {item.arrow && (
        <div style={{ marginTop: 12, color: C.ideas, fontSize: 13, fontWeight: 600 }}>{item.arrow}</div>
      )}

      {item.reading && item.reading.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ color: C.textMuted, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>
            Recommended Reading
          </div>
          {item.reading.map((book, idx) => (
            <div key={book.title} style={{ marginBottom: 14, padding: "8px 10px", background: C.surface, borderRadius: 4, borderLeft: `3px solid ${bgColor}` }}>
              <button
                onClick={() => { try { window.open(book.url, "_blank", "noopener,noreferrer"); } catch(e) {} }}
                style={{
                  background: "none", border: "none", color: bgColor, fontSize: 13, fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6, padding: 0, textAlign: "left",
                }}
                aria-label={`Open ${book.title} on Google Books`}
              >
                <span style={{ flexShrink: 0 }}>{"📖"}</span>
                <span style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>{book.title}</span>
              </button>
              <div style={{ color: C.textMuted, fontSize: 12, marginLeft: 24, marginTop: 3 }}>
                {book.author}
              </div>
              <div
                onClick={(e) => { navigator.clipboard?.writeText(book.url); e.target.textContent = "Copied!"; setTimeout(() => { e.target.textContent = book.url; }, 1500); }}
                style={{
                  color: C.textMuted, fontSize: 10, marginLeft: 24, marginTop: 4,
                  cursor: "pointer", opacity: 0.6, wordBreak: "break-all",
                }}
                title="Click to copy link"
              >
                {book.url}
              </div>
            </div>
          ))}
        </div>
      )}

      {item.expanded && (
        <div style={{
          marginTop: 16, padding: "6px 10px", background: "rgba(56, 189, 248, 0.08)",
          border: `1px solid rgba(56, 189, 248, 0.3)`, borderRadius: 4,
          color: C.infoTech, fontSize: 11, fontWeight: 600,
        }}>EXPANDED CONTENT (not on original whiteboard)</div>
      )}
    </div>
  );
}

// ── LEGEND COMPONENT ──────────────────────────────────────────
function Legend({ showNote, onToggleNote }) {
  const items = [
    { color: C.infoTech, label: "Info Tech" },
    { color: C.econTech, label: "Econ Tech" },
    { color: C.mfgTech, label: "Mfg Tech" },
    { color: C.war, label: "War" },
    { color: C.revolution, label: "Revolution" },
    { color: C.treaty, label: "Treaty/Accord" },
    { color: C.ideas, label: "Ideas" },
    { color: C.knowledge, label: "Knowledge" },
    { color: C.dangerous, label: "Dangerous Idea" },
    { color: C.paradigm, label: "Paradigm Shift" },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", padding: "0 8px", alignItems: "center" }}>
      {items.map(it => (
        <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: it.color, flexShrink: 0 }} />
          <span style={{ fontSize: 10, color: C.textMuted, whiteSpace: "nowrap" }}>{it.label}</span>
        </div>
      ))}
      <button onClick={onToggleNote} aria-label="Toggle methodology note" style={{
        marginLeft: 8, background: "none", border: `1px solid ${C.border}`, borderRadius: 3,
        color: C.textMuted, fontSize: 9, padding: "1px 6px", cursor: "pointer",
      }}>
        {showNote ? "Hide" : "About"} methodology
      </button>
    </div>
  );
}

// ── INTERACTIVE PILL (accessible) ─────────────────────────────
function Pill({ item, color, isSelected, onClick, children, extraStyle }) {
  return (
    <button
      onClick={onClick}
      aria-label={`${item.name || item.label}, ${item.year || item.start}`}
      style={{
        position: "absolute",
        padding: "2px 8px",
        borderRadius: 3,
        fontSize: 10,
        fontWeight: 600,
        color: "#fff",
        background: color,
        cursor: "pointer",
        whiteSpace: "nowrap",
        opacity: 0.9,
        transition: "transform 0.1s, opacity 0.1s",
        transform: isSelected ? "scale(1.08)" : "scale(1)",
        boxShadow: isSelected ? `0 0 12px ${color}` : "none",
        zIndex: isSelected ? 10 : 1,
        maxWidth: PILL_MAX_W,
        overflow: "hidden",
        textOverflow: "ellipsis",
        border: "none",
        lineHeight: 1.4,
        ...extraStyle,
      }}
    >
      {children}
    </button>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────
export default function StrategicTimeline() {
  const [zoom, setZoom] = useState(1.2);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showExpanded, setShowExpanded] = useState(false);
  const [showMethodNote, setShowMethodNote] = useState(false);
  const [filters, setFilters] = useState({
    tech: true, events: true, thinkers: true, paradigms: true, periods: true, movements: true,
  });
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ x: 0, scrollLeft: 0 });

  const pxPerYear = BASE_PX_PER_YEAR * zoom;
  const totalWidth = (YEAR_MAX - YEAR_MIN) * pxPerYear;
  const yearToX = useCallback((y) => (y - YEAR_MIN) * pxPerYear, [pxPerYear]);

  // Selection by stable ID
  const handleSelect = useCallback((item, type) => {
    setSelectedId(item._id);
    setSelectedType(type);
    setSelectedItem({ ...item, _type: type });
  }, []);
  const isSelected = useCallback((item) => item._id === selectedId, [selectedId]);

  // Filter data
  const filteredTech = useMemo(() => TECHNOLOGIES.filter(t => showExpanded || !t.expanded), [showExpanded]);
  const filteredEvents = useMemo(() => EVENTS.filter(e => showExpanded || !e.expanded), [showExpanded]);
  const filteredThinkers = useMemo(() => THINKERS.filter(t => showExpanded || !t.expanded), [showExpanded]);
  const filteredParadigms = useMemo(() => PARADIGM_SHIFTS.filter(p => showExpanded || !p.expanded), [showExpanded]);
  const filteredPeriods = useMemo(() => PERIODS.filter(p => showExpanded || !p.expanded), [showExpanded]);
  const filteredMovements = useMemo(() => MOVEMENTS.filter(m => showExpanded || !m.expanded), [showExpanded]);

  // Pure lane assignment
  const techWithLanes = useMemo(() => assignLanes(filteredTech, pxPerYear, LANE_SPACING.tech), [filteredTech, pxPerYear]);
  const eventsWithLanes = useMemo(() => assignLanes(filteredEvents, pxPerYear, LANE_SPACING.events), [filteredEvents, pxPerYear]);
  const thinkersWithLanes = useMemo(() => assignLanes(filteredThinkers, pxPerYear, LANE_SPACING.thinkers), [filteredThinkers, pxPerYear]);

  // Mouse-based drag to scroll (doesn't interfere with button clicks)
  const onMouseDown = useCallback((e) => {
    // Only drag on direct background clicks, not on any interactive element
    if (e.target.closest("button") || e.target.closest("[role='dialog']")) return;
    if (e.button !== 0) return; // left click only
    dragRef.current = { x: e.clientX, scrollLeft: scrollRef.current?.scrollLeft || 0, moved: false };
    setIsDragging(true);
  }, []);
  const onMouseMove = useCallback((e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.x;
    if (Math.abs(dx) > 3) dragRef.current.moved = true;
    if (scrollRef.current) scrollRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
  }, [isDragging]);
  const onMouseUp = useCallback(() => setIsDragging(false), []);

  // Scroll to starting point
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = yearToX(INITIAL_SCROLL_YEAR) - INITIAL_SCROLL_OFFSET;
    }
  }, []);

  const yearMarkers = useMemo(() => {
    const m = [];
    for (let y = Math.ceil(YEAR_MIN / 10) * 10; y <= YEAR_MAX; y += 10) m.push(y);
    return m;
  }, []);

  const totalTrackH = Object.values(TRACK_H).reduce((s, v) => s + v, 0) + Object.keys(TRACK_H).length * TRACK_GAP;

  return (
    <div style={{
      width: "100%", height: "100vh", display: "flex", flexDirection: "column",
      background: C.bg, color: C.textPrimary, fontFamily: "'Inter', 'SF Pro Display', -apple-system, sans-serif",
      overflow: "hidden", borderRadius: 8, border: `1px solid ${C.border}`,
    }}>
      {/* ── HEADER ─────────────────────────────────────── */}
      <div style={{
        padding: "12px 16px", borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0, flexWrap: "wrap", gap: 8,
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 800, letterSpacing: -0.3 }}>
            Strategic Intellectual History
          </h1>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
            Technology, Ideas, Events & Paradigm Shifts: 1450–Present
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 11, color: C.textSecondary }}>
            <input type="checkbox" checked={showExpanded} onChange={e => setShowExpanded(e.target.checked)}
              style={{ accentColor: C.infoTech }} />
            Show expanded content
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }} role="group" aria-label="Zoom controls">
            <button onClick={() => setZoom(z => Math.max(0.4, z - 0.2))} aria-label="Zoom out"
              style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.textSecondary, borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 14 }}>−</button>
            <span style={{ fontSize: 10, color: C.textMuted, minWidth: 36, textAlign: "center" }}>{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(4, z + 0.2))} aria-label="Zoom in"
              style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.textSecondary, borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 14 }}>+</button>
          </div>
        </div>
      </div>

      {/* ── METHODOLOGY NOTE (toggleable) ──────────────── */}
      {showMethodNote && (
        <div style={{
          padding: "12px 16px", borderBottom: `1px solid ${C.border}`,
          background: C.surface, fontSize: 12, color: C.textSecondary, lineHeight: 1.6,
        }}>
          <strong>Methodology:</strong> This timeline combines factual chronology with interpretive framing adapted from a senior service school whiteboard (SAASS, ~2018). Labels such as "Dangerous Idea" denote concepts that attacked the foundational legitimacy of the prevailing order -- not a moral judgment but an assessment of disruptive potential. Liberalism appears on this list alongside Marxism because both challenged the legitimacy of existing orders: liberalism challenged absolute monarchy, Marxism challenged capitalism. Category assignments (IDEAS vs. KNOWLEDGE) represent an analytical lens, not consensus historical taxonomy. The timeline centers Western intellectual history by design of the source material.
        </div>
      )}

      {/* ── LEGEND ─────────────────────────────────────── */}
      <div style={{
        padding: "8px 16px", borderBottom: `1px solid ${C.border}`,
        background: C.bgAlt, overflowX: "auto",
      }}>
        <Legend showNote={showMethodNote} onToggleNote={() => setShowMethodNote(!showMethodNote)} />
      </div>

      {/* ── MAIN TIMELINE CONTAINER (SINGLE SCROLL) ───── */}
      <div
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        style={{
          flex: 1, overflow: "auto",
          background: C.bg, position: "relative", cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        {/* Inner container with full width + label column, min height = total track height */}
        <div style={{
          position: "relative",
          width: LABEL_COLUMN_W + totalWidth,
          minHeight: totalTrackH,
        }}>
          {/* Background era shading - subtle, behind everything */}
          {ERAS.map(era => (
            <div key={era.id} style={{
              position: "absolute", top: TRACK_H.eras + TRACK_GAP + TRACK_H.axis + TRACK_GAP, bottom: 0,
              left: LABEL_COLUMN_W + yearToX(era.start),
              width: Math.max(0, yearToX(era.end) - yearToX(era.start)),
              background: era.color,
              pointerEvents: "none", zIndex: 0,
            }} />
          ))}

          {/* Grid lines only - year labels moved to AXIS track */}
          {yearMarkers.map(year => (
            <div key={`grid-${year}`} style={{
              position: "absolute", top: 0, height: "100%", width: 1,
              left: LABEL_COLUMN_W + yearToX(year), background: C.borderLight, opacity: 0.2,
              pointerEvents: "none",
            }} />
          ))}

          {/* Track rows as flex column */}
          <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
            {/* ERAS track */}
            <div style={{ display: "flex", height: TRACK_H.eras, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
              <div style={{
                position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
              }}>Eras</div>
              <div style={{ position: "relative", width: totalWidth, height: TRACK_H.eras }}>
                {ERAS.map(era => (
                  <div key={era.id} style={{
                    position: "absolute", top: 4, height: 20, left: yearToX(era.start),
                    right: totalWidth - yearToX(era.end), background: era.labelColor,
                    color: "#000", fontSize: 10, fontWeight: 700, padding: "2px 6px",
                    borderRadius: 2, display: "flex", alignItems: "center", whiteSpace: "nowrap",
                    opacity: 0.85,
                  }}>
                    {era.name}
                  </div>
                ))}
              </div>
            </div>

            {/* AXIS track - year labels rendered here so they're always visible */}
            <div style={{ display: "flex", height: TRACK_H.axis, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
              <div style={{
                position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
              }}>Years</div>
              <div style={{
                position: "relative", width: totalWidth, height: TRACK_H.axis,
                background: `linear-gradient(90deg, ${C.border} 1px, transparent 1px)`,
                backgroundSize: `${10 * pxPerYear}px 100%`,
              }}>
                {yearMarkers.map(year => (
                  <div key={`label-${year}`} style={{
                    position: "absolute", top: "50%", left: yearToX(year), fontSize: 10,
                    color: year % 50 === 0 ? C.textSecondary : C.textMuted,
                    fontWeight: year % 100 === 0 ? 700 : 400,
                    transform: "translate(-50%, -50%)", pointerEvents: "none",
                    whiteSpace: "nowrap",
                  }}>
                    {year}
                  </div>
                ))}
              </div>
            </div>

            {/* TECHNOLOGIES track */}
            {filters.tech && (
              <div style={{ display: "flex", height: TRACK_H.tech, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Tech</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.tech }}>
                  {techWithLanes.map(tech => {
                    const x = yearToX(tech.year);
                    const lane = tech._lane;
                    return (
                      <Pill
                        key={tech._id}
                        item={tech}
                        color={TECH_COLORS[tech.cat]}
                        isSelected={isSelected(tech)}
                        onClick={() => handleSelect(tech, "tech")}
                        extraStyle={{
                          top: LANE_TOP_PAD + lane * LANE_HEIGHT,
                          left: x,
                        }}
                      >
                        {tech.name}
                      </Pill>
                    );
                  })}
                </div>
              </div>
            )}

            {/* EVENTS track */}
            {filters.events && (
              <div style={{ display: "flex", height: TRACK_H.events, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Events</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.events }}>
                  {eventsWithLanes.map(event => {
                    const x = yearToX(event.year);
                    const lane = event._lane;
                    return (
                      <Pill
                        key={event._id}
                        item={event}
                        color={EVENT_COLORS[event.type] || C.war}
                        isSelected={isSelected(event)}
                        onClick={() => handleSelect(event, "event")}
                        extraStyle={{
                          top: LANE_TOP_PAD + lane * LANE_HEIGHT,
                          left: x,
                        }}
                      >
                        {event.name}
                      </Pill>
                    );
                  })}
                </div>
              </div>
            )}

            {/* THINKERS track */}
            {filters.thinkers && (
              <div style={{ display: "flex", height: TRACK_H.thinkers, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Thinkers</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.thinkers }}>
                  {thinkersWithLanes.map(thinker => {
                    const x = yearToX(thinker.year);
                    const lane = thinker._lane;
                    const tColor = thinker.dangerous ? C.dangerous : thinker.tag === "KNOWLEDGE" ? C.knowledge : C.ideas;
                    return (
                      <Pill
                        key={thinker._id}
                        item={thinker}
                        color={tColor}
                        isSelected={isSelected(thinker)}
                        onClick={() => handleSelect(thinker, "thinker")}
                        extraStyle={{
                          top: LANE_TOP_PAD + lane * LANE_HEIGHT,
                          left: x,
                        }}
                      >
                        {thinker.name}
                      </Pill>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MOVEMENTS track */}
            {filters.movements && (
              <div style={{ display: "flex", height: TRACK_H.movements, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Movements</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.movements }}>
                  {filteredMovements.map(mov => (
                    <div key={mov.name} style={{
                      position: "absolute",
                      left: yearToX(mov.start),
                      right: totalWidth - yearToX(mov.end),
                      top: 4,
                      height: 20,
                      background: mov.color,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 6,
                      fontSize: 10,
                      fontWeight: 700,
                      color: C.textPrimary,
                      opacity: 0.7,
                    }}>
                      {mov.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PARADIGM SHIFTS track */}
            {filters.paradigms && (
              <div style={{ display: "flex", height: TRACK_H.paradigms, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Paradigms</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.paradigms }}>
                  {filteredParadigms.map((para, idx) => {
                    const laneIdx = idx % 4;
                    const barH = 24;
                    const barGap = 4;
                    return (
                      <button
                        key={para._id}
                        onClick={() => handleSelect(para, "paradigm")}
                        aria-label={`${para.label}, ${para.start} to ${para.end}`}
                        style={{
                          position: "absolute",
                          left: yearToX(para.start),
                          width: Math.max(20, (para.end - para.start) * pxPerYear),
                          top: LANE_TOP_PAD + laneIdx * (barH + barGap),
                          height: barH,
                          background: `${para.color}30`,
                          border: isSelected(para) ? `2px solid ${para.color}` : `1px solid ${para.color}60`,
                          borderRadius: 3,
                          color: para.color,
                          fontSize: 9,
                          fontWeight: 600,
                          padding: "0 6px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          overflow: "hidden",
                          textAlign: "left",
                          whiteSpace: "nowrap",
                          textOverflow: "ellipsis",
                          boxShadow: isSelected(para) ? `0 0 8px ${para.color}` : "none",
                        }}
                      >
                        {para.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PERIODS track */}
            {filters.periods && (
              <div style={{ display: "flex", height: TRACK_H.periods, borderBottom: `1px solid ${C.border}`, position: "relative" }}>
                <div style={{
                  position: "sticky", left: 0, zIndex: 5, width: LABEL_COLUMN_W, minWidth: LABEL_COLUMN_W,
                  background: C.bg, borderRight: `1px solid ${C.border}`, display: "flex", alignItems: "center",
                  justifyContent: "flex-end", paddingRight: 10, fontSize: 10, fontWeight: 700,
                  color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5,
                }}>Periods</div>
                <div style={{ position: "relative", width: totalWidth, height: TRACK_H.periods }}>
                  {(() => {
                    // Proper lane assignment to avoid overlaps
                    const sorted = [...filteredPeriods].sort((a, b) => a.start - b.start);
                    const laneEnds = [];
                    const withLanes = sorted.map(period => {
                      const startX = yearToX(period.start);
                      const endX = yearToX(period.end);
                      let lane = -1;
                      for (let i = 0; i < laneEnds.length; i++) {
                        if (startX >= laneEnds[i] + 4) { lane = i; laneEnds[i] = endX; break; }
                      }
                      if (lane === -1) { lane = laneEnds.length; laneEnds.push(endX); }
                      return { ...period, _lane: lane };
                    });
                    return withLanes.map(period => {
                      const isUncertainty = period.type === "uncertainty";
                      const color = isUncertainty ? "#F97316" : period.type === "peace" ? "#34D399" : C.paradigm;
                      return (
                        <button
                          key={period._id}
                          onClick={() => handleSelect(period, "period")}
                          aria-label={`${period.label}, ${period.start} to ${period.end}`}
                          style={{
                            position: "absolute",
                            left: yearToX(period.start),
                            width: Math.max(20, (period.end - period.start) * pxPerYear),
                            top: LANE_TOP_PAD + period._lane * 22,
                            height: 18,
                            background: `${color}25`,
                            borderLeft: `3px solid ${color}`,
                            border: isSelected(period) ? `2px solid ${color}` : "none",
                            borderLeftWidth: 3,
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            paddingLeft: 6,
                            fontSize: 9,
                            fontWeight: 600,
                            color: color,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            boxShadow: isSelected(period) ? `0 0 8px ${color}` : "none",
                          }}
                        >
                          {period.label}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail panel overlay (fixed, outside scroll container) */}
      {selectedItem && <DetailPanel item={selectedItem} onClose={() => { setSelectedId(null); setSelectedItem(null); }} />}
    </div>
  );
}
