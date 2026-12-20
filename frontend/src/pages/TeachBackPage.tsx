import { useEffect, useRef, useState } from 'react'
import { api, type Language } from '../api/client'
import {
  IconCheckCircle,
  IconGraduation,
  IconVolume,
} from '../components/ui/Icons'
import { BridgeButton, GlassCard, ProgressBar, ProgressRing } from '../components/ui/Primitives'
import { speakText } from '../voice/speech'

type SubjectKind = 'All' | 'Math' | 'Physics' | 'Chemistry' | 'Biology'

interface TeachBackTopic {
  id: string
  subject: Exclude<SubjectKind, 'All'>
  chapter: string
  examTag: string
  highYield?: boolean
  title_en: string
  title_hi: string
  prompt_en: string
  prompt_hi: string
  sample_en: string
  sample_hi: string
  rubric_points: string[]
}

const TEACH_BACK_TOPICS: TeachBackTopic[] = [
  // ── MATH (6 Very Important CBSE Class 10 Board Questions) ──
  {
    id: 'irrational_sqrt2',
    subject: 'Math',
    chapter: 'Real Numbers',
    examTag: 'CBSE 2023, 2025 • 3M',
    highYield: true,
    title_en: 'Why √2 Is Irrational (Proof by Contradiction)',
    title_hi: '√2 अपरिमेय क्यों है? (विरोधाभास प्रमाण)',
    prompt_en: 'Explain the key steps of proving √2 is irrational using co-prime integers p/q.',
    prompt_hi: 'सह-अभाज्य पूर्णांक p/q लेकर √2 को अपरिमेय सिद्ध करने के मुख्य चरण समझाएँ।',
    sample_en:
      'Assume √2 = p/q where p and q are co-prime integers (q ≠ 0). Squaring gives p² = 2q², so 2 divides p² and therefore 2 divides p. Writing p = 2k gives q² = 2k², so 2 also divides q — contradicting that p and q are co-prime; hence √2 is irrational.',
    sample_hi:
      'मान लें √2 = p/q जहाँ p और q सह-अभाज्य हैं। वर्ग करने पर p² = 2q² मिलता है, अतः 2, p को विभाजित करता है। p = 2k रखने पर 2, q को भी विभाजित करता है — यह सह-अभाज्यता का विरोधाभास है, इसलिए √2 अपरिमेय है।',
    rubric_points: [
      'Assume √2 = p/q in lowest form (p, q co-prime integers, q ≠ 0).',
      'Show 2 divides both p² and q² (hence both p and q), contradicting co-primality.',
    ],
  },
  {
    id: 'bpt_thales',
    subject: 'Math',
    chapter: 'Triangles',
    examTag: 'CBSE 2023, 2024 • 5M',
    highYield: true,
    title_en: "Basic Proportionality Theorem (Thales' Theorem)",
    title_hi: 'आधारभूत आनुपातिकता प्रमेय (थेल्स प्रमेय - BPT)',
    prompt_en: 'State BPT clearly and explain what happens when a line is drawn parallel to one side of a triangle.',
    prompt_hi: 'BPT का कथन समझाएँ कि त्रिभुज की एक भुजा के समानांतर रेखा खींचने पर अन्य दो भुजाओं का क्या होता है।',
    sample_en:
      'If a line is drawn parallel to one side of a triangle intersecting the other two sides at distinct points, it divides those two sides in the same ratio (AD/DB = AE/EC). It is proved by comparing areas of triangles with the same base DE and between the same parallels DE and BC.',
    sample_hi:
      'यदि किसी त्रिभुज की एक भुजा के समानांतर रेखा खींची जाए जो अन्य दो भुजाओं को काटती है, तो वह उन्हें समान अनुपात (AD/DB = AE/EC) में विभाजित करती है।',
    rubric_points: [
      'A line parallel to one side of a triangle divides the other two sides in the same ratio (AD/DB = AE/EC).',
      'Proof compares triangle areas sharing the same base and lying between the same parallel lines.',
    ],
  },
  {
    id: 'quadratic_discriminant',
    subject: 'Math',
    chapter: 'Quadratic Equations',
    examTag: 'CBSE 2024 • 3M',
    highYield: true,
    title_en: 'Nature of Roots Using Discriminant (b² - 4ac)',
    title_hi: 'विविक्तकर (b² - 4ac) से मूलों की प्रकृति',
    prompt_en: 'How does D = b² - 4ac determine the number and nature of roots of ax² + bx + c = 0?',
    prompt_hi: 'D = b² - 4ac से ax² + bx + c = 0 के मूलों की प्रकृति कैसे तय होती है?',
    sample_en:
      'If D = b² - 4ac > 0 there are two distinct real roots; if D = 0 there are two equal real roots (-b/2a); and if D < 0 there are no real roots because the square root of a negative number is not real.',
    sample_hi:
      'यदि D > 0 हो तो दो भिन्न वास्तविक मूल, D = 0 पर दो समान वास्तविक मूल, और D < 0 पर कोई वास्तविक मूल नहीं होता।',
    rubric_points: [
      'D > 0 gives two distinct real roots and D = 0 gives two equal real roots.',
      'D < 0 gives no real roots because √(negative) is not a real number.',
    ],
  },
  {
    id: 'linear_consistency',
    subject: 'Math',
    chapter: 'Pair of Linear Equations',
    examTag: 'CBSE 2024 • 3M',
    title_en: 'Consistent vs. Inconsistent Linear Equations',
    title_hi: 'संगत बनाम असंगत रैखिक समीकरण युग्म',
    prompt_en: 'Explain how the ratios a₁/a₂, b₁/b₂, and c₁/c₂ tell whether two lines intersect, coincide, or are parallel.',
    prompt_hi: 'अनुपात a₁/a₂, b₁/b₂ और c₁/c₂ कैसे बताते हैं कि रेखाएँ प्रतिच्छेदी, संपाती या समानांतर हैं?',
    sample_en:
      'If a₁/a₂ ≠ b₁/b₂, the lines intersect at a unique solution (consistent). If a₁/a₂ = b₁/b₂ = c₁/c₂, they coincide with infinitely many solutions (consistent). If a₁/a₂ = b₁/b₂ ≠ c₁/c₂, they are parallel with no solution (inconsistent).',
    sample_hi:
      'a₁/a₂ ≠ b₁/b₂ पर अद्वितीय हल (प्रतिच्छेदी), तीनों बराबर होने पर अपरिमित हल (संपाती), और a₁/a₂ = b₁/b₂ ≠ c₁/c₂ पर कोई हल नहीं (समानांतर, असंगत)।',
    rubric_points: [
      'a₁/a₂ ≠ b₁/b₂ gives intersecting lines (unique solution, consistent); all three equal gives coincident lines (infinite solutions).',
      'a₁/a₂ = b₁/b₂ ≠ c₁/c₂ gives parallel lines (no solution, inconsistent).',
    ],
  },
  {
    id: 'identity_2ab',
    subject: 'Math',
    chapter: 'Algebraic Identities',
    examTag: 'Board Trap • 2M',
    title_en: 'Why (a + b)² ≠ a² + b²',
    title_hi: '(a + b)² ≠ a² + b² क्यों होता है?',
    prompt_en: 'Explain to a friend in 1–2 sentences why (a + b)² has an extra +2ab term.',
    prompt_hi: 'अपने दोस्त को 1–2 वाक्यों में समझाएँ कि (a + b)² में +2ab क्यों आता है।',
    sample_en:
      'Because (a + b)² means (a + b) multiplied by (a + b), which expands to a² + ab + ba + b², giving two middle ab terms that combine into a² + 2ab + b².',
    sample_hi:
      'क्योंकि (a + b)² का अर्थ (a + b) × (a + b) है, जिससे a² + ab + ba + b² मिलता है और बीच में +2ab जुड़ता है।',
    rubric_points: [
      '(a + b)² means multiplying (a + b) by itself, not squaring each term separately.',
      'Expanding gives four products: a², ab, ba, and b², combining to a² + 2ab + b².',
    ],
  },
  {
    id: 'sign_flip',
    subject: 'Math',
    chapter: 'Linear Equations',
    examTag: 'Board Trap • 2M',
    title_en: 'Why Signs Flip Across "="',
    title_hi: '"=" के दूसरी तरफ जाने पर चिह्न क्यों बदलता है?',
    prompt_en: 'Why does x - 5 = 12 become x = 12 + 5? Explain using the balance-scale idea.',
    prompt_hi: 'x - 5 = 12 से x = 12 + 5 कैसे बनता है? तराज़ू के उदाहरण से समझाएँ।',
    sample_en:
      'An equation is like a balanced scale, so to cancel -5 on the left we add +5 to both sides, keeping both sides equal and giving x = 12 + 5.',
    sample_hi:
      'समीकरण तराज़ू जैसा है, इसलिए बाईं ओर से -5 हटाने के लिए दोनों पक्षों में +5 जोड़ते हैं जिससे x = 12 + 5 मिलता है।',
    rubric_points: [
      'Both sides of an equation must stay equal like a balanced scale.',
      'Applying the inverse operation (+5 to both sides) cancels -5 on the left.',
    ],
  },

  // ── PHYSICS (6 Very Important CBSE Class 10 Board Questions) ──
  {
    id: 'myopia_hypermetropia',
    subject: 'Physics',
    chapter: 'Human Eye & Colourful World',
    examTag: 'CBSE 2024 • 3M',
    highYield: true,
    title_en: 'Myopia vs. Hypermetropia & Lens Correction',
    title_hi: 'निकट-दृष्टि व दूर-दृष्टि दोष और लेंस सुधार',
    prompt_en: 'Explain the cause of myopia and hypermetropia and which lens corrects each defect.',
    prompt_hi: 'निकट-दृष्टि (Myopia) और दूर-दृष्टि (Hypermetropia) का कारण और सुधार लेंस समझाएँ।',
    sample_en:
      'In myopia (near-sightedness), distant images form in front of the retina due to high converging power or an elongated eyeball, corrected by a concave (diverging) lens. In hypermetropia (far-sightedness), nearby images form behind the retina due to a short eyeball or weak lens, corrected by a convex (converging) lens.',
    sample_hi:
      'निकट-दृष्टि दोष में प्रतिबिंब रेटिना के आगे बनता है जिसे अवतल लेंस से ठीक करते हैं; दूर-दृष्टि दोष में प्रतिबिंब रेटिना के पीछे बनता है जिसे उत्तल लेंस से ठीक करते हैं।',
    rubric_points: [
      'Myopia: image forms in front of retina (elongated eyeball/excessive curvature), corrected using a concave lens.',
      'Hypermetropia: image forms behind retina (short eyeball/long focal length), corrected using a convex lens.',
    ],
  },
  {
    id: 'prism_vibgyor',
    subject: 'Physics',
    chapter: 'Human Eye & Colourful World',
    examTag: 'CBSE 2023 • 3M',
    highYield: true,
    title_en: 'Why Violet Bends More Than Red in a Prism',
    title_hi: 'प्रिज़्म में बैंगनी रंग लाल से ज़्यादा क्यों मुड़ता है?',
    prompt_en: 'Explain why white light splits into VIBGYOR inside a glass prism.',
    prompt_hi: 'समझाएँ कि काँच के प्रिज़्म में श्वेत प्रकाश VIBGYOR में क्यों बंटता है।',
    sample_en:
      'White light has 7 colours with different wavelengths; violet has the shortest wavelength so it slows down and bends the most in glass, while red has the longest wavelength and bends the least.',
    sample_hi:
      'श्वेत प्रकाश में 7 रंग होते हैं; बैंगनी की तरंगदैर्घ्य सबसे छोटी होती है इसलिए वह काँच में सबसे ज़्यादा मुड़ता है और लाल सबसे कम।',
    rubric_points: [
      'Different colours of light have different wavelengths and speeds in glass.',
      'Violet has the shortest wavelength and bends most; red has the longest wavelength and bends least.',
    ],
  },
  {
    id: 'ohms_law',
    subject: 'Physics',
    chapter: 'Electricity',
    examTag: 'CBSE 2024 • 3M',
    highYield: true,
    title_en: "Ohm's Law (V = IR) & Factors of Resistance",
    title_hi: 'ओम का नियम (V = IR) व प्रतिरोध के कारक',
    prompt_en: 'State Ohm’s Law and explain how length and cross-sectional area affect a wire’s resistance.',
    prompt_hi: 'ओम का नियम बताएँ और समझाएँ कि तार की लंबाई व क्षेत्रफल प्रतिरोध को कैसे बदलते हैं।',
    sample_en:
      'At constant temperature, current I is directly proportional to potential difference V (V = IR). Resistance R = ρL/A increases with wire length L, decreases as cross-sectional area A increases, and depends on the material’s resistivity ρ.',
    sample_hi:
      'स्थिर तापमान पर धारा विभवांतर के अनुक्रमानुपाती होती है (V = IR)। प्रतिरोध R = ρL/A लंबाई बढ़ने पर बढ़ता है और क्षेत्रफल बढ़ने पर घटता है।',
    rubric_points: [
      'At constant temperature, V ∝ I (V = IR).',
      'Resistance R = ρL/A is directly proportional to length L and inversely proportional to cross-sectional area A.',
    ],
  },
  {
    id: 'series_vs_parallel',
    subject: 'Physics',
    chapter: 'Electricity',
    examTag: 'CBSE 2023, 2024 • 3M',
    title_en: 'Why Homes Use Parallel Circuits',
    title_hi: 'घरों में समानांतर (Parallel) परिपथ क्यों होते हैं?',
    prompt_en: 'Give two clear reasons why household appliances are connected in parallel instead of series.',
    prompt_hi: 'दो कारण बताएँ कि घरेलू उपकरणों को श्रेणीक्रम के बजाय समानांतर क्रम में क्यों जोड़ा जाता है।',
    sample_en:
      'In a parallel circuit every appliance gets the full 220V supply and has its own independent switch, so if one bulb fuses the other appliances keep working.',
    sample_hi:
      'समानांतर परिपथ में हर उपकरण को पूरा 220V मिलता है और एक बल्ब खराब होने पर बाकी उपकरण चलते रहते हैं।',
    rubric_points: [
      'Each appliance receives the full supply voltage and can be switched independently.',
      'If one appliance fails or is turned off, other branches continue working.',
    ],
  },
  {
    id: 'flemings_left_hand',
    subject: 'Physics',
    chapter: 'Magnetic Effects of Current',
    examTag: 'CBSE 2023 • 3M',
    title_en: "Fleming's Left-Hand Rule (Motor Principle)",
    title_hi: 'फ्लेमिंग का वाम-हस्त नियम (बल की दिशा)',
    prompt_en: 'State Fleming’s Left-Hand Rule and explain what each finger represents for a current-carrying conductor.',
    prompt_hi: 'फ्लेमिंग का वाम-हस्त नियम समझाएँ और बताएँ कि अँगूठा, तर्जनी और मध्यमा क्या दर्शाते हैं।',
    sample_en:
      'Stretch the thumb, forefinger, and middle finger of your left hand mutually perpendicular to each other: the forefinger points in the direction of the Magnetic Field, the middle finger points in the direction of Current, and the thumb gives the direction of Force (motion) on the conductor.',
    sample_hi:
      'बाएँ हाथ के अँगूठे, तर्जनी और मध्यमा को परस्पर लंबवत फैलाएँ: तर्जनी चुंबकीय क्षेत्र, मध्यमा विद्युत धारा, और अँगूठा चालक पर लगने वाले बल (गति) की दिशा बताता है।',
    rubric_points: [
      'Thumb, forefinger, and middle finger of the left hand are held mutually perpendicular.',
      'Forefinger = Magnetic Field, Middle finger = Current, Thumb = Force/Motion on conductor.',
    ],
  },
  {
    id: 'tyndall_scattering',
    subject: 'Physics',
    chapter: 'Human Eye & Colourful World',
    examTag: 'CBSE 2022, 2024 • 3M',
    title_en: 'Why the Sky Is Blue & Sunrise Is Reddish',
    title_hi: 'आकाश नीला और सूर्योदय लाल क्यों दिखता है?',
    prompt_en: 'Use scattering of light to explain why the clear sky looks blue during the day.',
    prompt_hi: 'प्रकाश के प्रकीर्णन से समझाएँ कि दिन में स्वच्छ आकाश नीला क्यों दिखता है।',
    sample_en:
      'Fine air molecules in the atmosphere are smaller than the wavelength of visible light, so they scatter shorter-wavelength blue light much more strongly than red light in all directions, making the sky appear blue.',
    sample_hi:
      'वायुमंडल के सूक्ष्म कण छोटी तरंगदैर्घ्य वाले नीले प्रकाश का लाल की तुलना में अधिक प्रकीर्णन करते हैं, इसलिए आकाश नीला दिखाई देता है।',
    rubric_points: [
      'Fine atmospheric particles scatter shorter wavelengths (blue) much more strongly than longer wavelengths (red).',
      'Scattered blue light enters our eyes from all directions, making the sky appear blue.',
    ],
  },

  // ── CHEMISTRY (6 Very Important CBSE Class 10 Board Questions) ──
  {
    id: 'carbon_covalent',
    subject: 'Chemistry',
    chapter: 'Carbon and its Compounds',
    examTag: 'CBSE 2023, 2024 • 3M',
    highYield: true,
    title_en: 'Why Carbon Forms Covalent Bonds (Tetravalency)',
    title_hi: 'कार्बन सहसंयोजक आबंध क्यों बनाता है?',
    prompt_en: 'Explain why carbon (atomic number 6) neither forms C⁴⁺ nor C⁴⁻ ions, and instead shares electrons.',
    prompt_hi: 'समझाएँ कि कार्बन C⁴⁺ या C⁴⁻ आयन क्यों नहीं बनाता और इलेक्ट्रॉनों की साझेदारी क्यों करता है।',
    sample_en:
      'Carbon has 4 valence electrons. Gaining 4 electrons to form C⁴⁻ is unstable because 6 protons cannot hold 10 electrons; losing 4 electrons to form C⁴⁺ requires huge energy. So carbon shares 4 electrons to form strong covalent bonds and shows catenation.',
    sample_hi:
      'कार्बन के बाह्य कोश में 4 इलेक्ट्रॉन हैं। C⁴⁻ बनाना कठिन है (6 प्रोटॉन 10 इलेक्ट्रॉन नहीं संभाल सकते) और C⁴⁺ के लिए अत्यधिक ऊर्जा चाहिए, इसलिए यह साझेदारी कर सहसंयोजक आबंध बनाता है।',
    rubric_points: [
      'Forming C⁴⁻ is difficult for 6 protons to hold 10 electrons; forming C⁴⁺ requires too much energy.',
      'Therefore carbon shares its 4 valence electrons to achieve noble gas configuration via covalent bonds.',
    ],
  },
  {
    id: 'soap_micelle',
    subject: 'Chemistry',
    chapter: 'Carbon and its Compounds',
    examTag: 'CBSE 2024 • 3M',
    highYield: true,
    title_en: 'Cleansing Action of Soap (Micelle Formation)',
    title_hi: 'साबुन की सफाई प्रक्रिया (मिसेल निर्माण)',
    prompt_en: 'Explain how soap molecules form micelles to lift oily dirt from clothes.',
    prompt_hi: 'समझाएँ कि साबुन के अणु मिसेल बनाकर कपड़ों से तेल व मैल कैसे हटाते हैं।',
    sample_en:
      'Each soap molecule has a hydrophobic hydrocarbon tail (attracted to oil) and a hydrophilic ionic head (attracted to water). In water they cluster into spherical micelles with oily dirt trapped inside the hydrophobic core and ionic heads facing outward, so rinsing washes the emulsion away.',
    sample_hi:
      'साबुन के अणु में जलविरागी पूँछ (तेल से जुड़ती है) और जलरागी सिरा (जल से जुड़ता है) होता है। ये मिसेल बनाकर तेल को केंद्र में फँसा लेते हैं और पानी से धुल जाते हैं।',
    rubric_points: [
      'Soap has a hydrophobic hydrocarbon tail (attaches to oil/grease) and a hydrophilic ionic head (faces water).',
      'Molecules form spherical micelles trapping oil in the centre, which forms an emulsion and rinses away.',
    ],
  },
  {
    id: 'redox_reaction',
    subject: 'Chemistry',
    chapter: 'Chemical Reactions',
    examTag: 'CBSE 2023 • 3M',
    title_en: 'Oxidation vs. Reduction (Redox Reactions)',
    title_hi: 'उपचयन (Oxidation) बनाम अपचयन (Reduction)',
    prompt_en: 'How can you spot oxidation and reduction happening together in a chemical reaction?',
    prompt_hi: 'रासायनिक अभिक्रिया में उपचयन और अपचयन की पहचान कैसे करते हैं?',
    sample_en:
      'Oxidation is the gain of oxygen or loss of hydrogen/electrons, while reduction is the loss of oxygen or gain of hydrogen/electrons; in a redox reaction one substance is oxidized while another is reduced simultaneously.',
    sample_hi:
      'ऑक्सीजन जुड़ना या हाइड्रोजन निकलना उपचयन है, और ऑक्सीजन निकलना या हाइड्रोजन जुड़ना अपचयन है; रेडॉक्स में दोनों साथ होते हैं।',
    rubric_points: [
      'Oxidation is gain of oxygen (or loss of hydrogen/electrons).',
      'Reduction is loss of oxygen (or gain of hydrogen/electrons), occurring together in redox.',
    ],
  },
  {
    id: 'displacement_fe_cuso4',
    subject: 'Chemistry',
    chapter: 'Metals & Non-Metals',
    examTag: 'CBSE 2024 • 3M',
    title_en: 'Why Iron Nail Turns Blue CuSO₄ Green',
    title_hi: 'लोहे की कील नीले CuSO₄ को हरा क्यों कर देती है?',
    prompt_en: 'Explain the colour change when an iron nail is dipped in blue copper sulphate solution.',
    prompt_hi: 'नीले कॉपर सल्फेट विलयन में लोहे की कील डालने पर रंग क्यों बदलता है?',
    sample_en:
      'Iron is more reactive than copper in the reactivity series, so it displaces copper from blue CuSO₄ solution (Fe + CuSO₄ → FeSO₄ + Cu), forming light-green ferrous sulphate solution and a reddish-brown copper coating on the nail.',
    sample_hi:
      'लोहा ताँबे से अधिक अभिक्रियाशील है, इसलिए यह CuSO₄ से ताँबे को विस्थापित कर हल्का हरा FeSO₄ विलयन और कील पर भूरा ताँबा जमा देता है।',
    rubric_points: [
      'Iron is more reactive than copper and displaces copper from CuSO₄ (Fe + CuSO₄ → FeSO₄ + Cu).',
      'Blue solution turns pale green (FeSO₄) and reddish-brown copper deposits on the iron nail.',
    ],
  },
  {
    id: 'ph_neutralisation',
    subject: 'Chemistry',
    chapter: 'Acids, Bases & Salts',
    examTag: 'CBSE 2022 • 2M',
    title_en: 'Acid + Base Neutralisation (H⁺ & OH⁻)',
    title_hi: 'अम्ल + क्षारक उदासीनीकरण (Neutralisation)',
    prompt_en: 'Explain what happens to H⁺ and OH⁻ ions when an acid reacts with a base.',
    prompt_hi: 'अम्ल और क्षारक की अभिक्रिया में H⁺ और OH⁻ आयनों का क्या होता है?',
    sample_en:
      'When an acid and base react, H⁺ ions from the acid combine with OH⁻ ions from the base to form neutral water (H₂O) along with a salt, bringing the pH close to 7.',
    sample_hi:
      'अम्ल के H⁺ आयन और क्षारक के OH⁻ आयन मिलकर उदासीन जल (H₂O) और लवण बनाते हैं, जिससे pH लगभग 7 हो जाता है।',
    rubric_points: [
      'Acid supplies H⁺ ions and base supplies OH⁻ ions.',
      'They combine to form water (H₂O) and a salt, neutralizing the solution near pH 7.',
    ],
  },
  {
    id: 'pop_moisture',
    subject: 'Chemistry',
    chapter: 'Acids, Bases & Salts',
    examTag: 'CBSE 2023 • 2M',
    title_en: 'Why Plaster of Paris Is Stored Moisture-Proof',
    title_hi: 'प्लास्टर ऑफ़ पेरिस को नमी-रोधी बर्तन में क्यों रखते हैं?',
    prompt_en: 'Explain what happens chemically if Plaster of Paris (CaSO₄·½H₂O) absorbs moisture.',
    prompt_hi: 'नमी के संपर्क में आने पर प्लास्टर ऑफ़ पेरिस (CaSO₄·½H₂O) में क्या रासायनिक परिवर्तन होता है?',
    sample_en:
      'Plaster of Paris (CaSO₄·½H₂O) reacts with moisture/water (1½H₂O) and sets into a hard solid mass called Gypsum (CaSO₄·2H₂O), making it useless for moulding or casts.',
    sample_hi:
      'प्लास्टर ऑफ़ पेरिस नमी/जल से अभिक्रिया करके कठोर जिप्सम (CaSO₄·2H₂O) में बदल जाता है, इसलिए इसे नमी-रोधी बर्तन में रखा जाता है।',
    rubric_points: [
      'Plaster of Paris (CaSO₄·½H₂O) absorbs water to form hard solid Gypsum (CaSO₄·2H₂O).',
      'Once set into gypsum, it loses its moulding property, so moisture-proof storage is essential.',
    ],
  },

  // ── BIOLOGY (6 Very Important CBSE Class 10 Board Questions) ──
  {
    id: 'pulmonary_exception',
    subject: 'Biology',
    chapter: 'Life Processes',
    examTag: 'CBSE 2023, 2024 • 5M',
    highYield: true,
    title_en: 'Double Circulation & Pulmonary Artery Exception',
    title_hi: 'दोहरा परिसंचरण व फुफ्फुसीय धमनी का अपवाद',
    prompt_en: 'Why do humans need double circulation, and why does the pulmonary artery carry deoxygenated blood?',
    prompt_hi: 'मनुष्यों में दोहरा परिसंचरण क्यों आवश्यक है, और फुफ्फुसीय धमनी अशुद्ध रक्त क्यों ले जाती है?',
    sample_en:
      'Double circulation keeps oxygenated and deoxygenated blood completely separate so warm-blooded humans get efficient oxygen supply for high energy needs. Arteries carry blood away from the heart, so the pulmonary artery pumps deoxygenated blood from the right ventricle to the lungs.',
    sample_hi:
      'दोहरा परिसंचरण शुद्ध व अशुद्ध रक्त को अलग रखता है ताकि अधिक ऊर्जा मिले। धमनियाँ हृदय से बाहर रक्त ले जाती हैं, इसलिए फुफ्फुसीय धमनी अशुद्ध रक्त फेफड़ों तक ले जाती है।',
    rubric_points: [
      'Separating oxygenated and deoxygenated blood ensures high-efficiency oxygen supply for high energy/body temperature.',
      'Arteries carry blood away from the heart — pulmonary artery takes deoxygenated blood from right ventricle to lungs.',
    ],
  },
  {
    id: 'mendel_sex_determination',
    subject: 'Biology',
    chapter: 'Heredity',
    examTag: 'CBSE 2024 • 3M',
    highYield: true,
    title_en: 'Sex Determination in Humans (XX vs. XY)',
    title_hi: 'मनुष्यों में लिंग निर्धारण (XX बनाम XY)',
    prompt_en: 'Explain why the father’s chromosome (X or Y) determines the sex of a child with a 50–50 chance.',
    prompt_hi: 'समझाएँ कि बच्चे का लिंग पिता के गुणसूत्र (X या Y) से 50–50 संभावना के साथ कैसे तय होता है।',
    sample_en:
      'Mothers have XX chromosomes and always pass an X chromosome. Fathers have XY chromosomes and pass either X or Y with equal 50% probability: X + X produces a girl (XX) and X + Y produces a boy (XY).',
    sample_hi:
      'माँ (XX) हमेशा X गुणसूत्र देती है, जबकि पिता (XY) समान संभावना से X या Y देते हैं: X+X से लड़की और X+Y से लड़का होता है।',
    rubric_points: [
      'Mother (XX) always contributes an X chromosome; father (XY) contributes either X or Y.',
      'XX forms a female child and XY forms a male child with an equal 50% probability.',
    ],
  },
  {
    id: 'photosynthesis_events',
    subject: 'Biology',
    chapter: 'Life Processes',
    examTag: 'CBSE 2024 • 3M',
    title_en: '3 Main Events of Photosynthesis & Stomata',
    title_hi: 'प्रकाश संश्लेषण के 3 मुख्य चरण व रंध्र',
    prompt_en: 'List the three key events that happen during photosynthesis in green leaves.',
    prompt_hi: 'हरी पत्तियों में प्रकाश संश्लेषण के दौरान होने वाली तीन मुख्य घटनाएँ समझाएँ।',
    sample_en:
      'First, chlorophyll absorbs light energy. Second, light energy is converted to chemical energy and water molecules split into hydrogen and oxygen. Third, carbon dioxide is reduced to carbohydrates (glucose).',
    sample_hi:
      'पहला: क्लोरोफिल प्रकाश ऊर्जा अवशोषित करता है। दूसरा: प्रकाश ऊर्जा रासायनिक ऊर्जा में बदलती है व जल टूटता है। तीसरा: CO₂ का कार्बोहाइड्रेट में अपचयन होता है।',
    rubric_points: [
      'Absorption of light energy by chlorophyll and conversion to chemical energy with splitting of water.',
      'Reduction of carbon dioxide (CO₂) into carbohydrates (glucose).',
    ],
  },
  {
    id: 'nephron_urine',
    subject: 'Biology',
    chapter: 'Life Processes',
    examTag: 'CBSE 2023 • 5M',
    title_en: 'How a Nephron Filters Blood & Reabsorbs',
    title_hi: 'नेफ्रॉन रक्त को कैसे छानता व पुनः अवशोषित करता है?',
    prompt_en: 'Explain the role of Bowman’s capsule and tubular selective reabsorption in urine formation.',
    prompt_hi: 'मूत्र निर्माण में बोमन संपुट और चयनात्मक पुनः अवशोषण की भूमिका समझाएँ।',
    sample_en:
      'Blood is filtered under pressure in the glomerulus inside Bowman’s capsule, removing nitrogenous wastes like urea. As filtrate flows through the coiled tubule, useful substances like glucose, amino acids, salts, and excess water are selectively reabsorbed back into the blood.',
    sample_hi:
      'बोमन संपुट के केशिकागुच्छ में रक्त छनता है जिससे यूरिया अलग होता है, और नलिका में ग्लूकोज, अमीनो अम्ल व आवश्यक जल का पुनः अवशोषण होता है।',
    rubric_points: [
      'Glomerulus in Bowman’s capsule filters blood to remove nitrogenous waste (urea).',
      'Tubule selectively reabsorbs useful glucose, amino acids, salts, and water back into blood.',
    ],
  },
  {
    id: 'reflex_arc',
    subject: 'Biology',
    chapter: 'Control & Coordination',
    examTag: 'CBSE 2023 • 3M',
    title_en: 'Why Reflex Actions Use the Spinal Cord',
    title_hi: 'प्रतिवर्ती क्रिया (Reflex) मेरुरज्जु से क्यों होती है?',
    prompt_en: 'Why does pulling your hand away from a hot object happen via the spinal cord before the brain thinks?',
    prompt_hi: 'गर्म वस्तु से हाथ हटाना मस्तिष्क के सोचने से पहले मेरुरज्जु द्वारा क्यों होता है?',
    sample_en:
      'Reflex arcs route the sensory signal through the spinal cord directly to motor neurons so the muscles pull the hand away in milliseconds to prevent injury, while the brain is informed right after.',
    sample_hi:
      'प्रतिवर्ती चाप संवेदी संकेत को सीधे मेरुरज्जु से प्रेरक तंत्रिका तक भेजता है ताकि चोट से बचने के लिए हाथ मिलीसेकंड में हट जाए।',
    rubric_points: [
      'The reflex arc routes sensory neuron → spinal cord → motor neuron for an instant response.',
      'Bypassing conscious brain thinking saves crucial milliseconds to prevent tissue injury.',
    ],
  },
  {
    id: 'ten_percent_energy',
    subject: 'Biology',
    chapter: 'Our Environment',
    examTag: 'CBSE 2023, 2024 • 3M',
    highYield: true,
    title_en: '10% Energy Law & Short Food Chains',
    title_hi: '10% ऊर्जा नियम व छोटी खाद्य श्रृंखलाएँ',
    prompt_en: 'Explain the 10% energy flow law and why food chains rarely have more than 3–4 trophic levels.',
    prompt_hi: '10% ऊर्जा नियम समझाएँ और बताएँ कि खाद्य श्रृंखला में 3–4 से अधिक पोषी स्तर क्यों नहीं होते।',
    sample_en:
      'Only about 10% of the energy at one trophic level is transferred to the next level, while ~90% is lost as heat and life processes. After 3–4 trophic levels, very little usable energy remains to support another level.',
    sample_hi:
      'एक पोषी स्तर से अगले स्तर तक केवल लगभग 10% ऊर्जा पहुँचती है और 90% ऊष्मा व जैविक क्रियाओं में खर्च हो जाती है, इसलिए 3–4 स्तरों के बाद बहुत कम ऊर्जा बचती है।',
    rubric_points: [
      'Only ~10% of energy passes from one trophic level to the next; ~90% is lost as heat/metabolism.',
      'Because energy drops sharply at each step, very little usable energy remains beyond 3–4 trophic levels.',
    ],
  },
]

