"""CBSE Class 10 Biology & Environment (Chapters 5, 6, 7, 8, 13) priority ★ VisualSpec definitions."""

from __future__ import annotations

from app.engine.visual_spec import VisualParameter, VisualPart, VisualSpec, VisualStep

BIOLOGY_STAR_VISUALS: list[VisualSpec] = [
    VisualSpec(
        id="ch5-photosynthesis-stomata",
        type="computed",
        chapter_code="CH05",
        title_en="Photosynthesis and Stomata ★",
        title_hi="प्रकाश संश्लेषण और रंध्र ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Adjust sunlight and water to open guard cells and watch leaves turn CO2 + H2O into glucose and O2!"
        ),
        short_desc_hi=(
            "सूर्य का प्रकाश और जल बदलकर देखें कि रक्षक कोशिकाएँ कैसे खुलती हैं और पत्तियाँ ग्लूकोज व O2 बनाती हैं! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Green plants use chlorophyll in chloroplasts to capture sunlight and convert CO2 (entering "
            "through stomatal pores) and water (from roots) into Glucose (C6H12O6) and Oxygen (O2). Guard cells swell "
            "when water enters to open the stomata, and shrink when dry to close them."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: हरे पौधे क्लोरोफिल की मदद से सूर्य के प्रकाश में CO2 और पानी को ग्लूकोज (C6H12O6) और ऑक्सीजन (O2) में बदलते हैं। पानी भरने पर रक्षक कोशिकाएँ फूलकर रंध्र खोलती हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="sunlight", label_en="Sunlight Intensity", label_hi="सूर्य का प्रकाश (NEEDS REVIEW)", unit="%", min_value=0, max_value=100, step=10, default_value=80),
            VisualParameter(id="stomata_open", label_en="Stomata (0=Closed, 1=Open)", label_hi="रंध्र स्थिति (NEEDS REVIEW)", unit="state", min_value=0, max_value=1, step=1, default_value=1),
        ],
        parts=[
            VisualPart(id="chloroplast", label_en="Chloroplast & Chlorophyll", label_hi="हरितलवक (NEEDS REVIEW)", description_en="Absorbs light energy to split water and fix CO2 into glucose.", description_hi="प्रकाश ऊर्जा अवशोषित कर ग्लूकोज बनाता है। (NEEDS REVIEW)", anchor={"x": 300, "y": 170}),
            VisualPart(id="guard_cells", label_en="Guard Cells & Stomata", label_hi="रक्षक कोशिकाएँ और रंध्र (NEEDS REVIEW)", description_en="Swell with water to open the stomatal pore for CO2 intake and O2 release.", description_hi="पानी से फूलकर CO2 लेने और O2 छोड़ने के लिए रंध्र खोलती हैं। (NEEDS REVIEW)", anchor={"x": 740, "y": 190}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Guard Cells Open Stomata", title_hi="1. रक्षक कोशिकाएँ रंध्र खोलती हैं (NEEDS REVIEW)", narration_en="Water flows into guard cells, swelling them and opening the pore for CO2.", narration_hi="पानी रक्षक कोशिकाओं में जाता है जिससे रंध्र खुलते हैं। (NEEDS REVIEW)", highlight_part_ids=["guard_cells"]),
            VisualStep(id="step-2", order=2, title_en="2. Light Makes Glucose + O2", title_hi="2. प्रकाश से ग्लूकोज + O2 बनता है (NEEDS REVIEW)", narration_en="6CO2 + 6H2O —(Sunlight/Chlorophyll)→ C6H12O6 + 6O2.", narration_hi="सूर्य के प्रकाश में ग्लूकोज और ऑक्सीजन बनते हैं। (NEEDS REVIEW)", highlight_part_ids=["chloroplast"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Visual (CBSE Class 10 Ch 5)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch5-human-digestion",
        type="curated",
        chapter_code="CH05",
        title_en="Human Digestive System ★",
        title_hi="मानव पाचन तंत्र ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Follow a bite of food from mouth to small intestine to see where each enzyme breaks down starch, protein, and fat!"
        ),
        short_desc_hi=(
            "भोजन के निवाले को मुँह से छोटी आँत तक देखें कि कौन-सा एंजाइम स्टार्च, प्रोटीन और वसा पचाता है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Digestion starts in the Mouth (Salivary Amylase breaks starch into sugar). The Stomach uses "
            "HCl (kills germs, makes medium acidic) and Pepsin (digests protein). The Small Intestine receives Bile "
            "from the liver (emulsifies fats) plus Pancreatic enzymes (Trypsin, Lipase) and absorbs nutrients via finger-like Villi!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: मुँह में लार एमाइलेज स्टार्च पचाता है। आमाशय में HCl और पेप्सिन प्रोटीन पचाते हैं। छोटी आँत में पित्त रस वसा को तोड़ता है और विलाई पोषक तत्व सोखते हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="organ_idx", label_en="Digestive Stage (0=Mouth, 1=Stomach, 2=Small Intestine, 3=Large Intestine)", label_hi="पाचन अंग (NEEDS REVIEW)", unit="stage", min_value=0, max_value=3, step=1, default_value=2),
        ],
        parts=[
            VisualPart(id="mouth", label_en="Mouth (Salivary Amylase)", label_hi="मुँह (लार एमाइलेज) (NEEDS REVIEW)", description_en="Chews food and begins starch digestion into maltose sugar.", description_hi="भोजन चबाता है और स्टार्च को शर्करा में तोड़ता है। (NEEDS REVIEW)", anchor={"x": 260, "y": 80}),
            VisualPart(id="stomach", label_en="Stomach (HCl + Pepsin)", label_hi="आमाशय (HCl + पेप्सिन) (NEEDS REVIEW)", description_en="Acidic HCl activates Pepsin to break proteins into peptones.", description_hi="HCl के अम्लीय माध्यम में पेप्सिन प्रोटीन पचाता है। (NEEDS REVIEW)", anchor={"x": 290, "y": 175}),
            VisualPart(id="small_intestine", label_en="Small Intestine (Bile + Villi)", label_hi="छोटी आँत (पित्त + विलाई) (NEEDS REVIEW)", description_en="Completes digestion of carbs, proteins, fats and absorbs nutrients through Villi.", description_hi="पूर्ण पाचन होता है और विलाई पोषक तत्व अवशोषित करते हैं। (NEEDS REVIEW)", anchor={"x": 260, "y": 255}),
            VisualPart(id="large_intestine", label_en="Large Intestine", label_hi="बड़ी आँत (NEEDS REVIEW)", description_en="Absorbs remaining water and salts before egestion.", description_hi="शेष जल और लवण अवशोषित करती है। (NEEDS REVIEW)", anchor={"x": 260, "y": 315}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Mouth -> Stomach", title_hi="1. मुँह से आमाशय (NEEDS REVIEW)", narration_en="Salivary Amylase starts on starch; Stomach HCl + Pepsin digests proteins.", narration_hi="मुँह में स्टार्च और आमाशय में प्रोटीन का पाचन शुरू होता है। (NEEDS REVIEW)", highlight_part_ids=["mouth", "stomach"]),
            VisualStep(id="step-2", order=2, title_en="2. Small Intestine & Villi", title_hi="2. छोटी आँत और विलाई (NEEDS REVIEW)", narration_en="Bile emulsifies fats; Villi increase surface area to absorb nutrients into blood.", narration_hi="पित्त वसा को तोड़ता है और विलाई पोषक तत्व सोखते हैं। (NEEDS REVIEW)", highlight_part_ids=["small_intestine"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 5)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch5-heart-double-circulation",
        type="curated",
        chapter_code="CH05",
        title_en="Human Heart & Double Circulation ★",
        title_hi="मानव हृदय और दोहरा परिसंचरण ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Trace oxygenated and deoxygenated blood through all 4 heart chambers — and spot the Pulmonary Artery/Vein exception!"
        ),
        short_desc_hi=(
            "हृदय के चारों कक्षों में ऑक्सीजनित और विऑक्सीजनित रक्त का मार्ग देखें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Blood passes through the heart TWICE in one full cycle (Double Circulation). "
            "Right side pumps deoxygenated blood to Lungs via the Pulmonary Artery (exception: artery carrying deoxygenated blood!). "
            "Left side receives oxygenated blood from Lungs via the Pulmonary Vein (exception: vein carrying oxygenated blood!) and pumps it to the Body via Aorta."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: एक पूरे चक्र में रक्त हृदय से दो बार गुजरता है। दायाँ भाग फेफड़ों को विऑक्सीजनित रक्त भेजता है (फुफ्फुस धमनी अपवाद) और बायाँ भाग पूरे शरीर को ऑक्सीजनित रक्त भेजता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="circuit_mode", label_en="Highlight Path (0=Full Loop, 1=Pulmonary, 2=Systemic)", label_hi="रक्त पथ चुनें (NEEDS REVIEW)", unit="mode", min_value=0, max_value=2, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="right_heart", label_en="Right Atrium & Ventricle (Deoxygenated)", label_hi="दायाँ अलिंद और निलय (NEEDS REVIEW)", description_en="Receives deoxygenated blood from body and pumps it to lungs.", description_hi="शरीर से विऑक्सीजनित रक्त लेकर फेफड़ों को भेजता है। (NEEDS REVIEW)", anchor={"x": 380, "y": 185}),
            VisualPart(id="left_heart", label_en="Left Atrium & Ventricle (Oxygenated)", label_hi="बायाँ अलिंद और निलय (NEEDS REVIEW)", description_en="Thick-walled left ventricle pumps oxygen-rich blood to the entire body via Aorta.", description_hi="मोटी दीवार वाला बायाँ निलय महाधमनी द्वारा शरीर में शुद्ध रक्त भेजता है। (NEEDS REVIEW)", anchor={"x": 620, "y": 185}),
            VisualPart(id="pulmonary_exception", label_en="Pulmonary Artery & Vein (Exception!)", label_hi="फुफ्फुस धमनी और शिरा (अपवाद!) (NEEDS REVIEW)", description_en="Pulmonary Artery carries deoxygenated blood to lungs; Pulmonary Vein brings oxygenated blood back!", description_hi="फुफ्फुस धमनी अशुद्ध रक्त ले जाती है और फुफ्फुस शिरा शुद्ध रक्त लाती है! (NEEDS REVIEW)", anchor={"x": 500, "y": 65}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Pulmonary Loop (Heart -> Lungs -> Heart)", title_hi="1. फुफ्फुसीय परिसंचरण (NEEDS REVIEW)", narration_en="Right ventricle -> Pulmonary Artery (deoxygenated) -> Lungs -> Pulmonary Vein (oxygenated) -> Left atrium.", narration_hi="दायाँ निलय -> फुफ्फुस धमनी -> फेफड़े -> फुफ्फुस शिरा -> बायाँ अलिंद। (NEEDS REVIEW)", highlight_part_ids=["right_heart", "pulmonary_exception"]),
            VisualStep(id="step-2", order=2, title_en="2. Systemic Loop (Heart -> Body -> Heart)", title_hi="2. दैहिक परिसंचरण (NEEDS REVIEW)", narration_en="Left ventricle pumps oxygenated blood through the Aorta to all body organs, returning via Vena Cava.", narration_hi="बायाँ निलय महाधमनी द्वारा शरीर को शुद्ध रक्त भेजता है। (NEEDS REVIEW)", highlight_part_ids=["left_heart"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 5)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch6-neuron-reflex-arc",
        type="curated",
        chapter_code="CH06",
        title_en="Neuron & Reflex Arc ★",
        title_hi="तंत्रिका कोशिका और प्रतिवर्ती चाप ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Tap the hot pan to watch a super-fast reflex signal travel through the spinal cord before your brain even thinks!"
        ),
        short_desc_hi=(
            "गर्म बर्तन छूकर देखें कि प्रतिवर्ती क्रिया का संकेत रीढ़ की हड्डी से कितनी तेजी से गुजरता है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: A reflex action is an instant, automatic response to danger. Heat receptors in skin send an "
            "electrical impulse along the Sensory Neuron -> Spinal Cord (Relay Neuron) -> Motor Neuron -> Arm Muscle "
            "(Effector), pulling your hand away in milliseconds!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: खतरे के समय संवेदी तंत्रिका संकेत को रीढ़ की हड्डी (मेरुरज्जु) में भेजती है, जहाँ से प्रेरक तंत्रिका तुरंत मांसपेशी को हाथ हटाने का आदेश देती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="arc_step", label_en="Signal Step (0=Stimulus, 1=Sensory, 2=Spinal Cord, 3=Motor, 4=Hand Pulls Back)", label_hi="संकेत चरण (NEEDS REVIEW)", unit="step", min_value=0, max_value=4, step=1, default_value=2),
        ],
        parts=[
            VisualPart(id="receptor", label_en="Skin Heat Receptor", label_hi="त्वचा संवेदी ग्राही (NEEDS REVIEW)", description_en="Detects heat stimulus and generates a nerve impulse.", description_hi="गर्मी को महसूस कर तंत्रिका आवेग उत्पन्न करता है। (NEEDS REVIEW)", anchor={"x": 140, "y": 180}),
            VisualPart(id="spinal_cord", label_en="Spinal Cord (Relay Neuron)", label_hi="मेरुरज्जु (रिले न्यूरॉन) (NEEDS REVIEW)", description_en="Processes the urgent signal immediately without waiting for slow conscious thought.", description_hi="बिना देर किए तुरंत प्रतिक्रिया निर्णय लेता है। (NEEDS REVIEW)", anchor={"x": 500, "y": 110}),
            VisualPart(id="effector", label_en="Muscle Effector", label_hi="पेशी (प्रभावक) (NEEDS REVIEW)", description_en="Contracts immediately to pull your hand away from danger.", description_hi="संकुचित होकर हाथ को खतरे से तुरंत हटाती है। (NEEDS REVIEW)", anchor={"x": 840, "y": 180}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Receptor -> Sensory Neuron", title_hi="1. ग्राही से संवेदी तंत्रिका (NEEDS REVIEW)", narration_en="Skin detects heat and fires an impulse along the sensory neuron to the spinal cord.", narration_hi="त्वचा से संकेत संवेदी तंत्रिका द्वारा मेरुरज्जु तक जाता है। (NEEDS REVIEW)", highlight_part_ids=["receptor"]),
            VisualStep(id="step-2", order=2, title_en="2. Spinal Cord -> Motor -> Muscle", title_hi="2. मेरुरज्जु से पेशी तक (NEEDS REVIEW)", narration_en="Relay neuron routes it directly to the motor neuron so the muscle pulls your hand away!", narration_hi="रिले न्यूरॉन प्रेरक तंत्रिका को आदेश देता है और हाथ हट जाता है! (NEEDS REVIEW)", highlight_part_ids=["spinal_cord", "effector"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 6)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch6-hormones-glands",
        type="curated",
        chapter_code="CH06",
        title_en="Endocrine Glands & Hormones ★",
        title_hi="अंतःस्रावी ग्रंथियाँ और हार्मोन ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Click any gland (Pituitary, Thyroid, Pancreas, Adrenal) to see its hormone, target action, and deficiency disorder!"
        ),
        short_desc_hi=(
            "किसी भी ग्रंथि (पीयूष, थायरॉयड, अग्न्याशय, अधिवृक्क) को चुनकर उसका हार्मोन और कार्य देखें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Endocrine glands release chemical messengers called hormones directly into the blood. "
            "Pituitary controls growth; Thyroid makes Thyroxine (needs Iodine); Pancreas makes Insulin (lowers blood sugar); "
            "Adrenal makes Adrenaline (prepares body for emergency 'fight or flight')."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: अंतःस्रावी ग्रंथियाँ सीधे रक्त में हार्मोन छोड़ती हैं। पीयूष वृद्धि, थायरॉयड चयापचय, अग्न्याशय इंसुलिन द्वारा शर्करा, और अधिवृक्क एड्रेनालाईन द्वारा आपातकालीन स्थिति नियंत्रित करती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="gland_idx", label_en="Select Gland (0=Pituitary, 1=Thyroid, 2=Pancreas, 3=Adrenal)", label_hi="ग्रंथि चुनें (NEEDS REVIEW)", unit="gland", min_value=0, max_value=3, step=1, default_value=2),
        ],
        parts=[
            VisualPart(id="pituitary", label_en="Pituitary Gland (Growth Hormone)", label_hi="पीयूष ग्रंथि (वृद्धि हार्मोन) (NEEDS REVIEW)", description_en="Master gland at brain base; regulates growth and other glands.", description_hi="मस्तिष्क के आधार पर स्थित मास्टर ग्रंथि। (NEEDS REVIEW)", anchor={"x": 260, "y": 65}),
            VisualPart(id="thyroid", label_en="Thyroid Gland (Thyroxine)", label_hi="थायरॉयड ग्रंथि (थायरॉक्सिन) (NEEDS REVIEW)", description_en="Needs Iodine; controls metabolism. Deficiency causes Goitre.", description_hi="आयोडीन की आवश्यकता होती है; कमी से घेंघा (Goitre) होता है। (NEEDS REVIEW)", anchor={"x": 260, "y": 135}),
            VisualPart(id="pancreas", label_en="Pancreas (Insulin)", label_hi="अग्न्याशय (इंसुलिन) (NEEDS REVIEW)", description_en="Regulates blood sugar level; deficiency causes Diabetes.", description_hi="रक्त शर्करा नियंत्रित करता है; कमी से मधुमेह होता है। (NEEDS REVIEW)", anchor={"x": 260, "y": 215}),
            VisualPart(id="adrenal", label_en="Adrenal Gland (Adrenaline)", label_hi="अधिवृक्क ग्रंथि (एड्रेनालाईन) (NEEDS REVIEW)", description_en="Increases heartbeat and breathing during stress or emergency.", description_hi="आपात स्थिति में हृदय गति और श्वास बढ़ाता है। (NEEDS REVIEW)", anchor={"x": 260, "y": 270}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Bloodstream Messengers", title_hi="1. रक्त द्वारा संदेश (NEEDS REVIEW)", narration_en="Unlike nerves, hormones travel through blood to reach specific target organs.", narration_hi="हार्मोन रक्त के माध्यम से लक्ष्य अंगों तक पहुँचते हैं। (NEEDS REVIEW)", highlight_part_ids=["pituitary", "thyroid"]),
            VisualStep(id="step-2", order=2, title_en="2. Feedback Mechanism", title_hi="2. पुनर्भरण क्रियाविधि (NEEDS REVIEW)", narration_en="When blood sugar rises, Pancreas secretes Insulin; when sugar normalizes, secretion slows down.", narration_hi="शर्करा बढ़ने पर इंसुलिन निकलता है और सामान्य होने पर कम हो जाता है। (NEEDS REVIEW)", highlight_part_ids=["pancreas", "adrenal"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 6)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch7-flower-pollination",
        type="curated",
        chapter_code="CH07",
        title_en="Flower, Pollination & Fertilisation ★",
        title_hi="पुष्प, परागण और निषेचन ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Watch pollen land on the stigma, grow a pollen tube down the style, and fertilise the ovule to form a seed!"
        ),
        short_desc_hi=(
            "देखें कि परागकण वर्तिकाग्र पर गिरकर पराग नलिका द्वारा बीजांड को कैसे निषेचित करता है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Stamen (Anther + Filament) is the male part producing pollen. Pistil/Carpel (Stigma + Style + "
            "Ovary) is the female part. After Pollination, a pollen tube grows down the style into the ovary where male "
            "and female gametes fuse (Fertilisation). The Ovule becomes the Seed, and the Ovary becomes the Fruit!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: पुंकेसर नर भाग है जो परागकण बनाता है, और स्त्रीकेसर मादा भाग है। परागण के बाद पराग नलिका अंडाशय तक जाती है। निषेचन के बाद बीजांड बीज और अंडाशय फल बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="fert_stage", label_en="Stage (0=Flower Parts, 1=Pollination, 2=Pollen Tube, 3=Seed & Fruit)", label_hi="निषेचन चरण (NEEDS REVIEW)", unit="stage", min_value=0, max_value=3, step=1, default_value=2),
        ],
        parts=[
            VisualPart(id="stamen", label_en="Stamen (Anther + Filament)", label_hi="पुंकेसर (परागकोश + तंतु) (NEEDS REVIEW)", description_en="Male reproductive part that produces pollen grains.", description_hi="नर जनन भाग जो परागकण बनाता है। (NEEDS REVIEW)", anchor={"x": 280, "y": 135}),
            VisualPart(id="stigma_style", label_en="Stigma & Style", label_hi="वर्तिकाग्र और वर्तिका (NEEDS REVIEW)", description_en="Sticky top receives pollen; pollen tube grows down the style.", description_hi="वर्तिकाग्र परागकण ग्रहण करता है और पराग नलिका वर्तिका से नीचे जाती है। (NEEDS REVIEW)", anchor={"x": 500, "y": 120}),
            VisualPart(id="ovary_ovule", label_en="Ovary & Ovule", label_hi="अंडाशय और बीजांड (NEEDS REVIEW)", description_en="Ovule turns into Seed; Ovary swells into Fruit after fertilisation.", description_hi="निषेचन के बाद बीजांड बीज और अंडाशय फल बनता है। (NEEDS REVIEW)", anchor={"x": 500, "y": 255}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Pollination", title_hi="1. परागण (NEEDS REVIEW)", narration_en="Pollen moves from Anther to Stigma (self or cross pollination).", narration_hi="परागकोश से परागकण वर्तिकाग्र पर पहुँचते हैं। (NEEDS REVIEW)", highlight_part_ids=["stamen", "stigma_style"]),
            VisualStep(id="step-2", order=2, title_en="2. Fertilisation -> Seed & Fruit", title_hi="2. निषेचन -> बीज और फल (NEEDS REVIEW)", narration_en="Pollen tube delivers male gamete to the ovule. Ovule -> Seed, Ovary -> Fruit!", narration_hi="पराग नलिका नर युग्मक को बीजांड तक ले जाती है। बीजांड बीज और अंडाशय फल बनता है। (NEEDS REVIEW)", highlight_part_ids=["ovary_ovule"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 7)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch8-mendel-crosses",
        type="computed",
        chapter_code="CH08",
        title_en="Mendel's Crosses (Punnett Square) ★",
        title_hi="मेंडल के संकरण (पनेट वर्ग) ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Cross Tall (T) and Dwarf (t) pea plants to build a live Punnett square and see the 3:1 F2 ratio!"
        ),
        short_desc_hi=(
            "लंबे (T) और बौने (t) मटर के पौधों का संकरण कर पनेट वर्ग और 3:1 अनुपात देखें! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: When Mendel crossed pure Tall (TT) and pure Dwarf (tt), ALL F1 plants were Tall (Tt). "
            "When F1 plants self-pollinated (Tt x Tt), F2 produced 3 Tall (TT, Tt, Tt) : 1 Dwarf (tt) phenotype ratio "
            "and 1:2:1 genotype ratio!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: शुद्ध लंबे (TT) और शुद्ध बौने (tt) से F1 में सभी लंबे (Tt) पौधे मिले। F1 के स्व-परागण (Tt x Tt) से F2 में 3 लंबे : 1 बौना अनुपात मिला! (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="p1_type", label_en="Parent 1 (0=TT, 1=Tt, 2=tt)", label_hi="जनक 1 (NEEDS REVIEW)", unit="genotype", min_value=0, max_value=2, step=1, default_value=1),
            VisualParameter(id="p2_type", label_en="Parent 2 (0=TT, 1=Tt, 2=tt)", label_hi="जनक 2 (NEEDS REVIEW)", unit="genotype", min_value=0, max_value=2, step=1, default_value=1),
        ],
        parts=[
            VisualPart(id="punnett_grid", label_en="2×2 Punnett Square", label_hi="2×2 पनेट वर्ग (NEEDS REVIEW)", description_en="Shows all 4 possible gamete combinations from Parent 1 and Parent 2.", description_hi="दोनों जनकों के युग्मकों के सभी 4 संभावित संयोजन दिखाता है। (NEEDS REVIEW)", anchor={"x": 330, "y": 185}),
            VisualPart(id="ratio_panel", label_en="Phenotype & Genotype Ratios", label_hi="लक्षणप्ररूप और जीनप्ररूप अनुपात (NEEDS REVIEW)", description_en="Counts Tall vs Dwarf plants and TT : Tt : tt genotypes.", description_hi="लंबे बनाम बौने पौधों और TT : Tt : tt की गिनती करता है। (NEEDS REVIEW)", anchor={"x": 760, "y": 185}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. F1 Generation (TT × tt)", title_hi="1. F1 पीढ़ी (TT × tt) (NEEDS REVIEW)", narration_en="Set Parent 1 = TT and Parent 2 = tt: 100% of offspring are Tt (Tall)!", narration_hi="TT × tt करने पर 100% संतान Tt (लंबी) होती है। (NEEDS REVIEW)", highlight_part_ids=["punnett_grid"]),
            VisualStep(id="step-2", order=2, title_en="2. F2 Generation (Tt × Tt)", title_hi="2. F2 पीढ़ी (Tt × Tt) (NEEDS REVIEW)", narration_en="Set both parents to Tt: see 3 Tall : 1 Dwarf (75% Tall, 25% Dwarf)!", narration_hi="दोनों जनक Tt रखने पर 3 लंबा : 1 बौना अनुपात दिखता है। (NEEDS REVIEW)", highlight_part_ids=["ratio_panel"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 8)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch8-dominant-recessive",
        type="computed",
        chapter_code="CH08",
        title_en="Dominant vs Recessive Traits ★",
        title_hi="प्रभावी बनाम अप्रभावी लक्षण ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Test allele pairs (TT, Tt, tt) to see why a single Dominant allele masks a Recessive allele!"
        ),
        short_desc_hi=(
            "युग्मविकल्पी जोड़ियाँ (TT, Tt, tt) जाँचें कि एक प्रभावी एलील अप्रभावी को कैसे छिपा देता है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Every trait has two alleles (one from each parent). A Dominant allele (capital letter T) "
            "expresses itself even if only one copy is present (TT or Tt). A Recessive allele (small letter t) shows "
            "up ONLY when both copies are recessive (tt)."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: हर लक्षण के 2 एलील होते हैं। प्रभावी एलील (T) एक कॉपी होने पर भी (TT या Tt) दिखता है, जबकि अप्रभावी (t) केवल tt होने पर ही दिखता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="allele1", label_en="Allele from Mother (1=T, 0=t)", label_hi="माँ से एलील (NEEDS REVIEW)", unit="allele", min_value=0, max_value=1, step=1, default_value=1),
            VisualParameter(id="allele2", label_en="Allele from Father (1=T, 0=t)", label_hi="पिता से एलील (NEEDS REVIEW)", unit="allele", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="allele_pair", label_en="Gene Pair (Genotype)", label_hi="जीन जोड़ी (जीनप्ररूप) (NEEDS REVIEW)", description_en="Combines one allele from Mother and one from Father.", description_hi="माँ और पिता से आए एक-एक एलील का संयोजन। (NEEDS REVIEW)", anchor={"x": 300, "y": 175}),
            VisualPart(id="expressed_trait", label_en="Expressed Trait (Phenotype)", label_hi="प्रकट लक्षण (लक्षणप्ररूप) (NEEDS REVIEW)", description_en="Shows Tall whenever at least one T is present; Dwarf only for tt.", description_hi="कम से कम एक T होने पर लंबा; केवल tt होने पर बौना। (NEEDS REVIEW)", anchor={"x": 720, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Dominant Needs 1 Copy", title_hi="1. प्रभावी के लिए 1 कॉपी काफी (NEEDS REVIEW)", narration_en="Both TT and Tt produce the Tall trait because T is dominant.", narration_hi="TT और Tt दोनों में लंबा लक्षण दिखता है क्योंकि T प्रभावी है। (NEEDS REVIEW)", highlight_part_ids=["allele_pair", "expressed_trait"]),
            VisualStep(id="step-2", order=2, title_en="2. Recessive Needs 2 Copies", title_hi="2. अप्रभावी के लिए 2 कॉपी जरूरी (NEEDS REVIEW)", narration_en="Set both alleles to t (tt) to reveal the hidden Dwarf trait.", narration_hi="दोनों एलील t रखने पर ही बौना लक्षण प्रकट होता है। (NEEDS REVIEW)", highlight_part_ids=["expressed_trait"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 8)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch8-sex-determination",
        type="computed",
        chapter_code="CH08",
        title_en="Sex Determination in Humans ★",
        title_hi="मानव में लिंग निर्धारण ★ (NEEDS REVIEW)",
        short_desc_en=(
            "See why Mother always contributes an X chromosome while Father's X or Y decides XX (girl) or XY (boy) — 50:50 chance!"
        ),
        short_desc_hi=(
            "देखें कि माँ हमेशा X गुणसूत्र देती है और पिता का X या Y तय करता है कि संतान XX (लड़की) होगी या XY (लड़का)! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Humans have 23 pairs of chromosomes. Women have XX (all eggs carry X). Men have XY "
            "(50% of sperms carry X, 50% carry Y). If an X sperm fertilises the egg -> XX (girl). If a Y sperm "
            "fertilises the egg -> XY (boy). Thus, sex is determined purely by chance via the father's chromosome!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: माँ में XX और पिता में XY गुणसूत्र होते हैं। माँ से हमेशा X मिलता है। पिता से X मिलने पर XX (लड़की) और Y मिलने पर XY (लड़का) होता है — यानी 50:50 संयोग! (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="sperm_type", label_en="Father's Sperm (0=X chromosome, 1=Y chromosome)", label_hi="पिता का शुक्राणु (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="mother_egg", label_en="Mother (XX) -> Egg (Always X)", label_hi="माँ (XX) -> अंडाणु (हमेशा X) (NEEDS REVIEW)", description_en="Every egg carries one X sex chromosome.", description_hi="प्रत्येक अंडाणु में केवल X गुणसूत्र होता है। (NEEDS REVIEW)", anchor={"x": 240, "y": 135}),
            VisualPart(id="father_sperm", label_en="Father (XY) -> Sperm (X or Y)", label_hi="पिता (XY) -> शुक्राणु (X या Y) (NEEDS REVIEW)", description_en="Half carry X and half carry Y.", description_hi="आधे शुक्राणु में X और आधे में Y गुणसूत्र होता है। (NEEDS REVIEW)", anchor={"x": 240, "y": 245}),
            VisualPart(id="zygote_result", label_en="Zygote (XX Girl / XY Boy)", label_hi="युग्मनज (XX / XY) (NEEDS REVIEW)", description_en="50% probability of XX and 50% probability of XY.", description_hi="50% XX (लड़की) और 50% XY (लड़का) होने की संभावना। (NEEDS REVIEW)", anchor={"x": 740, "y": 190}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Gamete Formation", title_hi="1. युग्मक निर्माण (NEEDS REVIEW)", narration_en="Mother makes X eggs only; Father makes 50% X sperms and 50% Y sperms.", narration_hi="माँ केवल X अंडाणु बनाती है; पिता 50% X और 50% Y शुक्राणु बनाते हैं। (NEEDS REVIEW)", highlight_part_ids=["mother_egg", "father_sperm"]),
            VisualStep(id="step-2", order=2, title_en="2. 50:50 Outcome", title_hi="2. 50:50 परिणाम (NEEDS REVIEW)", narration_en="Toggle Father's Sperm between X and Y to see XX (Girl) vs XY (Boy).", narration_hi="पिता का शुक्राणु X और Y बदलकर XX या XY परिणाम देखें। (NEEDS REVIEW)", highlight_part_ids=["zygote_result"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 8)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch13-food-chains-webs",
        type="curated",
        chapter_code="CH13",
        title_en="Food Chains & Food Webs ★",
        title_hi="आहार श्रृंखला और आहार जाल ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Explore Producers, Consumers, and Decomposers — and see what happens if one link in the ecosystem disappears!"
        ),
        short_desc_hi=(
            "उत्पादक, उपभोक्ता और अपघटक देखें — और जानें कि किसी एक कड़ी के गायब होने पर क्या होता है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: Producers (green plants) capture solar energy. Herbivores (Primary Consumers) eat plants, "
            "Carnivores (Secondary/Tertiary Consumers) eat animals, and Decomposers (bacteria/fungi) recycle dead matter "
            "back into soil nutrients. Food webs are safer than single food chains because animals have alternative food!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: उत्पादक (पौधे) सौर ऊर्जा लेते हैं। शाकाहारी उन्हें खाते हैं और मांसाहारी शाकाहारियों को। अपघटक मृत जीवों से पोषक तत्व मिट्टी में लौटाते हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="remove_frogs", label_en="Ecosystem Test (0=Balanced Web, 1=Frogs Removed)", label_hi="पारिस्थितिकी परीक्षण (NEEDS REVIEW)", unit="mode", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="producers", label_en="Producers (Plants)", label_hi="उत्पादक (हरे पौधे) (NEEDS REVIEW)", description_en="Make food using sunlight; form the base of every food chain.", description_hi="सूर्य के प्रकाश से भोजन बनाते हैं; हर श्रृंखला का आधार। (NEEDS REVIEW)", anchor={"x": 160, "y": 190}),
            VisualPart(id="consumers", label_en="Consumers (Grasshopper -> Frog -> Eagle)", label_hi="उपभोक्ता (टिड्डा -> मेंढक -> चील) (NEEDS REVIEW)", description_en="Transfer energy upward when one organism eats another.", description_hi="एक जीव दूसरे को खाकर ऊर्जा आगे बढ़ाता है। (NEEDS REVIEW)", anchor={"x": 540, "y": 190}),
            VisualPart(id="decomposers", label_en="Decomposers (Fungi & Bacteria)", label_hi="अपघटक (कवक और जीवाणु) (NEEDS REVIEW)", description_en="Break down dead organisms and return nutrients to the soil.", description_hi="मृत पदार्थों को सड़ाकर मिट्टी को उपजाऊ बनाते हैं। (NEEDS REVIEW)", anchor={"x": 500, "y": 310}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Trophic Levels", title_hi="1. पोषी स्तर (NEEDS REVIEW)", narration_en="Energy flows one way: Producers -> Herbivores -> Carnivores -> Top Carnivores.", narration_hi="ऊर्जा एक ही दिशा में बहती है: उत्पादक -> शाकाहारी -> मांसाहारी। (NEEDS REVIEW)", highlight_part_ids=["producers", "consumers"]),
            VisualStep(id="step-2", order=2, title_en="2. Ripple Effect", title_hi="2. असंतुलन का प्रभाव (NEEDS REVIEW)", narration_en="Toggle Frogs Removed to see grasshoppers explode and plants get over-eaten!", narration_hi="मेंढक हटाने पर टिड्डों की संख्या बढ़ती है और पौधे कम हो जाते हैं! (NEEDS REVIEW)", highlight_part_ids=["consumers", "decomposers"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 13)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch13-energy-flow-pyramids",
        type="computed",
        chapter_code="CH13",
        title_en="10% Energy Flow & Ecological Pyramids ★",
        title_hi="10% ऊर्जा प्रवाह नियम और पिरामिड ★ (NEEDS REVIEW)",
        short_desc_en=(
            "Set starting plant energy (e.g. 10,000 J) and see why only 10% reaches each higher trophic level!"
        ),
        short_desc_hi=(
            "पौधों की शुरुआती ऊर्जा (जैसे 10,000 J) सेट करें और देखें कि अगले स्तर पर केवल 10% ऊर्जा ही क्यों पहुँचती है! (NEEDS REVIEW)"
        ),
        long_desc_en=(
            "How it works: By Lindeman's 10% Law, only 10% of the energy at one trophic level is stored and passed to "
            "the next level; the remaining 90% is used for life processes or lost as heat. That is why food chains "
            "usually have only 3 to 4 steps!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: 10% नियम के अनुसार हर अगले पोषी स्तर पर केवल 10% ऊर्जा ही पहुँचती है और 90% ऊष्मा व जैविक क्रियाओं में खर्च हो जाती है। इसलिए आहार श्रृंखला 3-4 स्तरों तक ही सीमित रहती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="producer_energy", label_en="Producer Energy (T1)", label_hi="उत्पादक ऊर्जा (T1) (NEEDS REVIEW)", unit="J", min_value=1000, max_value=20000, step=1000, default_value=10000),
        ],
        parts=[
            VisualPart(id="t1_producers", label_en="T1: Producers (100%)", label_hi="T1: उत्पादक (100%) (NEEDS REVIEW)", description_en="Largest energy base captured from sunlight.", description_hi="सूर्य से प्राप्त सबसे बड़ा ऊर्जा आधार। (NEEDS REVIEW)", anchor={"x": 500, "y": 285}),
            VisualPart(id="t2_t3_consumers", label_en="T2 (10%) & T3 (1%)", label_hi="T2 (10%) और T3 (1%) (NEEDS REVIEW)", description_en="Each step loses 90% as heat and movement.", description_hi="हर कदम पर 90% ऊर्जा ऊष्मा में खर्च हो जाती है। (NEEDS REVIEW)", anchor={"x": 500, "y": 185}),
            VisualPart(id="t4_apex", label_en="T4: Top Consumer (0.1%)", label_hi="T4: शीर्ष उपभोक्ता (0.1%) (NEEDS REVIEW)", description_en="Very little energy remains, limiting chain length to 4-5 levels.", description_hi="बहुत कम ऊर्जा बचती है, इसलिए श्रृंखला 4-5 स्तरों से लंबी नहीं होती। (NEEDS REVIEW)", anchor={"x": 500, "y": 90}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Divide by 10 at Each Step", title_hi="1. हर स्तर पर 10 से भाग दें (NEEDS REVIEW)", narration_en="10,000 J in Plants -> 1,000 J in Deer -> 100 J in Fox -> 10 J in Lion.", narration_hi="पौधों में 10,000 J -> हिरण 1,000 J -> लोमड़ी 100 J -> शेर 10 J। (NEEDS REVIEW)", highlight_part_ids=["t1_producers", "t2_t3_consumers"]),
            VisualStep(id="step-2", order=2, title_en="2. Why Only 4-5 Levels?", title_hi="2. केवल 4-5 स्तर क्यों? (NEEDS REVIEW)", narration_en="90% loss at each step leaves almost no usable energy beyond T4!", narration_hi="हर स्तर पर 90% ऊर्जा नष्ट होने से आगे ऊर्जा नहीं बचती। (NEEDS REVIEW)", highlight_part_ids=["t4_apex"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 13)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
]
