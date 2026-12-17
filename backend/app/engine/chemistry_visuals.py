"""CBSE Class 10 Chemistry (Chapters 1-4) priority ★ VisualSpec definitions."""

from __future__ import annotations

from app.engine.visual_spec import VisualParameter, VisualPart, VisualSpec, VisualStep

CHEMISTRY_STAR_VISUALS: list[VisualSpec] = [
    VisualSpec(
        id="ch1-balancing-equations",
        type="computed",
        chapter_code="CH01",
        title_en="Balancing Chemical Equations ★",
        title_hi="रासायनिक समीकरण संतुलित करना ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Adjust coefficients on both sides to see why atoms are never created or destroyed — "
            "only rearranged!"
        ),
        short_desc_hi=(
            "दोनों तरफ गुणांक बदलकर देखें कि परमाणु कभी बनते या नष्ट नहीं होते — केवल पुनर्व्यवस्थित होते हैं! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: According to the Law of Conservation of Mass, the total number of atoms of each "
            "element must be equal on the reactant side (left) and product side (right). You can ONLY change "
            "the big number in front of a formula (the coefficient), never the small subscript inside a formula. "
            "Watch the live atom counter bars turn green when every element balances!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: द्रव्यमान संरक्षण के नियम के अनुसार, अभिकारक (बाएँ) और उत्पाद (दाएँ) दोनों तरफ प्रत्येक तत्व के परमाणुओं की संख्या बराबर होनी चाहिए। आप केवल सूत्र के आगे की संख्या (गुणांक) बदल सकते हैं, नीचे की छोटी संख्या नहीं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="reaction_idx",
                label_en="Reaction Preset",
                label_hi="अभिक्रिया चुनें (NEEDS REVIEW)",
                unit="preset",
                min_value=0,
                max_value=3,
                step=1,
                default_value=0,
            ),
            VisualParameter(
                id="c1",
                label_en="Reactant 1 Coefficient",
                label_hi="अभिकारक 1 गुणांक (NEEDS REVIEW)",
                unit="mol",
                min_value=1,
                max_value=6,
                step=1,
                default_value=1,
            ),
            VisualParameter(
                id="c2",
                label_en="Reactant 2 Coefficient",
                label_hi="अभिकारक 2 गुणांक (NEEDS REVIEW)",
                unit="mol",
                min_value=1,
                max_value=6,
                step=1,
                default_value=1,
            ),
            VisualParameter(
                id="c3",
                label_en="Product 1 Coefficient",
                label_hi="उत्पाद 1 गुणांक (NEEDS REVIEW)",
                unit="mol",
                min_value=1,
                max_value=6,
                step=1,
                default_value=1,
            ),
            VisualParameter(
                id="c4",
                label_en="Product 2 Coefficient",
                label_hi="उत्पाद 2 गुणांक (NEEDS REVIEW)",
                unit="mol",
                min_value=1,
                max_value=6,
                step=1,
                default_value=1,
            ),
        ],
        parts=[
            VisualPart(
                id="reactants",
                label_en="Reactants (Left Side)",
                label_hi="अभिकारक (बायाँ पक्ष) (NEEDS REVIEW)",
                description_en="Starting substances before the reaction happens. Their bonds break.",
                description_hi="अभिक्रिया शुरू होने से पहले के पदार्थ। इनके बंध टूटते हैं। (NEEDS REVIEW)",
                anchor={"x": 240, "y": 140},
            ),
            VisualPart(
                id="products",
                label_en="Products (Right Side)",
                label_hi="उत्पाद (दायाँ पक्ष) (NEEDS REVIEW)",
                description_en="New substances formed with the exact same atoms rearranged.",
                description_hi="उन्हीं परमाणुओं के नए संयोजन से बने नए पदार्थ। (NEEDS REVIEW)",
                anchor={"x": 760, "y": 140},
            ),
            VisualPart(
                id="atom_scale",
                label_en="Atom Balance Scale",
                label_hi="परमाणु संतुलन तराजू (NEEDS REVIEW)",
                description_en="Compares the count of each element on the left and right sides.",
                description_hi="बाएँ और दाएँ पक्ष में प्रत्येक तत्व के परमाणुओं की तुलना करता है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 310},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Count Unbalanced Atoms",
                title_hi="1. असंतुलित परमाणु गिनें (NEEDS REVIEW)",
                narration_en="Start by counting how many atoms of each element are on the left vs right side.",
                narration_hi="सबसे पहले बाएँ और दाएँ पक्ष में प्रत्येक तत्व के परमाणु गिनें। (NEEDS REVIEW)",
                highlight_part_ids=["reactants", "products"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Change Coefficients Only",
                title_hi="2. केवल गुणांक बदलें (NEEDS REVIEW)",
                narration_en="Adjust the numbers in front of each molecule. Never change subscripts like H2O!",
                narration_hi="अणु के आगे की संख्या बदलें, H2O के नीचे का 2 कभी न बदलें। (NEEDS REVIEW)",
                highlight_part_ids=["atom_scale"],
            ),
            VisualStep(
                id="step-3",
                order=3,
                title_en="3. Verify Conservation of Mass",
                title_hi="3. द्रव्यमान संरक्षण जाँचें (NEEDS REVIEW)",
                narration_en="When every element bar matches on both sides, your chemical equation is balanced!",
                narration_hi="जब दोनों तरफ सभी तत्व बराबर हो जाएँ, तो समीकरण संतुलित है! (NEEDS REVIEW)",
                highlight_part_ids=["reactants", "products", "atom_scale"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 1)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch1-types-of-reactions",
        type="curated",
        chapter_code="CH01",
        title_en="Types of Chemical Reactions ★",
        title_hi="रासायनिक अभिक्रियाओं के प्रकार ★ (NEEDS REVIEW)",
        short_desc_en=(
            "See how atoms combine, split apart, displace a partner, or swap ions across the 4 main reaction types."
        ),
        short_desc_hi=(
            "देखें कि 4 मुख्य अभिक्रियाओं में परमाणु कैसे जुड़ते, टूटते, विस्थापित होते या आयन बदलते हैं। (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Every reaction follows a simple pattern! Combination (A + B -> AB) joins two substances "
            "into one. Decomposition (AB -> A + B) breaks one compound using heat, light, or electricity. "
            "Displacement (A + BC -> AC + B) happens when a stronger metal kicks out a weaker one. "
            "Double Displacement (AB + CD -> AD + CB) swaps ions to form an insoluble precipitate."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: संयोजन (A + B -> AB) में दो पदार्थ जुड़ते हैं। वियोजन (AB -> A + B) में एक यौगिक टूटता है। विस्थापन में अधिक क्रियाशील धातु कम क्रियाशील धातु को हटाती है। द्विविस्थापन में आयनों की अदला-बदली होती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="reaction_type",
                label_en="Reaction Type (0=Comb, 1=Decomp, 2=Disp, 3=Double)",
                label_hi="अभिक्रिया प्रकार (NEEDS REVIEW)",
                unit="type",
                min_value=0,
                max_value=3,
                step=1,
                default_value=0,
            ),
            VisualParameter(
                id="progress",
                label_en="Reaction Progress",
                label_hi="अभिक्रिया प्रगति (NEEDS REVIEW)",
                unit="%",
                min_value=0,
                max_value=100,
                step=10,
                default_value=50,
            ),
        ],
        parts=[
            VisualPart(
                id="before_state",
                label_en="Reactant Molecules",
                label_hi="अभिकारक अणु (NEEDS REVIEW)",
                description_en="Initial arrangement of atoms or ions before bonds rearrange.",
                description_hi="बंध बदलने से पहले परमाणुओं या आयनों की प्रारंभिक स्थिति। (NEEDS REVIEW)",
                anchor={"x": 220, "y": 170},
            ),
            VisualPart(
                id="reaction_arrow",
                label_en="Energy / Condition Arrow",
                label_hi="ऊर्जा / स्थिति तीर (NEEDS REVIEW)",
                description_en="Shows heat, light, or aqueous medium driving the transformation.",
                description_hi="अभिक्रिया को चलाने वाली ऊष्मा, प्रकाश या जलीय माध्यम दर्शाता है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 170},
            ),
            VisualPart(
                id="after_state",
                label_en="Product Molecules",
                label_hi="उत्पाद अणु (NEEDS REVIEW)",
                description_en="New bonding pattern (single product, split parts, or precipitate).",
                description_hi="नया बंधन पैटर्न (एकल उत्पाद, टूटे भाग या अवक्षेप)। (NEEDS REVIEW)",
                anchor={"x": 780, "y": 170},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Spot the Pattern",
                title_hi="1. पैटर्न पहचानें (NEEDS REVIEW)",
                narration_en="Count how many reactants and products there are: 2->1 is Combination, 1->2 is Decomposition.",
                narration_hi="अभिकारकों और उत्पादों की संख्या गिनें: 2->1 संयोजन है, 1->2 वियोजन है। (NEEDS REVIEW)",
                highlight_part_ids=["before_state", "after_state"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Watch the Swap",
                title_hi="2. विस्थापन देखें (NEEDS REVIEW)",
                narration_en="Slide Reaction Progress to 100% to watch partners join, split, or swap places.",
                narration_hi="अभिक्रिया प्रगति को 100% तक खिसकाकर परमाणुओं की अदला-बदली देखें। (NEEDS REVIEW)",
                highlight_part_ids=["reaction_arrow", "after_state"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 1)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch2-ph-scale-indicators",
        type="computed",
        chapter_code="CH02",
        title_en="pH Scale and Indicators ★",
        title_hi="pH स्केल और सूचक ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Slide the pH from 0 to 14 to see H+ vs OH- ions and how 4 different indicators change colour!"
        ),
        short_desc_hi=(
            "pH को 0 से 14 तक खिसकाकर H+ और OH- आयन तथा 4 सूचकों का रंग परिवर्तन देखें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: pH measures how acidic or basic a water solution is from 0 to 14. Below 7 is acidic "
            "(more H+ ions), 7 is neutral (equal H+ and OH-), and above 7 is basic (more OH- ions). Indicators "
            "like Litmus, Methyl Orange, Phenolphthalein, and Universal Indicator act like chemical colour-detectors!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: pH 0 से 14 तक अम्लीयता या क्षारीयता मापता है। 7 से कम अम्लीय (अधिक H+), 7 उदासीन और 7 से अधिक क्षारीय (अधिक OH-) होता है। लिटमस, फिनॉल्फ्थेलिन और मेथिल ऑरेंज रंग बदलकर इसकी पहचान करते हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="ph_value",
                label_en="pH Value",
                label_hi="pH मान (NEEDS REVIEW)",
                unit="pH",
                min_value=0,
                max_value=14,
                step=0.5,
                default_value=7.0,
            ),
        ],
        parts=[
            VisualPart(
                id="ph_beaker",
                label_en="Indicator Beaker",
                label_hi="सूचक बीकर (NEEDS REVIEW)",
                description_en="Shows Universal Indicator colour and relative H+ vs OH- ion concentration.",
                description_hi="सार्वत्रिक सूचक का रंग और H+ व OH- आयनों की मात्रा दिखाता है। (NEEDS REVIEW)",
                anchor={"x": 260, "y": 190},
            ),
            VisualPart(
                id="ph_bar",
                label_en="0–14 pH Spectrum",
                label_hi="0–14 pH स्केल (NEEDS REVIEW)",
                description_en="Strong Acid (0-3) -> Weak Acid (4-6) -> Neutral (7) -> Weak Base (8-10) -> Strong Base (11-14).",
                description_hi="प्रबल अम्ल (0-3) -> दुर्बल अम्ल (4-6) -> उदासीन (7) -> क्षार (8-14)। (NEEDS REVIEW)",
                anchor={"x": 680, "y": 120},
            ),
            VisualPart(
                id="indicator_strips",
                label_en="4 Lab Indicators",
                label_hi="4 प्रयोगशाला सूचक (NEEDS REVIEW)",
                description_en="Compares Litmus, Phenolphthalein, Methyl Orange, and Universal Indicator side by side.",
                description_hi="लिटमस, फिनॉल्फ्थेलिन, मेथिल ऑरेंज और सार्वत्रिक सूचक के रंग दिखाता है। (NEEDS REVIEW)",
                anchor={"x": 680, "y": 290},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Neutral at pH 7",
                title_hi="1. pH 7 पर उदासीन (NEEDS REVIEW)",
                narration_en="Pure water sits at pH 7, where H+ and OH- ions are exactly equal.",
                narration_hi="शुद्ध जल pH 7 पर उदासीन होता है जहाँ H+ और OH- आयन बराबर होते हैं। (NEEDS REVIEW)",
                highlight_part_ids=["ph_beaker", "ph_bar"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Acids (pH < 7) & Bases (pH > 7)",
                title_hi="2. अम्ल (<7) और क्षार (>7) (NEEDS REVIEW)",
                narration_en="Lower pH means stronger acid (more H+); higher pH means stronger base (more OH-). Phenolphthalein turns pink only in bases!",
                narration_hi="कम pH मतलब प्रबल अम्ल (अधिक H+), अधिक pH मतलब प्रबल क्षार (अधिक OH-)। (NEEDS REVIEW)",
                highlight_part_ids=["indicator_strips", "ph_beaker"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 2)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch3-reactivity-displacement",
        type="computed",
        chapter_code="CH03",
        title_en="Reactivity Series and Displacement ★",
        title_hi="सक्रियता श्रेणी और विस्थापन ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Dip a metal strip into a salt solution to test whether a displacement reaction happens!"
        ),
        short_desc_hi=(
            "लवण के घोल में धातु की पट्टी डुबोकर देखें कि विस्थापन अभिक्रिया होगी या नहीं! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Metals are ranked from most reactive (Potassium K) to least reactive (Gold Au). "
            "A metal higher on the ladder can displace a metal lower on the ladder from its salt solution. "
            "For example, Iron (Fe) displaces Copper from blue CuSO4, turning the solution green (FeSO4) and "
            "depositing brown copper — but Copper cannot displace Iron!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: सक्रियता श्रेणी में ऊपर स्थित धातु नीचे स्थित धातु को उसके लवण के विलयन से विस्थापित कर देती है। जैसे लोहा (Fe) नीले CuSO4 से कॉपर को हटाकर हरा FeSO4 बनाता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="metal_idx",
                label_en="Metal Strip (0=Mg, 1=Zn, 2=Fe, 3=Cu, 4=Ag)",
                label_hi="धातु की पट्टी (NEEDS REVIEW)",
                unit="metal",
                min_value=0,
                max_value=4,
                step=1,
                default_value=2,
            ),
            VisualParameter(
                id="salt_idx",
                label_en="Salt Solution (0=ZnSO4, 1=FeSO4, 2=CuSO4, 3=AgNO3)",
                label_hi="लवण का विलयन (NEEDS REVIEW)",
                unit="salt",
                min_value=0,
                max_value=3,
                step=1,
                default_value=2,
            ),
        ],
        parts=[
            VisualPart(
                id="reactivity_ladder",
                label_en="Reactivity Ladder",
                label_hi="सक्रियता सीढ़ी (NEEDS REVIEW)",
                description_en="Ranks metals from highest reactivity at the top to lowest at the bottom.",
                description_hi="ऊपर सबसे अधिक सक्रिय और नीचे सबसे कम सक्रिय धातुओं की सूची। (NEEDS REVIEW)",
                anchor={"x": 220, "y": 210},
            ),
            VisualPart(
                id="reaction_beaker",
                label_en="Experiment Beaker",
                label_hi="प्रयोग बीकर (NEEDS REVIEW)",
                description_en="Shows live solution colour change and metal coating when displacement occurs.",
                description_hi="विस्थापन होने पर विलयन के रंग में बदलाव और धातु की परत दिखाता है। (NEEDS REVIEW)",
                anchor={"x": 660, "y": 210},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Compare Positions on the Ladder",
                title_hi="1. सीढ़ी पर स्थान की तुलना करें (NEEDS REVIEW)",
                narration_en="Check if your chosen metal strip sits ABOVE the metal inside the salt solution.",
                narration_hi="जाँचें कि चुनी हुई धातु लवण में मौजूद धातु से ऊपर है या नहीं। (NEEDS REVIEW)",
                highlight_part_ids=["reactivity_ladder"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Observe Displacement (or No Reaction)",
                title_hi="2. विस्थापन या कोई अभिक्रिया नहीं देखें (NEEDS REVIEW)",
                narration_en="If higher, the stronger metal enters the solution and coats the strip with the weaker metal!",
                narration_hi="यदि ऊपर है, तो अधिक सक्रिय धातु विलयन में जाती है और दूसरी धातु पट्टी पर जम जाती है। (NEEDS REVIEW)",
                highlight_part_ids=["reaction_beaker"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 3)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch3-ionic-bond-formation",
        type="curated",
        chapter_code="CH03",
        title_en="Ionic Bond Formation ★",
        title_hi="आयनिक बंध का निर्माण ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Watch valence electrons jump from a metal atom to a non-metal atom to form oppositely charged ions!"
        ),
        short_desc_hi=(
            "देखें कि कैसे संयोजकता इलेक्ट्रॉन धातु से अधातु में जाकर धनायन और ऋणायन बनाते हैं! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Metals (like Na, Mg, Ca) have 1 or 2 extra outer electrons and want to lose them to reach "
            "a stable octet. Non-metals (like Cl, O) need 1 or 2 electrons to fill their outer shell. When electrons "
            "transfer, the metal becomes a positive cation (+) and the non-metal becomes a negative anion (-). "
            "Opposite charges attract strongly — forming an ionic compound!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: धातु (जैसे Na, Mg) अपने बाहरी इलेक्ट्रॉन खोकर धनायन (+) बनते हैं और अधातु (जैसे Cl, O) इलेक्ट्रॉन लेकर ऋणायन (-) बनते हैं। विपरीत आवेशों के आकर्षण से आयनिक बंध बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="compound_idx",
                label_en="Compound (0=NaCl, 1=MgCl2, 2=MgO)",
                label_hi="यौगिक चुनें (NEEDS REVIEW)",
                unit="preset",
                min_value=0,
                max_value=2,
                step=1,
                default_value=0,
            ),
            VisualParameter(
                id="transfer_step",
                label_en="Transfer Progress (0=Before, 1=Jumping, 2=Bonded)",
                label_hi="इलेक्ट्रॉन स्थानांतरण चरण (NEEDS REVIEW)",
                unit="step",
                min_value=0,
                max_value=2,
                step=1,
                default_value=1,
            ),
        ],
        parts=[
            VisualPart(
                id="metal_atom",
                label_en="Metal Atom (Electron Donor)",
                label_hi="धातु परमाणु (इलेक्ट्रॉन दाता) (NEEDS REVIEW)",
                description_en="Loses outer valence electrons to become a positively charged cation.",
                description_hi="बाहरी इलेक्ट्रॉन खोकर धनावेशित धनायन बनता है। (NEEDS REVIEW)",
                anchor={"x": 270, "y": 200},
            ),
            VisualPart(
                id="nonmetal_atom",
                label_en="Non-Metal Atom (Electron Receiver)",
                label_hi="अधातु परमाणु (इलेक्ट्रॉन ग्राही) (NEEDS REVIEW)",
                description_en="Gains electrons to complete its octet and becomes a negative anion.",
                description_hi="इलेक्ट्रॉन ग्रहण कर अष्टक पूरा करता है और ऋणायन बनता है। (NEEDS REVIEW)",
                anchor={"x": 730, "y": 200},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Unstable Outer Shells",
                title_hi="1. अस्थायी बाहरी कोश (NEEDS REVIEW)",
                narration_en="Metal has 1-2 outer electrons to give; non-metal has 1-2 empty spots in its outer shell.",
                narration_hi="धातु के पास देने के लिए 1-2 बाहरी इलेक्ट्रॉन होते हैं और अधातु को अष्टक पूरा करने के लिए 1-2 इलेक्ट्रॉन चाहिए। (NEEDS REVIEW)",
                highlight_part_ids=["metal_atom", "nonmetal_atom"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Electron Transfer & Attraction",
                title_hi="2. इलेक्ट्रॉन स्थानांतरण और आकर्षण (NEEDS REVIEW)",
                narration_en="Once electrons jump, opposite charges (+) and (-) lock together via strong electrostatic force.",
                narration_hi="इलेक्ट्रॉन जाने के बाद (+) और (-) आयन प्रबल स्थिरवैद्युत आकर्षण से जुड़ जाते हैं। (NEEDS REVIEW)",
                highlight_part_ids=["metal_atom", "nonmetal_atom"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 3)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch4-covalent-bonds",
        type="curated",
        chapter_code="CH04",
        title_en="Covalent Bonds (Electron Sharing) ★",
        title_hi="सहसंयोजक बंध (इलेक्ट्रॉन साझाकरण) ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Explore single, double, and triple covalent bonds by highlighting shared electron pairs in overlapping shells!"
        ),
        short_desc_hi=(
            "ओवरलैपिंग कोशों में साझा इलेक्ट्रॉन जोड़े देखकर एकल, द्वि और त्रि सहसंयोजक बंध समझें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Carbon has 4 valence electrons. Losing 4 or gaining 4 takes too much energy, so Carbon "
            "SHARES electrons! Sharing 1 pair forms a single bond (H2, CH4), 2 pairs form a double bond (O2, CO2), "
            "and 3 pairs form a triple bond (N2)."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: कार्बन के पास 4 संयोजी इलेक्ट्रॉन होते हैं, इसलिए वह इलेक्ट्रॉन खोने या लेने के बजाय साझा करता है। 1 जोड़ी से एकल बंध, 2 से द्वि-बंध और 3 से त्रि-बंध बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="molecule_idx",
                label_en="Molecule (0=H2, 1=O2, 2=N2, 3=CH4)",
                label_hi="अणु चुनें (NEEDS REVIEW)",
                unit="preset",
                min_value=0,
                max_value=3,
                step=1,
                default_value=3,
            ),
        ],
        parts=[
            VisualPart(
                id="shared_zone",
                label_en="Shared Electron Zone",
                label_hi="साझा इलेक्ट्रॉन क्षेत्र (NEEDS REVIEW)",
                description_en="Overlapping valence shells where both atoms count the shared electrons as their own.",
                description_hi="वह क्षेत्र जहाँ दोनों परमाणु साझा इलेक्ट्रॉनों को अपना मानकर अष्टक/द्विक पूरा करते हैं। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 200},
            ),
            VisualPart(
                id="bond_order",
                label_en="Bond Type (Single / Double / Triple)",
                label_hi="बंध प्रकार (एकल / द्वि / त्रि) (NEEDS REVIEW)",
                description_en="Each shared pair of electrons equals one covalent bond line (—, =, or ≡).",
                description_hi="प्रत्येक साझा इलेक्ट्रॉन जोड़ी एक सहसंयोजक बंध के बराबर होती है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 330},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Why Share Instead of Transfer?",
                title_hi="1. स्थानांतरण के बजाय साझा क्यों? (NEEDS REVIEW)",
                narration_en="Carbon cannot form C4+ or C4- easily, so it shares electrons to reach 8 in its outer shell.",
                narration_hi="कार्बन आसानी से C4+ या C4- नहीं बना सकता, इसलिए वह इलेक्ट्रॉन साझा करता है। (NEEDS REVIEW)",
                highlight_part_ids=["shared_zone"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Count the Shared Pairs",
                title_hi="2. साझा जोड़ियाँ गिनें (NEEDS REVIEW)",
                narration_en="1 shared pair = single bond (H2, CH4). 2 pairs = double bond (O2). 3 pairs = triple bond (N2).",
                narration_hi="1 जोड़ी = एकल बंध (H2, CH4), 2 जोड़ी = द्वि-बंध (O2), 3 जोड़ी = त्रि-बंध (N2)। (NEEDS REVIEW)",
                highlight_part_ids=["shared_zone", "bond_order"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 4)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch4-hydrocarbons-homologous",
        type="computed",
        chapter_code="CH04",
        title_en="Hydrocarbons & Homologous Series ★",
        title_hi="हाइड्रोकार्बन और समजातीय श्रेणी ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Build Alkanes, Alkenes, and Alkynes from 1 to 6 carbons and see the -CH2- step pattern!"
        ),
        short_desc_hi=(
            "1 से 6 कार्बन तक एल्केन, एल्कीन और एल्काइन बनाएँ और -CH2- का क्रम देखें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Carbon forms long chains (catenation). Saturated hydrocarbons (Alkanes, CnH2n+2) have "
            "only single bonds. Unsaturated hydrocarbons have double bonds (Alkenes, CnH2n) or triple bonds "
            "(Alkynes, CnH2n-2). Every next member in a homologous series differs by exactly one -CH2- unit (14 u)!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: एल्केन (CnH2n+2) में एकल बंध, एल्कीन (CnH2n) में द्वि-बंध और एल्काइन (CnH2n-2) में त्रि-बंध होता है। समजातीय श्रेणी के हर अगले सदस्य में -CH2- (14 u) का अंतर होता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="series_idx",
                label_en="Series (0=Alkane, 1=Alkene, 2=Alkyne)",
                label_hi="श्रेणी चुनें (NEEDS REVIEW)",
                unit="series",
                min_value=0,
                max_value=2,
                step=1,
                default_value=0,
            ),
            VisualParameter(
                id="carbon_count",
                label_en="Number of Carbon Atoms (n)",
                label_hi="कार्बन परमाणुओं की संख्या (n) (NEEDS REVIEW)",
                unit="C",
                min_value=1,
                max_value=6,
                step=1,
                default_value=3,
            ),
        ],
        parts=[
            VisualPart(
                id="carbon_backbone",
                label_en="Carbon Backbone",
                label_hi="कार्बन श्रृंखला (NEEDS REVIEW)",
                description_en="Shows C–C single, C=C double, or C≡C triple bond along the chain.",
                description_hi="श्रृंखला में एकल (–), द्वि (=) या त्रि (≡) बंध दिखाता है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 190},
            ),
            VisualPart(
                id="formula_badge",
                label_en="IUPAC Name & Formula",
                label_hi="IUPAC नाम और सूत्र (NEEDS REVIEW)",
                description_en="Displays Meth/Eth/Prop/But/Pent/Hex prefix + -ane/-ene/-yne ending.",
                description_hi="मेथ/एथ/प्रोप/ब्यूट/पेंट/हेक्स उपसर्ग और -एन/-ईन/-आइन प्रत्यय दिखाता है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 330},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Saturated vs Unsaturated",
                title_hi="1. संतृप्त बनाम असंतृप्त (NEEDS REVIEW)",
                narration_en="Alkanes have only single bonds; Alkenes (double) and Alkynes (triple) need at least 2 carbons.",
                narration_hi="एल्केन में केवल एकल बंध होते हैं; एल्कीन और एल्काइन के लिए कम से कम 2 कार्बन चाहिए। (NEEDS REVIEW)",
                highlight_part_ids=["carbon_backbone"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. The -CH2- Step Rule",
                title_hi="2. -CH2- का अंतर नियम (NEEDS REVIEW)",
                narration_en="Increase Carbon Atoms (n) by 1 and watch the formula grow by exactly 1 Carbon and 2 Hydrogens (-CH2-).",
                narration_hi="कार्बन संख्या 1 बढ़ाने पर सूत्र में ठीक 1 कार्बन और 2 हाइड्रोजन (-CH2-) बढ़ते हैं। (NEEDS REVIEW)",
                highlight_part_ids=["formula_badge"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 4)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch4-soaps-detergents",
        type="curated",
        chapter_code="CH04",
        title_en="Soaps, Micelles & Detergents ★",
        title_hi="साबुन, मिसेल और अपमार्जक ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Watch soap molecules form a micelle around grease and compare Soap vs Detergent in hard water!"
        ),
        short_desc_hi=(
            "देखें कि साबुन के अणु चिकनाई के चारों ओर मिसेल कैसे बनाते हैं और कठोर जल में साबुन बनाम अपमार्जक कैसे काम करते हैं! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: A soap molecule has two ends — a water-loving (hydrophilic) ionic head and an oil-loving "
            "(hydrophobic) hydrocarbon tail. In dirty water, tails bury into the oil/grease droplet while heads face "
            "the water, forming a sphere called a Micelle that lifts dirt away! In hard water (with Ca2+/Mg2+ ions), "
            "soap forms insoluble scum, whereas detergents keep working cleanly."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: साबुन के अणु में जलरागी (hydrophilic) सिर और जलविरागी (hydrophobic) पूँछ होती है। पूँछें तेल की बूंद में घुस जाती हैं और सिर पानी की तरफ रहते हैं — इसे मिसेल कहते हैं। कठोर जल में साबुन अवक्षेप (स्कम) बनाता है, जबकि अपमार्जक साफ धुलाई करते हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(
                id="micelle_stage",
                label_en="Cleaning Stage (0=Grease, 1=Attaching, 2=Micelle Lifted)",
                label_hi="सफाई चरण (NEEDS REVIEW)",
                unit="stage",
                min_value=0,
                max_value=2,
                step=1,
                default_value=2,
            ),
            VisualParameter(
                id="hard_water",
                label_en="Water Type (0=Soft Water, 1=Hard Water Ca2+/Mg2+)",
                label_hi="जल का प्रकार (NEEDS REVIEW)",
                unit="mode",
                min_value=0,
                max_value=1,
                step=1,
                default_value=0,
            ),
        ],
        parts=[
            VisualPart(
                id="hydrophilic_head",
                label_en="Hydrophilic Head (Water-loving)",
                label_hi="जलरागी सिर (NEEDS REVIEW)",
                description_en="Ionic COO- Na+ end that stays facing outward toward water.",
                description_hi="आयनिक सिरा जो पानी की ओर बाहर रहता है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 115},
            ),
            VisualPart(
                id="hydrophobic_tail",
                label_en="Hydrophobic Tail (Oil-loving)",
                label_hi="जलविरागी पूँछ (NEEDS REVIEW)",
                description_en="Long hydrocarbon chain that dissolves into the oil/grease droplet.",
                description_hi="लंबी हाइड्रोकार्बन श्रृंखला जो तेल/चिकनाई में घुलती है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 180},
            ),
            VisualPart(
                id="grease_core",
                label_en="Oil / Grease Droplet",
                label_hi="तेल / चिकनाई की बूंद (NEEDS REVIEW)",
                description_en="Trapped at the center of the micelle and rinsed away with water.",
                description_hi="मिसेल के केंद्र में फँसकर पानी के साथ बह जाती है। (NEEDS REVIEW)",
                anchor={"x": 500, "y": 215},
            ),
        ],
        steps=[
            VisualStep(
                id="step-1",
                order=1,
                title_en="1. Tails Grab Grease, Heads Face Water",
                title_hi="1. पूँछ चिकनाई पकड़ती है, सिर पानी की ओर (NEEDS REVIEW)",
                narration_en="Hydrophobic tails point inward into the grease while hydrophilic heads face water.",
                narration_hi="जलविरागी पूँछें अंदर तेल की ओर और जलरागी सिर बाहर पानी की ओर रहते हैं। (NEEDS REVIEW)",
                highlight_part_ids=["hydrophobic_tail", "hydrophilic_head", "grease_core"],
            ),
            VisualStep(
                id="step-2",
                order=2,
                title_en="2. Hard Water Test: Soap vs Detergent",
                title_hi="2. कठोर जल परीक्षण: साबुन बनाम अपमार्जक (NEEDS REVIEW)",
                narration_en="Switch Water Type to Hard Water to see why Ca2+/Mg2+ ions turn soap into curdy scum!",
                narration_hi="कठोर जल चुनकर देखें कि Ca2+/Mg2+ आयन साबुन के साथ स्कम कैसे बनाते हैं। (NEEDS REVIEW)",
                highlight_part_ids=["hydrophilic_head"],
            ),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 4)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
]