interface TeachBackResult {
  score: number
  verdict: 'mastered' | 'almost' | 'keep_going'
  nailed: string
  missing_link: string
  pro_summary: string
  engine: string
}

interface SavedTeachBackEntry {
  topicId: string
  topicTitle: string
  score: number
  verdict: TeachBackResult['verdict']
  timestamp: string
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((ev: { results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((ev: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

const HISTORY_KEY_PREFIX = 'bridge_teachback_history_v1:'

function localFallbackEvaluate(
  topicTitle: string,
  rubricPoints: string[],
  explanation: string,
  lang: Language,
): TeachBackResult {
  const text = explanation.toLowerCase()
  const matched: string[] = []
  const missed: string[] = []
  for (const pt of rubricPoints) {
    const kws = pt
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9²⁺⁻]/g, ''))
      .filter((w) => w.length > 3)
    if (kws.some((kw) => text.includes(kw))) {
      matched.push(pt)
    } else {
      missed.push(pt)
    }
  }
  const ratio = matched.length / Math.max(1, rubricPoints.length)
  const wordBonus = text.split(/\s+/).length >= 8 ? 15 : 5
  const score = Math.min(96, Math.max(30, Math.round(ratio * 82) + wordBonus))
  const verdict: TeachBackResult['verdict'] =
    score >= 80 ? 'mastered' : score >= 55 ? 'almost' : 'keep_going'

  if (lang === 'hi') {
    return {
      score,
      verdict,
      nailed: matched[0]
        ? `बढ़िया! आपने मुख्य विचार पकड़ा: ${matched[0]}`
        : 'आपने अपने शब्दों में समझाने की अच्छी शुरुआत की!',
      missing_link: missed[0]
        ? `और पक्का करने के लिए यह बिंदु जोड़ें: ${missed[0]}`
        : 'आपने सभी मुख्य CBSE बिंदु कवर कर लिए हैं!',
      pro_summary: `सार (${topicTitle}): ${rubricPoints.slice(0, 2).join(' ')}`,
      engine: 'instant-local-rubric',
    }
  }
  return {
    score,
    verdict,
    nailed: matched[0]
      ? `Great intuition! You clearly captured: ${matched[0]}`
      : 'Good start explaining this concept in your own words!',
    missing_link: missed[0]
      ? `To make it 100% board-ready, also include: ${missed[0]}`
      : 'You hit every key CBSE rubric point cleanly!',
    pro_summary: `Board-Ready Summary: ${rubricPoints.slice(0, 2).join(' ')}`,
    engine: 'instant-local-rubric',
  }
}

export function TeachBackPage({
  studentId,
  lang,
  onAnnounce,
}: {
  studentId: string
  lang: Language
  onAnnounce: (msg: string) => void
}) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectKind>('All')
  const [selectedId, setSelectedId] = useState<string>(TEACH_BACK_TOPICS[0].id)
  const [customMode, setCustomMode] = useState(false)
  const [customTopic, setCustomTopic] = useState('')
  const [explanation, setExplanation] = useState('')
  const [interimVoice, setInterimVoice] = useState('')
  const [listening, setListening] = useState(false)
  const [micError, setMicError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TeachBackResult | null>(null)
  const [history, setHistory] = useState<SavedTeachBackEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(`${HISTORY_KEY_PREFIX}${studentId || 'guest'}`)
      return raw ? (JSON.parse(raw) as SavedTeachBackEntry[]) : []
    } catch {
      return []
    }
  })

