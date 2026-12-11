"""Complete CISCE (ICSE) Class 8, 9, and 10 Biology sections (separate subject), deep notes & 5 questions/chapter."""

from . import make_chapter


def get_icse_biology_sections() -> list[dict]:
    b8 = [
        make_chapter(
            "icse-8-b-01", 1, "Biology", "Transport in Plants & Reproduction in Plants and Animals", "पादप परिवहन व जीवों में जनन",
            ["Xylem (water/minerals unidirectional) & Phloem (sucrose bidirectional)", "Root pressure, transpiration pull & active mineral uptake", "Asexual (fission, budding, spore, vegetative) vs sexual flower pollination", "Male & female reproductive systems, fertilisation & gestation"],
            "Plants lift water and minerals upward through dead hollow Xylem vessels driven by root hair osmosis and leaf Transpiration Pull, while living Phloem sieve tubes translocate food up and down. Reproduction preserves species via asexual clones or genetically diverse gametes uniting during fertilisation.",
            ["Water pathway: Soil -> Root hair (osmosis) -> Cortex -> Endodermis -> Root Xylem -> Stem/Leaf Xylem", "Self vs Cross pollination; Double fertilisation produces diploid zygote + endosperm", "Active transport moves ions against concentration gradient using ATP"],
            "Example: Why do wilted plants revive quickly after watering? Water enters root hair cells by endosmosis, restoring cell turgidity up through xylem to stiffen drooping leaves.",
            ["Confusing Xylem (upward water/minerals only) with Phloem (bidirectional sugars).", "Thinking transpiration only wastes water (actually cools leaves & drives upward suction!)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+8+Biology+Transport+in+Plants+Reproduction",
            [
                ("2M", "Compare Xylem and Phloem under direction of flow and tissue nature.", "Dead unidirectional vs living bidirectional.", "Xylem consists mainly of dead tracheids/vessels carrying water & minerals strictly upward; Phloem has living sieve tubes carrying sucrose both ways."),
                ("3M", "List three environmental factors increasing transpiration rate in leaves.", "Wind, sunlight/T, low humidity.", "Higher temperature, lower atmospheric humidity, and faster wind speed accelerate stomatal water vapour diffusion."),
                ("3M", "Compare self-pollination and cross-pollination (one advantage & disadvantage each).", "Genetic variation vs certainty.", "Self ensures pollination without pollinators but lacks genetic variation; Cross brings stronger varied offspring but wastes pollen grains."),
                ("2M", "Name the male and female gametes in flowering plants and humans and state site of fertilisation.", "Pollen/ovum vs sperm/ovum (oviduct).", "Plants: male nuclei in pollen tube + egg in embryo sac; Humans: sperm + ovum unite inside the Fallopian tube (oviduct)."),
                ("3M", "Describe budding in Yeast and binary fission in Amoeba.", "Unequal outgrowth vs equal division.", "Amoeba splits nucleus then cytoplasm equally into two identical daughters; Yeast forms a small outgrowth bud taking a mitotic nucleus before detaching."),
            ],
        ),
        make_chapter(
            "icse-8-b-02", 2, "Biology", "Ecosystems, Control/Coordination & Endocrine System", "पारितंत्र, तंत्रिका तंत्र व अंतःस्रावी ग्रंथियाँ",
            ["Biotic (producers, consumers, decomposers) & abiotic ecosystem components", "Food chains, food webs, ecological pyramids & 10% energy rule", "Neurons, Brain (cerebrum, cerebellum, medulla), Reflex arc", "Endocrine glands (Pituitary, Thyroid, Pancreas, Adrenal) & adolescence"],
            "Energy enters ecosystems through chlorophyll producers and flows unidirectionally, losing ~90% as heat at each trophic step. Fast body responses run along electrical neurons and spinal reflex arcs, while slower growth, metabolism, and blood sugar are regulated chemically by ductless endocrine hormones.",
            ["10% Law: Only 10% of energy passes to the next trophic level", "Reflex Arc: Receptor -> Sensory Neuron -> Spinal Cord -> Motor Neuron -> Effector", "Insulin (Pancreas) lowers blood glucose; Thyroxine (Thyroid, needs Iodine) controls BMR; Adrenaline triggers fight-or-flight"],
            "Example: Why are food chains rarely longer than 4-5 steps? With 90% energy lost at each transfer, almost no usable energy remains beyond quaternary consumers.",
            ["Confusing Cerebrum (memory, thinking) with Cerebellum (posture, balance) and Medulla (involuntary breathing/heartbeat).", "Calling endocrine glands ducted (they secrete hormones directly into BLOOD; exocrine glands have ducts!)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+8+Biology+Ecosystems+Nervous+Endocrine",
            [
                ("2M", "Write a 4-step pond/forest food chain and state energy at top hawk if plants capture 20,000 J.", "Apply 10% three times.", "Grass(20,000 J) -> Grasshopper(2,000 J) -> Frog(200 J) -> Snake(20 J) -> Hawk(2 J)."),
                ("3M", "Differentiate between Cerebrum, Cerebellum, and Medulla Oblongata by location and function.", "Forebrain, hindbrain balance, brainstem vitals.", "Cerebrum controls intelligence/voluntary senses; Cerebellum coordinates posture & muscle balance; Medulla regulates heartbeat & breathing."),
                ("3M", "Name the hormone and deficiency disease linked to (a) Pancreas, (b) Thyroid, (c) Pituitary.", "Insulin, Thyroxine, Growth Hormone.", "(a) Insulin -> Diabetes mellitus; (b) Thyroxine -> Simple goitre; (c) Growth hormone -> Dwarfism (deficiency) / Gigantism (excess)."),
                ("2M", "Why is Adrenaline called the emergency hormone?", "Fight-or-flight prep.", "It increases heart rate, breathing, blood flow to muscles, and glucose release during stress or danger."),
                ("3M", "Distinguish between a Food Chain and a Food Web and state role of decomposers.", "Linear path vs interconnected stability; recycling.", "Food chain is one linear path; Food web interconnects multiple chains giving stability. Decomposers recycle dead matter back into soil minerals."),
            ],
        ),
        make_chapter(
            "icse-8-b-03", 3, "Biology", "Circulatory System, Health, Diseases & Food Production", "परिसंचरण तंत्र, स्वास्थ्य व कृषि",
            ["Heart (4 chambers, valves, double circulation), arteries vs veins", "Blood components (RBC, WBC, platelets, plasma) & ABO compatibility", "Communicable vs non-communicable diseases, vaccines & first aid", "Crop seasons (Kharif/Rabi), Green/White Revolution & animal husbandry"],
            "Human blood flows twice through the four-chambered heart per body circuit (pulmonary oxygenation + systemic delivery) with thick elastic arteries carrying oxygenated blood (except pulmonary artery!) and valved veins returning deoxygenated blood. Vaccines expose weakened antigens so memory WBCs respond rapidly upon real infection.",
            ["Right side pumps deoxygenated blood to lungs; Left side pumps oxygenated blood to body", "Universal Donor: O-; Universal Recipient: AB+", "Rabi (Winter: Wheat, Mustard); Kharif (Monsoon: Rice, Maize)"],
            "Example: Why does the Left Ventricle have a much thicker muscular wall than the Right Ventricle? Right ventricle pumps only short distance to lungs, whereas Left ventricle pumps high-pressure blood throughout the whole body.",
            ["Saying all arteries carry oxygenated blood (Pulmonary Artery carries DEOXYGENATED blood to lungs; Pulmonary Vein carries oxygenated!).", "Mixing up RBCs (O2 transport via haemoglobin, no nucleus) with WBCs (immunity, nucleated)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+8+Biology+Circulatory+System+Health+Food+Production",
            [
                ("3M", "Give three structural differences between arteries and veins.", "Wall thickness, lumen, valves.", "Arteries have thick elastic walls, narrow lumen, no valves (high pressure); Veins have thinner walls, wider lumen, and pocket valves preventing backflow."),
                ("2M", "State function of RBC, WBC, and Platelets.", "Haemoglobin O2, phagocytosis/antibodies, clotting.", "RBC: carry O2; WBC: fight infection; Platelets: release thromboplastin to clot blood."),
                ("3M", "Explain why blood group O can donate to all groups and AB can receive from all.", "Antigen-antibody check.", "O RBCs lack A and B antigens so recipient antibodies don't clump them; AB plasma lacks anti-A and anti-B antibodies so donor RBCs aren't clumped."),
                ("3M", "Define vaccination and compare active vs passive immunity.", "Weakened pathogen memory vs ready antibodies.", "Vaccination injects dead/attenuated pathogens to stimulate memory B-cells (active long-term); passive injects ready-made serum antibodies for quick short protection."),
                ("2M", "Differentiate Kharif and Rabi crops with two examples each.", "Monsoon June-Oct vs Winter Nov-April.", "Kharif (monsoon): Paddy, Maize; Rabi (winter): Wheat, Gram."),
            ],
        ),
    ]

    b9 = [
        make_chapter(
            "icse-9-b-01", 1, "Biology", "The Cell, Plant/Animal Tissues & Flowering Plants", "कोशिका, ऊतक व पुष्प",
            ["Prokaryotic vs Eukaryotic; Plant vs Animal cell organelles (Mitochondria, Plastids, ER, Golgi)", "Plant tissues: Meristematic & Permanent (Parenchyma, Collenchyma, Sclerenchyma, Xylem, Phloem)", "Animal tissues: Epithelial, Connective, Muscular & Nervous", "Complete vs incomplete flower parts, placentation & pollination agents"],
            "Every organism builds from cells specialized into coordinated tissues. Plants grow strictly at meristems and rely on cellulose walls plus central vacuoles for rigidity, while flower whorls (Calyx, Corolla, Androecium, Gynoecium) specialise for insect, wind, or water cross-pollination.",
            ["Mitochondria: ATP powerhouse (cristae); Chloroplast: photosynthesis; Ribosomes: protein synthesis", "Meristematic (dividing, thin wall, no vacuole) vs Permanent (differentiated)", "Androecium (Stamens -> pollen); Gynoecium (Carpel -> stigma, style, ovary with ovules)"],
            "Example: Why are wind-pollinated flowers (maize/grass) small and dull with feathery stigmas, unlike bright scented rose flowers? Wind wastes pollen, so flowers skip nectar/petals and maximize powdery light pollen + feathery catching stigmas.",
            ["Confusing Collenchyma (living flexible corner-thickened support) with Sclerenchyma (dead uniformly lignified stony support).", "Calling fruit ovary wall wrong (ovary -> fruit; ovule -> seed!)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+9+Biology+Cell+Tissues+Flower+Pollination",
            [
                ("3M", "State three differences between a Plant Cell and an Animal Cell.", "Cell wall, plastids, centrosome/vacuole.", "Plant cell has cellulose cell wall, plastids/chloroplasts, large central vacuole, lacks centrosome; Animal cell lacks wall/plastids, has centrosome with centrioles."),
                ("3M", "Distinguish between Parenchyma, Collenchyma, and Sclerenchyma tissues.", "Thin living, corner living, dead lignified.", "Parenchyma stores food/photosynthesizes; Collenchyma gives flexible tensile support in stems; Sclerenchyma forms dead rigid husk/grit fibres."),
                ("3M", "Compare Striated, Unstriated (Smooth), and Cardiac muscles by structure and control.", "Voluntary vs involuntary + intercalated discs.", "Striated: cylindrical, multinucleated, voluntary; Smooth: spindle, uninucleated, involuntary; Cardiac: branched, uninucleated with intercalated discs, involuntary rhythmic."),
                ("3M", "List adaptations of insect-pollinated (entomophilous) vs wind-pollinated (anemophilous) flowers.", "Petals/nectar/sticky pollen vs light/feathery.", "Insect: bright large petals, scent, nectar, sticky pollen; Wind: dull small perianth, versatile anthers, huge dry pollen, feathery protruding stigma."),
                ("2M", "What happens to calyx, corolla, ovary, and ovules after fertilisation in a flower?", "Post-fertilisation fate.", "Calyx/corolla usually wither and drop; Ovary swells into Fruit; Ovules mature into Seeds."),
            ],
        ),
        make_chapter(
            "icse-9-b-02", 2, "Biology", "Seeds, Respiration in Plants, Five Kingdoms & Nutrition", "बीज अंकुरण, पादप श्वसन, वर्गीकरण व पोषण",
            ["Monocot (maize grain) vs Dicot (bean seed); Epigeal vs Hypogeal germination", "Aerobic vs Anaerobic plant respiration & ATP energy", "Five Kingdom classification (Whittaker) & Economic importance of Bacteria/Fungi", "Digestive system (enzymes: amylase, pepsin, trypsin, lipase) & Vitamins/Minerals"],
            "Seed germination awakens dormant embryos using water imbibition, oxygen, and warmth: bean cotyledons lift above soil (epigeal) while maize scutellum stays underground (hypogeal). Inside humans, mechanical churning and specific enzymes hydrolyse starch -> maltose (amylase), proteins -> amino acids (pepsin/trypsin), and emulsified fats -> fatty acids (bile + lipase) for villus absorption.",
            ["Aerobic: C6H12O6 + 6O2 -> 6CO2 + 6H2O + 38 ATP; Anaerobic (yeast): -> 2C2H5OH + 2CO2 + 2 ATP", "Pepsin acts in stomach ACID (HCl pH 1.5-2); Trypsin/Lipase act in small-intestine ALKALINE (bile/HCO3-)!", "Five Kingdoms: Monera, Protista, Fungi, Plantae, Animalia"],
            "Example: How does Bile help fat digestion even though it contains NO enzymes? Bile salts emulsify large fat globules into microscopic droplets, massively multiplying surface area for pancreatic lipase.",
            ["Calling Bile an enzyme (it has ZERO digestive enzymes!).", "Assuming plants respire only at night (plants respire 24x7; photosynthesis happens only in light!)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+9+Biology+Seeds+Respiration+Five+Kingdoms+Nutrition",
            [
                ("3M", "Differentiate Epigeal and Hypogeal germination with one example and two features of maize vs bean.", "Cotyledons lifted vs underground.", "Epigeal (Bean): hypocotyl elongates pushing two cotyledons above soil; Hypogeal (Maize): epicotyl elongates leaving single scutellum underground."),
                ("3M", "Compare Aerobic and Anaerobic respiration and state why pyrogallate/KOH are used in plant respiration experiments.", "38 ATP vs 2 ATP; O2/CO2 absorption.", "Aerobic completely oxidizes glucose using O2 (38 ATP); Anaerobic yields ethanol/lactic acid + 2 ATP. KOH absorbs CO2; alkaline pyrogallol absorbs O2."),
                ("3M", "List distinguishing features of Arthropoda, Mollusca, and Mammalia.", "Jointed legs/chitin, soft mantle/shell, mammary/hair.", "Arthropoda: jointed appendages & chitin exoskeleton; Mollusca: unsegmented soft body + muscular foot/shell; Mammalia: mammary glands, diaphragm, hair, warm-blooded."),
                ("3M", "Give one deficiency disease each for Vitamins A, B1, C, D, K and minerals Iron & Iodine.", "Night blindness, Beriberi, Scurvy, Rickets, Clotting, Anaemia, Goitre.", "A: Night blindness; B1: Beriberi; C: Scurvy; D: Rickets; K: Haemorrhage; Fe: Anaemia; I: Goitre."),
                ("3M", "Describe the structural adaptations of ileum villi for rapid food absorption.", "Surface area, thin epithelium, capillaries & lacteal.", "Millions of finger-like folds with microvilli, single-cell thin wall, rich blood capillary network (sugars/amino acids) & central lymph lacteal (fatty acids)."),
            ],
        ),
        make_chapter(
            "icse-9-b-03", 3, "Biology", "Skeleton/Skin, Respiratory System, Hygiene & Waste", "कंकाल, त्वचा, श्वसन तंत्र व स्वच्छता",
            ["Axial vs Appendicular skeleton, synovial hinge/ball-and-socket joints", "Skin layers (epidermis, dermis), thermoregulation (sweat, vasodilation)", "Human respiratory organs, inhalation/exhalation mechanics & lung volumes", "Vector-borne diseases, community hygiene & biodegradable waste management"],
            "Muscles pull bones across lubricated synovial joints; skin acts as both barrier and thermostat via sweating and blood-vessel dilation/constriction. Breathing operates by negative pressure: diaphragm flattens and external intercostals lift ribs outward, expanding thoracic volume to pull air in.",
            ["Ball & socket: shoulder/hip (all directions); Hinge: elbow/knee (single plane)", "Inspiration: Diaphragm flattens + ribs move UP & OUT -> thoracic volume UP -> P drops -> air rushes IN", "Vasodilation cools skin in summer; Vasoconstriction conserves heat in winter"],
            "Example: Why do people shiver uncontrollably in extreme cold? Involuntary rapid muscle contractions generate internal metabolic heat while cutaneous vasoconstriction minimizes heat radiation.",
            ["Thinking muscles push bones (muscles can ONLY pull by contracting, working in antagonistic pairs like biceps/triceps!).", "Confusing breathing (mechanical ventilation) with cellular respiration (mitochondrial ATP oxidation)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+9+Biology+Skeleton+Skin+Respiratory+System",
            [
                ("3M", "Compare Ball-and-Socket, Hinge, and Pivot joints with one human body location each.", "Shoulder, elbow, atlas-axis neck.", "Ball-and-Socket: multidirectional (hip/shoulder); Hinge: 180 deg single plane (knee/elbow); Pivot: rotation around axis (atlas & axis neck vertebrae)."),
                ("3M", "Explain how skin regulates body temperature during both hot summer and freezing winter.", "Sweat evaporation & vasomotor changes.", "Hot: sweat glands secrete water absorbing latent heat + arterioles vasodilate losing heat; Cold: sweat stops + vasoconstriction & shivering raise core warmth."),
                ("3M", "Trace air path from nostrils to alveoli and explain diaphragm & rib actions during inspiration.", "Nasal cavity -> pharynx -> larynx -> trachea -> bronchi -> alveoli.", "During inspiration, external intercostal muscles lift ribs up/out and diaphragm flattens, lowering thoracic pressure below atmospheric so air flows in."),
                ("2M", "Define Tidal Volume and Vital Capacity with normal adult values.", "Quiet breath vs max inhale-exhale.", "Tidal Volume ~ 500 mL (normal quiet breath); Vital Capacity ~ 4.5 L (maximum air expelled after deepest possible inhalation)."),
                ("3M", "Name causal organism and vector/mode of Malaria, Dengue, Cholera, and Tuberculosis.", "Protozoa/Virus/Bacteria.", "Malaria: Plasmodium (female Anopheles); Dengue: Flavivirus (Aedes mosquito); Cholera: Vibrio cholerae (contaminated water); TB: Mycobacterium tuberculosis (droplets)."),
            ],
        ),
    ]

    b10 = [
        make_chapter(
            "icse-10-b-01", 1, "Biology", "Cell Cycle, Cell Division & Fundamentals of Genetics", "कोशिका विभाजन व आनुवंशिकी",
            ["Chromosome structure, DNA, Mitosis (PMAT) vs Meiosis (reductional)", "Significance of Mitosis (growth/repair) vs Meiosis (gametes & crossing over)", "Mendel's Monohybrid (3:1 / 1:2:1) & Dihybrid (9:3:3:1) crosses", "Sex determination (XX/XY) & X-linked inheritance (Haemophilia, Colour blindness)"],
            "Mitosis duplicates somatic cells identically (2n -> 2n) through Prophase, Metaphase, Anaphase, Telophase; Meiosis halves chromosome count (2n -> n) inside gonads while crossing-over shuffles alleles at Pachytene. Mendel's Laws of Segregation and Independent Assortment govern predictable trait ratios alongside X-linked inheritance.",
            ["Mitosis: 1 division -> 2 diploid clones; Meiosis: 2 divisions -> 4 haploid varied gametes", "Monohybrid F2: Phenotype 3:1, Genotype 1:2:1; Dihybrid F2: 9:3:3:1", "Human sex determined by father's sperm carrying X (girl) or Y (boy)"],
            "Example: Colour-blind carrier mother (X^c X) marries a normal father (XY). Daughters: 50% normal, 50% carrier (none colour-blind); Sons: 50% normal, 50% colour-blind (criss-cross inheritance!).",
            ["Drawing centrioles inside plant cell mitosis diagrams (plant cells are ANASTRAL, lacking centrioles!).", "Saying mother determines child sex (mother gives only X; father contributes X or Y)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Cell+Division+Genetics+One+Shot",
            [
                ("3M", "List four key differences between Mitosis and Meiosis.", "Site, daughter number, ploidy, crossing over.", "Mitosis occurs in somatic cells giving 2 identical 2n cells with no crossing over; Meiosis occurs in germ cells giving 4 varied haploid n gametes with crossing over."),
                ("3M", "Identify mitotic stage where: (a) chromosomes align on equator, (b) sister chromatids pull to poles, (c) nuclear membrane disappears.", "PMAT hallmarks.", "(a) Metaphase, (b) Anaphase, (c) Prophase."),
                ("3M", "Cross a heterozygous tall pea plant (Tt) with a dwarf plant (tt). Find F1 phenotypic and genotypic ratio.", "Test cross.", "50% Tt (Tall) : 50% tt (Dwarf) => 1:1 phenotype and genotype ratio."),
                ("3M", "A normal vision carrier woman marries a normal vision man. Using a Punnett square predict probability of colour-blind son.", "X^c X cross XY -> X^c X, XX, X^c Y, XY.", "25% of all children (50% of sons) are colour-blind."),
                ("2M", "State Mendel's Law of Segregation and explain why Mendel chose garden pea (Pisum sativum).", "7 contrasting pairs, short cycle, self/cross ease.", "Allele pairs segregate independently during gamete formation; Pea had clear 7 contrasting traits, quick lifespan, and easy artificial cross-pollination."),
            ],
        ),
        make_chapter(
            "icse-10-b-02", 2, "Biology", "Plant Physiology: Absorption by Roots, Transpiration & Photosynthesis", "पादप कार्यिकी: अवशोषण, वाष्पोत्सर्जन व प्रकाश संश्लेषण",
            ["Imbibition, Diffusion, Osmosis, Plasmolysis, Turgidity vs Flaccidity, Root Pressure", "Guttation vs Bleeding vs Transpiration (Stomatal/Cuticular/Lenticular)", "Potometer experiment & stomatal opening mechanism (K+ / starch-sugar)", "Photosynthesis Light-dependent (Hill reaction) & Light-independent (Calvin) phases + adaptations"],
            "Water crosses root hair membranes down water potential gradient via osmosis; hypertonic salt solutions pull plasma membranes inward (plasmolysis), reversible by watering (deplasmolysis). Inside chloroplasts, Light Reaction splits water (photolysis) inside grana releasing O2, ATP, and NADPH, powering Dark Reaction glucose fixation inside stroma.",
            ["Hypotonic -> Endosmosis (Turgid); Hypertonic -> Exosmosis (Plasmolysed); Isotonic -> No net flow", "6CO2 + 12H2O --sunlight,chlorophyll--> C6H12O6 + 6O2 + 6H2O", "Cobalt chloride paper turns Blue (dry) -> Pink (moist) testing transpiration", "Soda lime/KOH absorbs CO2; boiling in alcohol removes chlorophyll before iodine starch test!"],
            "Example: Why does adding excess fertiliser without watering dry up garden plants? Concentrated soil salt creates a HYPERTONIC exterior, triggering exosmosis and lethal plasmolysis in root hairs.",
            ["Thinking Ganong's potometer measures true transpiration (it measures rate of WATER UPTAKE!).", "Saying Oxygen released in photosynthesis comes from CO2 (it comes 100% from photolysis of H2O!)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Absorption+Transpiration+Photosynthesis",
            [
                ("3M", "Contrast Transpiration and Guttation (time, state of water, leaf structure involved).", "Vapour stomata vs liquid hydathodes.", "Transpiration releases water vapour through stomata mainly by day (pure H2O); Guttation oozes mineral-rich liquid droplets through leaf-margin hydathodes at humid dawn."),
                ("3M", "Describe step-by-step how a variegated leaf (e.g. Croton) is tested for starch to prove chlorophyll necessity.", "Destarch -> sun -> boil water -> methylated spirit water bath -> iodine.", "Destarch 48 h in dark, expose 5 h sunlight, boil to kill cells, decolorise in hot alcohol water-bath, rinse & add iodine: green regions turn blue-black, white stay brown."),
                ("3M", "What happens to a plant cell placed in (i) distilled water, (ii) 20% sucrose solution? Name processes.", "Endosmosis vs Exosmosis.", "(i) Endosmosis swells vacuole until cell becomes turgid; (ii) Exosmosis shrinks protoplast away from wall (plasmolysis)."),
                ("3M", "Differentiate Light Reaction and Dark Reaction of photosynthesis (location, inputs, products).", "Grana vs Stroma.", "Light (thylakoids/grana): photolysis of H2O -> O2 + ATP + NADPH; Dark/Biosynthetic (stroma): reduces CO2 using ATP/NADPH -> glucose."),
                ("2M", "Give two limitations of Ganong's Potometer and why twigs are cut underwater.", "Avoid air locks; uptake != loss.", "Cut underwater so xylem column stays continuous without air bubbles; potometer measures water uptake, and living twig withers over long trials."),
            ],
        ),
        make_chapter(
            "icse-10-b-03", 3, "Biology", "Chemical Coordination in Plants & Human Circulatory / Excretory Systems", "पादप हार्मोन, परिसंचरण व उत्सर्जन तंत्र",
            ["Auxins, Gibberellins, Cytokinins, Abscisic Acid & Ethylene; Tropisms", "Heart valves (Tricuspid, Bicuspid/Mitral, Semilunar), LUB/DUP sounds, SA node & Double circulation", "Hepatic portal vein & Lymphatic role", "Kidney structure, Nephron (Bowman's capsule, PCT, Loop of Henle, DCT), Ultrafiltration & Reabsorption"],
            "Plant hormones steer directional tropisms (phototropism via auxin shading, ABA drought stomatal closure). Human circulation powers double loops through muscular valves closing sharply ('LUB' = AV valves, 'DUP' = semilunar valves). In Kidneys, over a million Nephrons filter blood under high glomerular pressure (efferent narrower than afferent!), selectively reabsorbing 100% glucose and water into hypertonic filtrate (urine).",
            ["Auxin: cell elongation/apical dominance; ABA: stress hormone closing stomata; Ethylene: fruit ripening", "Blood pressure normal = 120/80 mm Hg; Pacemaker = SA Node; Portal vein enters Liver", "Ultrafiltration: Afferent arteriole (wide) -> Glomerulus -> Efferent arteriole (narrow)"],
            "Example: Why is glucose absent in healthy urine despite passing freely into Bowman's capsule? Proximal Convoluted Tubule (PCT) selectively reabsorbs 100% of filtered glucose back into peritubular capillaries!",
            ["Writing blood entering Bowman's capsule filters into urine directly without mentioning Selective Reabsorption.", "Mixing Tricuspid (Right side) and Bicuspid/Mitral (Left side) valves!"],
            "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Circulatory+Excretory+Plant+Hormones",
            [
                ("3M", "State main functions of Auxins, Cytokinins, Gibberellins, Ethylene, and Abscisic Acid.", "Plant PGR summary.", "Auxins: stem elongation/tropisms; Gibberellins: internode growth/bolting; Cytokinins: cell division/anti-aging; Ethylene: ripening; ABA: dormancy/stomatal closure."),
                ("3M", "Explain why Efferent arteriole is narrower than Afferent arteriole in a glomerulus, and name three urine formation steps.", "Hydrostatic pressure.", "Narrowness builds high glomerular hydrostatic pressure driving Ultrafiltration across thin walls; Steps: Ultrafiltration, Selective Reabsorption, Tubular Secretion."),
                ("3M", "Compare Tricuspid, Bicuspid (Mitral), and Semilunar valves and state origin of LUB & DUP sounds.", "Heart valves.", "LUB: closure of Tricuspid (RA-RV) & Bicuspid (LA-LV) at ventricular systole start; DUP: closure of Pulmonary & Aortic semilunar valves at diastole start."),
                ("2M", "How does Hepatic Portal Vein differ from ordinary veins?", "Capillaries at BOTH ends (intestine -> liver).", "It drains nutrient-rich blood from digestive tract directly to the liver for detoxification/glycogen storage before reaching the heart."),
                ("3M", "Differentiate Cortex and Medulla of kidney in appearance and nephron parts contained.", "Dotted vs striped renal zones.", "Outer Cortex looks dotted due to Bowman's capsules, PCT & DCT; Inner Medulla looks striped due to Loops of Henle and collecting ducts."),
            ],
        ),
        make_chapter(
            "icse-10-b-04", 4, "Biology", "Nervous System, Sense Organs (Eye & Ear) & Endocrine System", "तंत्रिका तंत्र, नेत्र, कर्ण व अंतःस्रावी तंत्र",
            ["Neuron synapse (acetylcholine), Cerebrum/Cerebellum/Medulla, Conditioned vs Natural reflexes", "Eye layers (Sclera, Choroid, Retina), Rods vs Cones, Accommodation, Myopia/Hypermetropia/Astigmatism", "Ear parts: Malleus/Incus/Stapes (hearing) & Semicircular canals/Vestibule (balance)", "Pituitary, Thyroid (cretinism/myxoedema/exophthalmic goitre), Adrenal & Pancreas feedback"],
            "Neurons transmit impulses rapidly down myelinated axons across synaptic clefts via neurotransmitters. The Eye focuses images onto photoreceptors (Rods for dim light rhodopsin; Cones for colour iodopsin) using ciliary-controlled lens curvature, while the Ear separates hearing (Organ of Corti inside cochlea) from balance (semicircular canals + utriculus/sacculus).",
            ["Myopia (nearsightedness): eyeball too long -> fix with CONCAVE lens; Hypermetropia: eyeball too short -> CONVEX lens", "Dark adaptation: rhodopsin regenerates; Light adaptation: cones take over + pupil constricts", "Adrenal medulla: Adrenaline; Pancreas islets: Insulin (beta) & Glucagon (alpha)"],
            "Example: When stepping from dark cinema into bright sunlight, why do eyes momentarily dazzle? Rhodopsin in rods bleaches rapidly while circular iris muscles constrict the pupil to restrict light entry.",
            ["Thinking Cochlea controls balance (Cochlea = HEARING; Semicircular canals & Vestibule = BALANCE!).", "Swapping Myopia (Concave lens) with Hypermetropia (Convex lens)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Nervous+System+Eye+Ear+Endocrine",
            [
                ("3M", "Compare Myopia and Hypermetropia (causes, image location, correcting lens).", "Too long/diverging vs too short/converging.", "Myopia: distant image forms BEFORE retina -> Concave lens; Hypermetropia: near image forms BEHIND retina -> Convex lens."),
                ("3M", "Distinguish between Rods and Cones in retinal location, pigment, and light vision.", "Scotopic vs photopic.", "Rods contain rhodopsin/visual purple, scattered peripherally, detect dim light black/white; Cones have iodopsin, densely packed in yellow spot (fovea), detect bright light & RGB colours."),
                ("3M", "Name the three ear ossicles in sequence and contrast functions of Cochlea vs Semicircular Canals.", "MIS -> oval window.", "Hammer (Malleus), Anvil (Incus), Stirrup (Stapes) amplify vibrations; Cochlea (Organ of Corti) detects sound hearing; Semicircular canals sense dynamic balance."),
                ("3M", "Compare Endocrine disorders: (a) Cretinism vs Simple Goitre, (b) Diabetes Mellitus vs Diabetes Insipidus.", "Thyroxine vs Insulin/ADH.", "(a) Cretinism: childhood hypothyroidism stunting mind/growth; Simple Goitre: adult iodine deficit thyroid swelling. (b) Mellitus: low Insulin (glucose in urine); Insipidus: low ADH (excess dilute urine)."),
                ("2M", "What is a synapse and how does an impulse jump across it?", "Neurotransmitter diffusion.", "A microscopic gap between axon terminal and next dendrite; calcium influx releases Acetylcholine diffusing across to depolarize the next neuron."),
            ],
        ),
        make_chapter(
            "icse-10-b-05", 5, "Biology", "Reproductive System, Population, Human Evolution & Pollution", "जनन तंत्र, जनसंख्या, मानव विकास व प्रदूषण",
            ["Male/female organs, menstrual cycle, placenta functions & twins", "Population explosion factors, birth control (vasectomy, tubectomy, IUD, barrier)", "Lamarckism vs Darwin's Natural Selection; Human ancestors & Peppered moth (Biston betularia)", "Air, Water, Soil, Noise, Radioactive pollution, Eutrophication & Biodegradable waste"],
            "Human gametes unite in the oviduct; the placenta exchanges O2, nutrients, and wastes without mixing maternal and fetal blood directly. Evolution selects favourable heritable variations (Darwin's Natural Selection, demonstrated by industrial dark-wing moths), while unchecked pollution demands emission scrubbers, sewage treatment, and clean-energy conservation.",
            ["Placenta: O2/nutrients IN, CO2/urea OUT + secretes progesterone/oestrogen", "Tubectomy cuts/ties oviducts; Vasectomy cuts/ties vas deferens", "Darwinism: Overproduction -> Struggle -> Variation -> Survival of fittest; Lamarck: Use/disuse + acquired traits (disproved)"],
            "Example: Distinguish identical and fraternal twins. Identical twins split from ONE fertilised zygote (same sex & identical DNA); Fraternal twins develop from TWO separate ova fertilised by two sperms.",
            ["Saying maternal blood flows directly into fetus through placenta (diffusion happens across villi barrier!).", "Mixing Vasectomy (male vas deferens) with Tubectomy (female fallopian tube)."],
            "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Reproductive+System+Evolution+Pollution",
            [
                ("3M", "State three vital functions of the Placenta and explain why maternal blood never mixes directly with fetal blood.", "Exchange, barrier, endocrine.", "Transfers O2/nutrients, removes fetal CO2/urea, secretes progesterone/oestrogen; separation protects delicate fetal vessels from high maternal pressure and incompatible blood groups."),
                ("3M", "Compare Lamarck's Theory of Inheritance of Acquired Characters with Darwin's Natural Selection using giraffe neck or moth example.", "Acquired effort vs survival variation.", "Lamarck claimed giraffes stretched necks & passed elongated traits; Darwin proved tall-necked variants already existed and survived food scarcity to reproduce more."),
                ("2M", "Compare Vasectomy and Tubectomy and state two reasons for population explosion in India.", "Surgical contraception + demographic factors.", "Vasectomy cuts/ligates sperm duct; Tubectomy cuts/ligates oviduct. Rising birth-vs-death gap from medical care, lower infant mortality, illiteracy, early marriage."),
                ("3M", "Explain Eutrophication and Biomagnification with examples.", "Fertiliser algal bloom vs DDT pyramid buildup.", "Runoff nitrates trigger algal blooms depleting dissolved O2 and killing fish (Eutrophication); non-biodegradable DDT concentrates up food chains harming top birds (Biomagnification)."),
                ("3M", "List four key fossil ancestors showing human evolution in chronological order.", "Australopithecus -> Homo habilis -> Homo erectus -> Neanderthal / Homo sapiens.", "Australopithecus (upright ape-man) -> Homo habilis (tool maker) -> Homo erectus (upright fire user) -> Homo neanderthalensis -> Cro-Magnon / Homo sapiens."),
            ],
        ),
    ]

    return [
        {"board": "ICSE", "grade": "8", "subject": "Biology", "subtitle_en": "CISCE Class 8 Biology — Complete 3 Core Units", "subtitle_hi": "सीआईएससीई कक्षा 8 जीव विज्ञान — संपूर्ण 3 अध्याय", "playlist_url": "https://www.youtube.com/results?search_query=ICSE+Class+8+Biology+Complete+Syllabus", "playlist_title": "ICSE Class 8 Biology Lectures", "chapters": b8},
        {"board": "ICSE", "grade": "9", "subject": "Biology", "subtitle_en": "CISCE Class 9 Biology — Complete 3 Core Units", "subtitle_hi": "सीआईएससीई कक्षा 9 जीव विज्ञान — संपूर्ण 3 अध्याय", "playlist_url": "https://www.youtube.com/results?search_query=ICSE+Class+9+Biology+Complete+Syllabus", "playlist_title": "ICSE Class 9 Biology Lectures", "chapters": b9},
        {"board": "ICSE", "grade": "10", "subject": "Biology", "subtitle_en": "CISCE Class 10 Board Biology — Complete 5 Core Units", "subtitle_hi": "सीआईएससीई कक्षा 10 बोर्ड जीव विज्ञान — संपूर्ण 5 अध्याय", "playlist_url": "https://www.youtube.com/results?search_query=ICSE+Class+10+Biology+Complete+Syllabus", "playlist_title": "ICSE Class 10 Board Biology Lectures", "chapters": b10},
    ]