  const recRef = useRef<SpeechRecognitionLike | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`${HISTORY_KEY_PREFIX}${studentId || 'guest'}`)
      setHistory(raw ? (JSON.parse(raw) as SavedTeachBackEntry[]) : [])
    } catch {
      setHistory([])
    }
  }, [studentId])

  const filteredTopics =
    subjectFilter === 'All'
      ? TEACH_BACK_TOPICS
      : TEACH_BACK_TOPICS.filter((t) => t.subject === subjectFilter)

  const topic = TEACH_BACK_TOPICS.find((t) => t.id === selectedId) ?? TEACH_BACK_TOPICS[0]

  const masteredSet = new Set(
    history.filter((h) => h.score >= 80).map((h) => h.topicId),
  )
  const masteredCount = TEACH_BACK_TOPICS.filter((t) => masteredSet.has(t.id)).length
  const avgScore =
    history.length > 0
      ? Math.round(history.reduce((acc, h) => acc + h.score, 0) / history.length)
      : 0

  const selectTopic = (id: string) => {
    setCustomMode(false)
    setSelectedId(id)
    setResult(null)
    setExplanation('')
    setInterimVoice('')
    setMicError('')
  }

  const toggleVoiceMic = () => {
    setMicError('')
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!Ctor) {
      setMicError(
        lang === 'hi'
          ? 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है — कृपया Chrome/Edge उपयोग करें या टाइप करें।'
          : 'Voice input is not supported in this browser — please use Chrome/Edge or type your explanation.',
      )
      return
    }

    if (listening && recRef.current) {
      recRef.current.stop()
      setListening(false)
      setInterimVoice('')
      return
    }

    const rec = new Ctor()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.interimResults = true
    rec.continuous = false
    rec.onresult = (ev) => {
      let finalChunk = ''
      let interimChunk = ''
      for (let i = 0; i < ev.results.length; i += 1) {
        const res = ev.results[i]
        const txt = res[0]?.transcript || ''
        if (res.isFinal) finalChunk += `${txt} `
        else interimChunk += txt
      }
      setInterimVoice(interimChunk)
      if (finalChunk.trim()) {
        setExplanation((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()))
        setInterimVoice('')
      }
    }
    rec.onerror = (ev) => {
      setListening(false)
      setInterimVoice('')
      if (ev.error === 'not-allowed') {
        setMicError(
          lang === 'hi'
            ? 'माइक्रोफ़ोन अनुमति अस्वीकृत — कृपया ब्राउज़र में माइक अनुमति दें।'
            : 'Microphone permission denied — please allow mic access in your browser.',
        )
      }
    }
    rec.onend = () => {
      setListening(false)
      setInterimVoice('')
    }
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  const saveHistoryEntry = (entry: SavedTeachBackEntry) => {
    const next = [entry, ...history.filter((h) => !(h.topicId === entry.topicId && h.timestamp === entry.timestamp))].slice(0, 25)
    setHistory(next)
    try {
      window.localStorage.setItem(`${HISTORY_KEY_PREFIX}${studentId || 'guest'}`, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  const handleEvaluate = async () => {
    const text = explanation.trim()
    if (text.length < 3 || loading) return
    const activeTitle = customMode
      ? customTopic.trim() || 'Custom CBSE Concept'
      : lang === 'hi'
        ? topic.title_hi
        : topic.title_en
    const activePrompt = customMode
      ? `Explain "${activeTitle}" clearly in your own words for a CBSE Class 8–10 student.`
      : lang === 'hi'
        ? topic.prompt_hi
        : topic.prompt_en
    const activeRubric = customMode
      ? [
          `Clearly defines ${activeTitle} with accurate CBSE terminology.`,
          `Explains the core cause/rule or gives a concrete example.`,
        ]
      : topic.rubric_points
    const activeId = customMode ? `custom_${activeTitle.toLowerCase().slice(0, 24)}` : topic.id

    setLoading(true)
    try {
      const res = await api.evaluateTeachBack({
        topic_id: activeId,
        topic_title: activeTitle,
        concept_prompt: activePrompt,
        rubric_points: activeRubric,
        student_explanation: text,
        lang,
      })
      setResult(res)
      saveHistoryEntry({
        topicId: activeId,
        topicTitle: activeTitle,
        score: res.score,
        verdict: res.verdict,
        timestamp: new Date().toISOString(),
      })
      onAnnounce(`Clarity score ${res.score}% on ${activeTitle}`)
    } catch {
      const fallback = localFallbackEvaluate(activeTitle, activeRubric, text, lang)
      setResult(fallback)
      saveHistoryEntry({
        topicId: activeId,
        topicTitle: activeTitle,
        score: fallback.score,
        verdict: fallback.verdict,
        timestamp: new Date().toISOString(),
      })
      onAnnounce(`Clarity score ${fallback.score}% on ${activeTitle}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Hero Header */}
      <GlassCard variant="hero" className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-[#A7E86B]/18 border border-[#A7E86B]/45 text-[#C6F695]">
                <IconGraduation size={13} />
                {lang === 'hi' ? 'फ़ाइनमैन टीच-बैक स्टूडियो' : 'Feynman Teach-Back Studio'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-500/15 border border-sky-400/35 text-sky-200">
                {lang === 'hi' ? 'Gemini 2.5 Flash • EN / हिन्दी / Hinglish' : 'Gemini 2.5 Flash • EN / Hindi / Hinglish'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {lang === 'hi'
                ? 'खुद समझाएँ (Explain It Back)'
                : 'Explain It Back — Teach the AI to Master It'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
              {lang === 'hi'
                ? 'जब आप किसी अवधारणा को अपने शब्दों में बोलकर या लिखकर समझाते हैं, तो वह सबसे ज़्यादा याद रहती है। तुरंत 0–100% स्पष्टता स्कोर और सुधार बिंदु पाएँ।'
                : 'Based on the Protégé Effect (~90% retention): teach any CBSE Math or Science concept by voice or text and get an instant 0–100% Clarity Score grounded in verified NCERT rubrics.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] px-4 py-2.5 text-center">
              <div className="text-xl font-extrabold text-[#A7E86B] tabular-nums">
                {masteredCount}/{TEACH_BACK_TOPICS.length}
              </div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {lang === 'hi' ? 'पक्के किए' : 'Mastered'}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] px-4 py-2.5 text-center">
              <div className="text-xl font-extrabold text-sky-300 tabular-nums">{avgScore}%</div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {lang === 'hi' ? 'औसत स्पष्टता' : 'Avg Clarity'}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Math', 'Physics', 'Chemistry', 'Biology'] as SubjectKind[]).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                  subjectFilter === subj && !customMode
                    ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/70'
                    : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {subj}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCustomMode(true)
                setResult(null)
                setExplanation('')
              }}
              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                customMode
                  ? 'bg-[#A7E86B] text-[#091A11] border-[#A7E86B]'
                  : 'border-amber-400/45 bg-amber-500/12 text-amber-200 hover:border-amber-400'
              }`}
            >
              + {lang === 'hi' ? 'अपना विषय लिखें' : 'Any Custom Topic'}
            </button>
          </div>

          <div className="w-full sm:w-56 shrink-0">
            <ProgressBar
              value={Math.round((masteredCount / TEACH_BACK_TOPICS.length) * 100)}
              label={lang === 'hi' ? 'टीच-बैक प्रगति' : 'Teach-Back Progress'}
            />
          </div>
        </div>
      </GlassCard>

      {/* 2. Topic Picker Grid (when not in Custom Mode) */}
      {!customMode && (
        <GlassCard className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'hi' ? 'समझाने के लिए एक विषय चुनें' : 'Choose a Concept to Teach Back'} ({filteredTopics.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredTopics.map((item) => {
              const active = item.id === topic.id
              const done = masteredSet.has(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTopic(item.id)}
                  className={`text-left p-3 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[#153525] border-[#A7E86B] shadow-[0_0_18px_rgba(167,232,107,0.18)]'
                      : done
                        ? 'bg-[#122D1F]/65 border-[#A7E86B]/45 hover:border-[#A7E86B]'
                        : 'bg-[var(--surface-input)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--surface-pill)] text-[var(--accent-amber-text)]">
                      {item.subject}
                    </span>
                    <span className="text-[10px] font-bold text-amber-300 truncate">
                      {item.highYield ? '★ ' : ''}{item.examTag}
                    </span>
                    {done && (
                      <span className="text-[11px] font-extrabold text-[#A7E86B] shrink-0">✓</span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold text-[var(--text-primary)] leading-snug">
                    {lang === 'hi' ? item.title_hi : item.title_en}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                    {item.chapter}
                  </div>
                </button>
              )
            })}
          </div>
        </GlassCard>
      )}

      {/* 3. Main Interactive Studio: Teach-Back Input + Live Coaching Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Teach-Back Composer */}
        <GlassCard className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            {customMode ? (
              <div className="space-y-2">
                <label
                  htmlFor="custom-teachback-topic"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]"
                >
                  {lang === 'hi' ? 'कोई भी CBSE विषय लिखें' : 'Enter Any CBSE Topic You Want to Explain'}
                </label>
                <input
                  id="custom-teachback-topic"
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Photosynthesis, Snell's Law, Factorisation by Splitting Middle Term…"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-input)] bg-[var(--surface-input)] text-sm font-semibold text-[var(--text-primary)]"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
                    {topic.subject} • {topic.chapter}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border border-amber-400/45 bg-amber-500/14 text-amber-200">
                    {topic.highYield ? '★ Very Important • ' : ''}{topic.examTag}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                  {lang === 'hi' ? topic.title_hi : topic.title_en}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  {lang === 'hi' ? topic.prompt_hi : topic.prompt_en}
                </p>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="teachback-textarea" className="font-bold text-[var(--text-primary)]">
                  {lang === 'hi' ? 'अपनी व्याख्या (बोलें या लिखें):' : 'Your Explanation (Voice or Text):'}
                </label>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {explanation.trim().split(/\s+/).filter(Boolean).length}{' '}
                  {lang === 'hi' ? 'शब्द' : 'words'}
                </span>
              </div>
              <textarea
                id="teachback-textarea"
                rows={5}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'यहाँ सरल भाषा में ऐसे समझाएँ जैसे किसी दोस्त को सिखा रहे हों…'
                    : 'Explain it simply as if teaching a classmate (English, Hindi, or Hinglish)…'
                }
                className="w-full rounded-2xl border border-[var(--border-input)] bg-[var(--surface-input)] p-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] leading-relaxed resize-y"
              />
              {interimVoice && (
                <p className="text-xs italic text-[#A7E86B] animate-pulse">
                  🎤 {interimVoice}
                </p>
              )}
              {micError && (
                <p role="alert" className="text-xs font-semibold text-amber-300">
                  {micError}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleVoiceMic}
                className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                  listening
                    ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                    : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)]'
                }`}
              >
                <IconVolume size={14} />
                <span>
                  {listening
                    ? lang === 'hi'
                      ? 'सुन रहा है… रोकें'
                      : 'Listening… Stop'
                    : lang === 'hi'
                      ? 'माइक से बोलें'
                      : 'Speak Answer'}
                </span>
              </button>

              {!customMode && (
                <button
                  type="button"
                  onClick={() => setExplanation(lang === 'hi' ? topic.sample_hi : topic.sample_en)}
                  className="min-h-[42px] px-4 py-2 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-accent)] transition cursor-pointer"
                >
                  {lang === 'hi' ? 'उदाहरण भरें' : 'Try Sample Answer'}
                </button>
              )}

              {explanation && (
                <button
                  type="button"
                  onClick={() => {
                    setExplanation('')
                    setResult(null)
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
                </button>
              )}
            </div>

            <BridgeButton
              type="button"
              disabled={loading || explanation.trim().length < 3 || (customMode && !customTopic.trim())}
              onClick={() => void handleEvaluate()}
            >
              {loading
                ? lang === 'hi'
                  ? 'जाँच हो रही है…'
                  : 'Scoring Clarity…'
                : lang === 'hi'
                  ? 'मेरी समझ जाँचें →'
                  : 'Check My Explanation →'}
            </BridgeButton>
          </div>
        </GlassCard>

        {/* Right: Live Evaluation & Rubric Coaching */}
        <GlassCard className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
          {!result ? (
            <div className="my-auto text-center space-y-3 py-6">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-[#A7E86B]/16 border border-[#A7E86B]/40 flex items-center justify-center text-[#A7E86B]">
                <IconGraduation size={26} />
              </div>
              <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                {lang === 'hi' ? 'खुद सिखाकर पक्का याद करें' : 'Ready to Test Your Clarity?'}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
                {lang === 'hi'
                  ? 'बोलकर या लिखकर अपना उत्तर दें — Gemini 2.5 Flash आपकी स्पष्टता को 0–100% स्कोर देगा और बताएगा क्या सही रहा और क्या छूटा।'
                  : 'Speak or write your explanation in English, Hindi, or Hinglish — Gemini 2.5 Flash scores your clarity against CBSE rubrics and gives calm, specific coaching.'}
              </p>
              {!customMode && (
                <div className="pt-2 text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3.5 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
                    {lang === 'hi' ? 'अच्छे उत्तर के लिए मुख्य बिंदु' : 'Hint: Key Ideas to Mention'}
                  </p>
                  <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
                    {topic.rubric_points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <ProgressRing
                    value={result.score}
                    label={lang === 'hi' ? 'स्पष्टता' : 'Clarity'}
                  />
                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${
                        result.verdict === 'mastered'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                          : result.verdict === 'almost'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                      }`}
                    >
                      {result.verdict === 'mastered'
                        ? lang === 'hi'
                          ? '✓ अवधारणा पक्की!'
                          : '✓ Concept Mastered!'
                        : result.verdict === 'almost'
                          ? lang === 'hi'
                            ? 'लगभग सही!'
                            : 'Almost There!'
                          : lang === 'hi'
                            ? 'अच्छी शुरुआत!'
                            : 'Good Start!'}
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono">
                      Engine: {result.engine}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(`${result.nailed} ${result.missing_link} ${result.pro_summary}`, lang)
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-accent)] cursor-pointer inline-flex items-center gap-1.5"
                >
                  <IconVolume size={14} />
                  <span>{lang === 'hi' ? 'सुनें' : 'Listen'}</span>
                </button>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-400/35 text-[var(--text-primary)]">
                  <strong className="text-emerald-300 block text-xs uppercase tracking-wider mb-1">
                    ✓ {lang === 'hi' ? 'आपने बढ़िया समझाया' : 'What You Nailed'}
                  </strong>
                  {result.nailed}
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-500/12 border border-amber-400/35 text-[var(--text-primary)]">
                  <strong className="text-amber-200 block text-xs uppercase tracking-wider mb-1">
                    💡 {lang === 'hi' ? 'सुधार का एक बिंदु' : 'One Missing Link'}
                  </strong>
                  {result.missing_link}
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-500/12 border border-sky-400/35 text-[var(--text-primary)]">
                  <strong className="text-sky-300 block text-xs uppercase tracking-wider mb-1">
                    ★ {lang === 'hi' ? 'बोर्ड परीक्षा सार' : 'Board-Ready Takeaway'}
                  </strong>
                  {result.pro_summary}
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* 4. Recent Teach-Back History */}
      {history.length > 0 && (
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'hi' ? 'हालिया टीच-बैक अभ्यास' : 'Recent Teach-Back Sessions'}
            </h2>
            <span className="text-xs font-bold text-[var(--text-muted)]">
              {history.length} {lang === 'hi' ? 'सत्र' : 'sessions'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {history.slice(0, 8).map((item, idx) => (
              <div
                key={`${item.topicId}-${idx}`}
                className="p-3 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold text-[var(--text-primary)] truncate">
                  {item.topicTitle}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-extrabold tabular-nums shrink-0 ${
                    item.score >= 80
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : item.score >= 55
                        ? 'bg-amber-500/20 text-amber-200'
                        : 'bg-sky-500/20 text-sky-200'
                  }`}
                >
                  {item.score}%
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
