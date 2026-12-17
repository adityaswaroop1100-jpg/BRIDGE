"""CBSE Class 10 Physics (Chapters 9-12) priority ★ VisualSpec definitions."""

from __future__ import annotations

from app.engine.visual_spec import VisualParameter, VisualPart, VisualSpec, VisualStep

PHYSICS_STAR_VISUALS: list[VisualSpec] = [
    VisualSpec(
        id="ch9-mirror-terms",
        type="curated",
        chapter_code="CH09",
        title_en="Spherical Mirror Terms (P, F, C) ★",
        title_hi="गोलीय दर्पण के मुख्य पद (P, F, C) ★ (NEEDS REVIEW)",
        short_desc_en="Switch between Concave and Convex mirrors and tap Pole (P), Focus (F), and Centre of Curvature (C)!",
        short_desc_hi="अवतल और उत्तल दर्पण बदलकर ध्रुव (P), फोकस (F) और वक्रता केंद्र (C) समझें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: A spherical mirror is part of a hollow glass sphere. Pole (P) is the centre of the mirror surface; "
            "Centre of Curvature (C) is the sphere's centre; Principal Focus (F) is halfway between P and C (so R = 2f). "
            "Concave mirrors converge parallel rays at real F in front; Convex mirrors diverge rays from virtual F behind."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: ध्रुव (P) दर्पण का मध्य बिंदु है, वक्रता केंद्र (C) गोले का केंद्र है, और फोकस (F) P व C के ठीक बीच में होता है (R = 2f)। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="mirror_type", label_en="Mirror (0=Concave, 1=Convex)", label_hi="दर्पण प्रकार (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="pole", label_en="Pole (P)", label_hi="ध्रुव (P) (NEEDS REVIEW)", description_en="Geometric centre of the reflecting spherical surface.", description_hi="परावर्तक सतह का मध्य बिंदु। (NEEDS REVIEW)", anchor={"x": 650, "y": 170}),
            VisualPart(id="focus", label_en="Principal Focus (F)", label_hi="मुख्य फोकस (F) (NEEDS REVIEW)", description_en="Point where parallel rays meet (Concave) or appear to diverge from (Convex). f = R/2.", description_hi="जहाँ समानांतर किरणें मिलती हैं या मिलती प्रतीत होती हैं। (NEEDS REVIEW)", anchor={"x": 470, "y": 170}),
            VisualPart(id="centre", label_en="Centre of Curvature (C)", label_hi="वक्रता केंद्र (C) (NEEDS REVIEW)", description_en="Centre of the sphere from which the mirror is cut. Distance PC = R = 2f.", description_hi="उस गोले का केंद्र जिसका दर्पण भाग है। PC = R = 2f। (NEEDS REVIEW)", anchor={"x": 290, "y": 170}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Pole, Focus & Centre", title_hi="1. P, F और C (NEEDS REVIEW)", narration_en="F always sits halfway between Pole P and Centre C (R = 2f).", narration_hi="F हमेशा P और C के ठीक बीच में होता है। (NEEDS REVIEW)", highlight_part_ids=["pole", "focus", "centre"]),
            VisualStep(id="step-2", order=2, title_en="2. Concave vs Convex", title_hi="2. अवतल बनाम उत्तल (NEEDS REVIEW)", narration_en="Concave curves inward (converging); Convex curves outward (diverging).", narration_hi="अवतल अंदर मुड़ा (अभिसारी) और उत्तल बाहर उभरा (अपसारी) होता है। (NEEDS REVIEW)", highlight_part_ids=["focus"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch9-mirror-image-formation",
        type="computed",
        chapter_code="CH09",
        title_en="Image Formation by Mirrors ★",
        title_hi="दर्पण द्वारा प्रतिबिंब निर्माण ★ (NEEDS REVIEW)",
        short_desc_en="Move the object in front of a Concave or Convex mirror to see live ray tracing and image nature!",
        short_desc_hi="अवतल या उत्तल दर्पण के सामने वस्तु को खिसकाकर किरण आरेख और प्रतिबिंब देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Using two standard rays — (1) parallel to principal axis -> passes through F, and (2) through C -> "
            "reflects back along itself — we locate the image! As an object moves closer to a Concave mirror, the real image "
            "moves farther away and grows larger; inside F it becomes virtual, erect, and magnified!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: दो मुख्य किरणों (मुख्य अक्ष के समानांतर -> F से होकर, और C से -> उसी मार्ग पर वापस) से प्रतिबिंब बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="mirror_type", label_en="Mirror (0=Concave, 1=Convex)", label_hi="दर्पण (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="object_u", label_en="Object Distance |u| (f = 15 cm)", label_hi="वस्तु दूरी |u| (NEEDS REVIEW)", unit="cm", min_value=8, max_value=45, step=1, default_value=36),
        ],
        parts=[
            VisualPart(id="object_arrow", label_en="Object", label_hi="वस्तु (बिंब) (NEEDS REVIEW)", description_en="Placed on the principal axis to the left of the mirror.", description_hi="दर्पण के बाईं ओर मुख्य अक्ष पर रखी वस्तु। (NEEDS REVIEW)", anchor={"x": 260, "y": 150}),
            VisualPart(id="image_arrow", label_en="Formed Image", label_hi="बना प्रतिबिंब (NEEDS REVIEW)", description_en="Shows position, size (magnified/diminished), and nature (real/virtual).", description_hi="प्रतिबिंब का स्थान, आकार और प्रकृति दर्शाता है। (NEEDS REVIEW)", anchor={"x": 420, "y": 210}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Beyond C vs At C", title_hi="1. C से परे बनाम C पर (NEEDS REVIEW)", narration_en="At |u| = 30 cm (At C = 2f), image forms right at C, real, inverted, and same size!", narration_hi="C पर वस्तु रखने से प्रतिबिंब C पर ही समान आकार का बनता है। (NEEDS REVIEW)", highlight_part_ids=["object_arrow", "image_arrow"]),
            VisualStep(id="step-2", order=2, title_en="2. Between P & F", title_hi="2. P और F के बीच (NEEDS REVIEW)", narration_en="Move |u| below 15 cm: image jumps behind mirror — virtual, erect, and magnified (shaving mirror)!", narration_hi="F के अंदर रखने पर आभासी, सीधा और बड़ा प्रतिबिंब बनता है। (NEEDS REVIEW)", highlight_part_ids=["image_arrow"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch9-mirror-formula",
        type="computed",
        chapter_code="CH09",
        title_en="Mirror Formula & Magnification ★",
        title_hi="दर्पण सूत्र और आवर्धन ★ (NEEDS REVIEW)",
        short_desc_en="Calculate v and magnification m using 1/f = 1/v + 1/u with Cartesian sign convention!",
        short_desc_hi="कार्तीय चिह्न परिपाटी के साथ 1/f = 1/v + 1/u से v और m की गणना करें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: All distances are measured from Pole P. Object distance u is always negative (left). "
            "Focal length f is negative for Concave and positive for Convex. Mirror formula: 1/f = 1/v + 1/u. "
            "Magnification m = -v/u (negative m = real & inverted; positive m = virtual & erect)."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: वस्तु दूरी u हमेशा ऋणात्मक होती है। अवतल दर्पण में f ऋणात्मक और उत्तल में धनात्मक होता है। 1/f = 1/v + 1/u और m = -v/u। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="mirror_type", label_en="Mirror (0=Concave f<0, 1=Convex f>0)", label_hi="दर्पण (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="f_mag", label_en="|f| Focal Length", label_hi="फोकस दूरी |f| (NEEDS REVIEW)", unit="cm", min_value=10, max_value=30, step=5, default_value=15),
            VisualParameter(id="u_mag", label_en="|u| Object Distance", label_hi="वस्तु दूरी |u| (NEEDS REVIEW)", unit="cm", min_value=10, max_value=60, step=5, default_value=30),
        ],
        parts=[
            VisualPart(id="formula_box", label_en="Mirror Formula (1/f = 1/v + 1/u)", label_hi="दर्पण सूत्र (NEEDS REVIEW)", description_en="Computes exact image distance v with sign.", description_hi="चिह्न सहित सटीक प्रतिबिंब दूरी v निकालता है। (NEEDS REVIEW)", anchor={"x": 500, "y": 140}),
            VisualPart(id="mag_box", label_en="Magnification (m = -v/u)", label_hi="आवर्धन (m = -v/u) (NEEDS REVIEW)", description_en="Shows size factor |m| and whether image is inverted (-) or erect (+).", description_hi="आकार और प्रकृति (उल्टा/सीधा) बताता है। (NEEDS REVIEW)", anchor={"x": 500, "y": 270}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Apply Sign Convention", title_hi="1. चिह्न परिपाटी लगाएँ (NEEDS REVIEW)", narration_en="u is always negative; Concave f is negative, Convex f is positive.", narration_hi="u हमेशा ऋणात्मक; अवतल में f ऋणात्मक और उत्तल में धनात्मक। (NEEDS REVIEW)", highlight_part_ids=["formula_box"]),
            VisualStep(id="step-2", order=2, title_en="2. Read m Sign & Size", title_hi="2. m का चिह्न और मान देखें (NEEDS REVIEW)", narration_en="|m| > 1 means enlarged, |m| < 1 means diminished; m < 0 means real & inverted.", narration_hi="|m| > 1 बड़ा प्रतिबिंब, m < 0 वास्तविक व उल्टा प्रतिबिंब। (NEEDS REVIEW)", highlight_part_ids=["mag_box"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch9-refraction-glass-slab",
        type="computed",
        chapter_code="CH09",
        title_en="Refraction Through a Glass Slab ★",
        title_hi="काँच के स्लैब से अपवर्तन ★ (NEEDS REVIEW)",
        short_desc_en="Change angle of incidence and refractive index to see Snell's Law bending and lateral displacement!",
        short_desc_hi="आपतन कोण और अपवर्तनांक बदलकर स्नेल का नियम और पार्श्व विस्थापन देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Light slows down when entering a denser medium (air -> glass), bending TOWARD the normal "
            "(angle r < angle i) by Snell's Law: n = sin(i)/sin(r). When exiting back to air, it speeds up and bends "
            "AWAY from the normal, emerging parallel to the original ray but shifted sideways (lateral displacement)!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: विरल से सघन माध्यम (हवा से काँच) में जाने पर प्रकाश अभिलंब की ओर झुकता है और बाहर निकलते समय अभिलंब से दूर हटता है। निर्गत किरण आपतित किरण के समानांतर होती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="angle_i", label_en="Angle of Incidence (i)", label_hi="आपतन कोण (i) (NEEDS REVIEW)", unit="deg", min_value=15, max_value=75, step=5, default_value=45),
            VisualParameter(id="refractive_n", label_en="Refractive Index (n)", label_hi="अपवर्तनांक (n) (NEEDS REVIEW)", unit="n", min_value=1.3, max_value=2.4, step=0.1, default_value=1.5),
        ],
        parts=[
            VisualPart(id="incident_ray", label_en="Incident Ray (Air)", label_hi="आपतित किरण (NEEDS REVIEW)", description_en="Strikes the slab at angle i to the normal.", description_hi="अभिलंब से कोण i पर टकराती है। (NEEDS REVIEW)", anchor={"x": 300, "y": 90}),
            VisualPart(id="refracted_ray", label_en="Refracted Ray (Inside Slab)", label_hi="अपवर्तित किरण (NEEDS REVIEW)", description_en="Bends toward the normal (r < i) because light slows down.", description_hi="वेग कम होने से अभिलंब की ओर झुकती है। (NEEDS REVIEW)", anchor={"x": 500, "y": 185}),
            VisualPart(id="emergent_ray", label_en="Emergent Ray (Parallel)", label_hi="निर्गत किरण (NEEDS REVIEW)", description_en="Parallel to incident ray (e = i), shifted by lateral displacement d.", description_hi="आपतित किरण के समानांतर (e = i) निकलती है। (NEEDS REVIEW)", anchor={"x": 680, "y": 285}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Air -> Glass (Toward Normal)", title_hi="1. हवा -> काँच (अभिलंब की ओर) (NEEDS REVIEW)", narration_en="sin(r) = sin(i) / n, so r is smaller than i.", narration_hi="sin(r) = sin(i) / n, इसलिए r < i होता है। (NEEDS REVIEW)", highlight_part_ids=["incident_ray", "refracted_ray"]),
            VisualStep(id="step-2", order=2, title_en="2. Emergent Ray Parallel", title_hi="2. समानांतर निर्गत किरण (NEEDS REVIEW)", narration_en="On exiting, e = i, leaving a sideways shift called lateral displacement.", narration_hi="बाहर निकलने पर e = i होता है और पार्श्व विस्थापन दिखता है। (NEEDS REVIEW)", highlight_part_ids=["emergent_ray"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch9-lens-image-formation",
        type="computed",
        chapter_code="CH09",
        title_en="Image Formation by Lenses ★",
        title_hi="लेंस द्वारा प्रतिबिंब निर्माण ★ (NEEDS REVIEW)",
        short_desc_en="Slide an object before a Convex or Concave lens to trace rays through O and F2!",
        short_desc_hi="उत्तल या अवतल लेंस के सामने वस्तु खिसकाकर किरण आरेख देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: A Convex lens converges parallel rays through F2; a Concave lens diverges them. "
            "Two easy rays find any image: (1) parallel to axis -> passes through F2, and (2) through Optical Centre O -> "
            "goes straight without bending!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: उत्तल लेंस किरणों को फोकस करता है और अवतल फैलाता है। प्रकाशिक केंद्र O से जाने वाली किरण बिना मुड़े सीधी निकलती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="lens_type", label_en="Lens (0=Convex, 1=Concave)", label_hi="लेंस (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="object_u", label_en="Object Distance |u| (f = 15 cm)", label_hi="वस्तु दूरी |u| (NEEDS REVIEW)", unit="cm", min_value=8, max_value=45, step=1, default_value=30),
        ],
        parts=[
            VisualPart(id="optical_centre", label_en="Optical Centre (O)", label_hi="प्रकाशिक केंद्र (O) (NEEDS REVIEW)", description_en="Rays passing through O go straight without deviation.", description_hi="O से गुजरने वाली किरण बिना मुड़े सीधी जाती है। (NEEDS REVIEW)", anchor={"x": 500, "y": 175}),
            VisualPart(id="lens_image", label_en="Formed Image", label_hi="बना प्रतिबिंब (NEEDS REVIEW)", description_en="Real & inverted on right (Convex outside F1), or virtual & erect on left.", description_hi="वास्तविक व उल्टा या आभासी व सीधा प्रतिबिंब। (NEEDS REVIEW)", anchor={"x": 740, "y": 210}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. At 2F1 (|u| = 30 cm)", title_hi="1. 2F1 पर (|u| = 30 cm) (NEEDS REVIEW)", narration_en="Convex lens forms a real, inverted, same-size image at 2F2 on the right.", narration_hi="2F1 पर रखने से 2F2 पर समान आकार का वास्तविक प्रतिबिंब बनता है। (NEEDS REVIEW)", highlight_part_ids=["optical_centre", "lens_image"]),
            VisualStep(id="step-2", order=2, title_en="2. Magnifying Glass (|u| < f)", title_hi="2. आवर्धक लेंस (|u| < f) (NEEDS REVIEW)", narration_en="Inside F1, Convex lens makes a giant virtual erect image; Concave always makes a small virtual erect image!", narration_hi="F1 के अंदर उत्तल लेंस बड़ा आभासी प्रतिबिंब बनाता है। (NEEDS REVIEW)", highlight_part_ids=["lens_image"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch9-lens-formula-power",
        type="computed",
        chapter_code="CH09",
        title_en="Lens Formula & Power (Dioptre) ★",
        title_hi="लेंस सूत्र और क्षमता (डायोप्टर) ★ (NEEDS REVIEW)",
        short_desc_en="Compute image distance v, magnification m = v/u, and Lens Power P = 1/f(m) in Dioptres!",
        short_desc_hi="1/f = 1/v - 1/u से प्रतिबिंब दूरी v, आवर्धन m और लेंस क्षमता P (D) निकालें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Lens formula is 1/f = 1/v - 1/u (note the minus sign!) and magnification m = v/u. "
            "Power of a lens P = 1 / f (in metres), measured in Dioptre (D). Convex lenses have +ve Power; Concave lenses have -ve Power."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: लेंस सूत्र 1/f = 1/v - 1/u और m = v/u होता है। क्षमता P = 1/f (मीटर में) डायोप्टर (D) में मापी जाती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="lens_type", label_en="Lens (0=Convex +f, 1=Concave -f)", label_hi="लेंस (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="f_mag", label_en="|f| Focal Length", label_hi="फोकस दूरी |f| (NEEDS REVIEW)", unit="cm", min_value=10, max_value=50, step=5, default_value=20),
            VisualParameter(id="u_mag", label_en="|u| Object Distance", label_hi="वस्तु दूरी |u| (NEEDS REVIEW)", unit="cm", min_value=10, max_value=80, step=5, default_value=40),
        ],
        parts=[
            VisualPart(id="lens_calc", label_en="Lens Formula (1/f = 1/v - 1/u)", label_hi="लेंस सूत्र (NEEDS REVIEW)", description_en="Uses signed f and u to calculate exact v and m = v/u.", description_hi="चिह्न सहित v और m = v/u की गणना करता है। (NEEDS REVIEW)", anchor={"x": 300, "y": 170}),
            VisualPart(id="power_dial", label_en="Power P = 100 / f(cm) in D", label_hi="क्षमता P (डायोप्टर) (NEEDS REVIEW)", description_en="Shorter focal length = stronger bending = higher Power in Dioptres!", description_hi="कम फोकस दूरी = अधिक क्षमता (डायोप्टर)। (NEEDS REVIEW)", anchor={"x": 740, "y": 170}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Mirror vs Lens Sign", title_hi="1. दर्पण बनाम लेंस चिह्न (NEEDS REVIEW)", narration_en="Lens formula has MINUS (1/v - 1/u) and m = +v/u.", narration_hi="लेंस सूत्र में ऋण (1/v - 1/u) और m = v/u होता है। (NEEDS REVIEW)", highlight_part_ids=["lens_calc"]),
            VisualStep(id="step-2", order=2, title_en="2. Dioptre Power", title_hi="2. डायोप्टर क्षमता (NEEDS REVIEW)", narration_en="f = +20 cm (+0.2 m) gives Power = +5.0 D!", narration_hi="f = +20 cm पर क्षमता P = +5.0 D होती है। (NEEDS REVIEW)", highlight_part_ids=["power_dial"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 9)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch10-eye-structure",
        type="curated",
        chapter_code="CH10",
        title_en="Human Eye Structure & Function ★",
        title_hi="मानव नेत्र की संरचना और कार्य ★ (NEEDS REVIEW)",
        short_desc_en="Tap Cornea, Iris/Pupil, Eye Lens, Ciliary Muscles, and Retina — and test Bright vs Dim light!",
        short_desc_hi="कॉर्निया, पुतली, नेत्र लेंस, पक्ष्माभी पेशियाँ और रेटिना पर क्लिक करके कार्य देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Light enters through the transparent Cornea. Iris controls the Pupil size (small in bright light, "
            "wide in dim light). Ciliary muscles adjust the Eye Lens focal length (Accommodation) so a real, inverted image "
            "forms sharply on the Retina, and Optic Nerve sends signals to the brain!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: प्रकाश कॉर्निया से प्रवेश करता है। आइरिस पुतली का आकार नियंत्रित करता है। पक्ष्माभी पेशियाँ लेंस की फोकस दूरी बदलकर रेटिना पर वास्तविक और उल्टा प्रतिबिंब बनाती हैं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="light_level", label_en="Light Brightness (0=Dim, 1=Bright)", label_hi="प्रकाश स्तर (NEEDS REVIEW)", unit="mode", min_value=0, max_value=1, step=1, default_value=1),
        ],
        parts=[
            VisualPart(id="cornea_pupil", label_en="Cornea, Iris & Pupil", label_hi="कॉर्निया, आइरिस और पुतली (NEEDS REVIEW)", description_en="Cornea refracts most incoming light; Iris adjusts Pupil opening.", description_hi="कॉर्निया प्रकाश को अपवर्तित करता है और पुतली प्रकाश की मात्रा नियंत्रित करती है। (NEEDS REVIEW)", anchor={"x": 230, "y": 175}),
            VisualPart(id="eye_lens", label_en="Crystalline Lens & Ciliary Muscles", label_hi="नेत्र लेंस और पक्ष्माभी पेशियाँ (NEEDS REVIEW)", description_en="Changes focal length to focus near (25 cm) and far (infinity) objects.", description_hi="निकट और दूर की वस्तुओं को फोकस करने के लिए फोकस दूरी बदलती हैं। (NEEDS REVIEW)", anchor={"x": 330, "y": 175}),
            VisualPart(id="retina", label_en="Retina & Optic Nerve", label_hi="रेटिना और दृक् तंत्रिका (NEEDS REVIEW)", description_en="Light-sensitive screen where real inverted image forms and travels to brain.", description_hi="प्रकाश-संवेदी पर्दा जहाँ प्रतिबिंब बनता है। (NEEDS REVIEW)", anchor={"x": 670, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Iris Controls Pupil", title_hi="1. पुतली का आकार (NEEDS REVIEW)", narration_en="Switch between Bright and Dim light to watch the pupil shrink or dilate!", narration_hi="तेज और धीमे प्रकाश में पुतली को सिकुड़ते व फैलते देखें। (NEEDS REVIEW)", highlight_part_ids=["cornea_pupil"]),
            VisualStep(id="step-2", order=2, title_en="2. Focus on Retina", title_hi="2. रेटिना पर प्रतिबिंब (NEEDS REVIEW)", narration_en="Eye lens focuses an inverted real image onto the Retina; the brain flips it upright.", narration_hi="रेटिना पर बना उल्टा प्रतिबिंब मस्तिष्क द्वारा सीधा समझा जाता है। (NEEDS REVIEW)", highlight_part_ids=["eye_lens", "retina"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 10)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch10-eye-defects-correction",
        type="curated",
        chapter_code="CH10",
        title_en="Eye Defects & Their Correction ★",
        title_hi="दृष्टि दोष और उनका संशोधन ★ (NEEDS REVIEW)",
        short_desc_en="Compare Myopia and Hypermetropia — and toggle spectacles ON to snap focus back onto the Retina!",
        short_desc_hi="निकट दृष्टि दोष और दूर दृष्टि दोष की तुलना करें और चश्मा लगाकर फोकस को रेटिना पर लाएँ! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: In Myopia (near-sightedness), far objects focus IN FRONT of the retina -> corrected using a "
            "diverging Concave lens (-D). In Hypermetropia (far-sightedness), near objects focus BEHIND the retina -> "
            "corrected using a converging Convex lens (+D)."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: निकट दृष्टि दोष (Myopia) में प्रतिबिंब रेटिना से पहले बनता है -> अवतल लेंस से ठीक होता है। दूर दृष्टि दोष (Hypermetropia) में प्रतिबिंब रेटिना के पीछे बनता है -> उत्तल लेंस से ठीक होता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="defect_type", label_en="Defect (0=Myopia, 1=Hypermetropia)", label_hi="दोष चुनें (NEEDS REVIEW)", unit="type", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="lens_on", label_en="Correction Lens (0=Off, 1=On)", label_hi="चश्मा लेंस (NEEDS REVIEW)", unit="state", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="corrective_lens", label_en="Spectacle Lens", label_hi="संशोधक लेंस (NEEDS REVIEW)", description_en="Concave lens diverges rays for Myopia; Convex lens converges rays for Hypermetropia.", description_hi="मायोपिया के लिए अवतल और हाइपरमेट्रोपिया के लिए उत्तल लेंस। (NEEDS REVIEW)", anchor={"x": 200, "y": 175}),
            VisualPart(id="focal_point", label_en="Focal Point vs Retina", label_hi="फोकस बिंदु बनाम रेटिना (NEEDS REVIEW)", description_en="Shows whether rays meet in front, behind, or right ON the Retina.", description_hi="दिखाता है कि किरणें रेटिना के आगे, पीछे या ठीक ऊपर मिलती हैं। (NEEDS REVIEW)", anchor={"x": 700, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Uncorrected Defect", title_hi="1. बिना चश्मे के दोष (NEEDS REVIEW)", narration_en="Myopia focuses too early (in front of retina); Hypermetropia focuses too late (behind retina).", narration_hi="मायोपिया में फोकस पहले और हाइपरमेट्रोपिया में पीछे बनता है। (NEEDS REVIEW)", highlight_part_ids=["focal_point"]),
            VisualStep(id="step-2", order=2, title_en="2. Put Spectacles ON", title_hi="2. चश्मा लगाएँ (NEEDS REVIEW)", narration_en="Turn Correction Lens ON to see rays land cleanly on the Retina!", narration_hi="चश्मा चालू करके देखें कि किरणें ठीक रेटिना पर मिलती हैं! (NEEDS REVIEW)", highlight_part_ids=["corrective_lens", "focal_point"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 10)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch10-prism-dispersion",
        type="curated",
        chapter_code="CH10",
        title_en="Glass Prism & Dispersion (VIBGYOR) ★",
        title_hi="प्रिज्म और वर्ण विक्षेपण (VIBGYOR) ★ (NEEDS REVIEW)",
        short_desc_en="Split white light into the 7 rainbow colours and see why Violet bends most and Red bends least!",
        short_desc_hi="श्वेत प्रकाश को 7 रंगों में टूटते देखें और जानें कि बैंगनी सबसे अधिक क्यों मुड़ता है! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: White light is a mix of 7 colours (VIBGYOR). Inside glass, each colour travels at a slightly "
            "different speed! Red (longest wavelength, fastest in glass) bends the LEAST; Violet (shortest wavelength, "
            "slowest in glass) bends the MOST — fanning out into a spectrum!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: श्वेत प्रकाश 7 रंगों का मिश्रण है। काँच में लाल रंग सबसे कम और बैंगनी सबसे अधिक मुड़ता है, जिससे वर्णक्रम (VIBGYOR) बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="recombine", label_en="Mode (0=Single Prism Dispersion, 1=Recombine White Light)", label_hi="मोड (NEEDS REVIEW)", unit="mode", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="glass_prism", label_en="Triangular Glass Prism", label_hi="काँच का प्रिज्म (NEEDS REVIEW)", description_en="Non-parallel faces refract different wavelengths by different angles.", description_hi="असमानांतर फलक अलग-अलग तरंगदैर्ध्य को अलग कोण पर मोड़ते हैं। (NEEDS REVIEW)", anchor={"x": 420, "y": 175}),
            VisualPart(id="vibgyor_band", label_en="VIBGYOR Spectrum", label_hi="VIBGYOR वर्णक्रम (NEEDS REVIEW)", description_en="Red bends least at the top; Violet bends most at the bottom.", description_hi="ऊपर लाल (सबसे कम विचलन) और नीचे बैंगनी (सबसे अधिक विचलन)। (NEEDS REVIEW)", anchor={"x": 760, "y": 185}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Dispersion into 7 Colours", title_hi="1. 7 रंगों में विक्षेपण (NEEDS REVIEW)", narration_en="Red bends least, Violet bends most -> VIBGYOR spectrum!", narration_hi="लाल सबसे कम और बैंगनी सबसे अधिक मुड़ता है। (NEEDS REVIEW)", highlight_part_ids=["glass_prism", "vibgyor_band"]),
            VisualStep(id="step-2", order=2, title_en="2. Newton's Recombination", title_hi="2. न्यूटन का पुनर्संयोजन (NEEDS REVIEW)", narration_en="Place an inverted second prism to recombine the 7 colours back into White Light!", narration_hi="उल्टा दूसरा प्रिज्म रखने पर सातों रंग फिर से श्वेत प्रकाश बन जाते हैं! (NEEDS REVIEW)", highlight_part_ids=["vibgyor_band"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 10)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch11-current-pd-symbols",
        type="computed",
        chapter_code="CH11",
        title_en="Current, Potential Difference & Symbols ★",
        title_hi="विद्युत धारा, विभवांतर और परिपथ प्रतीक ★ (NEEDS REVIEW)",
        short_desc_en="Close the switch to make charges flow, see Ammeter (series) vs Voltmeter (parallel), and learn circuit symbols!",
        short_desc_hi="स्विच बंद करके आवेश प्रवाह, अमीटर (श्रेणी) और वोल्टमीटर (समानांतर) देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Potential Difference (V = W/Q) is the electrical push from the cell. Current (I = Q/t) flows "
            "only in a CLOSED circuit. An Ammeter measures current and is always connected in SERIES; a Voltmeter "
            "measures potential difference and is always connected in PARALLEL."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: विभवांतर (V) आवेश को धकेलता है। धारा (I) केवल बंद परिपथ में बहती है। अमीटर हमेशा श्रेणीक्रम में और वोल्टमीटर समानांतरक्रम में जुड़ता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="switch_closed", label_en="Switch (0=Open, 1=Closed)", label_hi="स्विच (NEEDS REVIEW)", unit="state", min_value=0, max_value=1, step=1, default_value=1),
            VisualParameter(id="voltage", label_en="Battery Voltage (V)", label_hi="बैटरी वोल्टता (V) (NEEDS REVIEW)", unit="V", min_value=2, max_value=12, step=2, default_value=6),
        ],
        parts=[
            VisualPart(id="switch_part", label_en="Plug Key / Switch", label_hi="कुंजी / स्विच (NEEDS REVIEW)", description_en="Open = broken path (I = 0); Closed = complete circuit (bulb glows!).", description_hi="खुला = कोई धारा नहीं; बंद = पूर्ण परिपथ। (NEEDS REVIEW)", anchor={"x": 500, "y": 295}),
            VisualPart(id="meters", label_en="Ammeter (Series) & Voltmeter (Parallel)", label_hi="अमीटर और वोल्टमीटर (NEEDS REVIEW)", description_en="Ammeter reads current I in Amperes; Voltmeter reads V across the bulb.", description_hi="अमीटर धारा I और वोल्टमीटर विभवांतर V मापता है। (NEEDS REVIEW)", anchor={"x": 740, "y": 140}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Open vs Closed Circuit", title_hi="1. खुला बनाम बंद परिपथ (NEEDS REVIEW)", narration_en="Toggle Switch Open/Closed: current flows only when the loop is closed!", narration_hi="स्विच बंद करने पर ही धारा बहती है और बल्ब जलता है। (NEEDS REVIEW)", highlight_part_ids=["switch_part"]),
            VisualStep(id="step-2", order=2, title_en="2. Ammeter vs Voltmeter", title_hi="2. अमीटर बनाम वोल्टमीटर (NEEDS REVIEW)", narration_en="Ammeter sits IN the main wire (series); Voltmeter sits ACROSS the bulb (parallel).", narration_hi="अमीटर श्रेणी में और वोल्टमीटर समानांतर में जुड़ता है। (NEEDS REVIEW)", highlight_part_ids=["meters"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 11)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch11-ohms-law-vi-graph",
        type="computed",
        chapter_code="CH11",
        title_en="Ohm's Law & V–I Graph ★",
        title_hi="ओम का नियम और V–I ग्राफ ★ (NEEDS REVIEW)",
        short_desc_en="Adjust Voltage (V) and Resistance (R) to watch Current I = V/R update live on the V–I straight-line graph!",
        short_desc_hi="वोल्टता (V) और प्रतिरोध (R) बदलकर V–I सीधी रेखा ग्राफ और धारा I = V/R देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Ohm's Law states V = I × R (at constant temperature). Doubling Voltage doubles Current! "
            "Doubling Resistance halves Current! On a V–I graph, the straight line through the origin proves V ∝ I, "
            "and its slope (V / I) equals Resistance R."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: ओम के नियम के अनुसार V = I × R। V बढ़ाने पर I बढ़ता है और R बढ़ाने पर I घटता है। V–I ग्राफ की ढाल (slope) प्रतिरोध R बताती है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="voltage", label_en="Voltage (V)", label_hi="वोल्टता (V) (NEEDS REVIEW)", unit="V", min_value=2, max_value=12, step=2, default_value=6),
            VisualParameter(id="resistance", label_en="Resistance (R)", label_hi="प्रतिरोध (R) (NEEDS REVIEW)", unit="ohm", min_value=2, max_value=12, step=2, default_value=4),
        ],
        parts=[
            VisualPart(id="vi_graph", label_en="V–I Straight-Line Graph", label_hi="V–I सरल रेखा ग्राफ (NEEDS REVIEW)", description_en="Linear graph through (0,0); steeper slope means higher Resistance R.", description_hi="मूल बिंदु से गुजरती सीधी रेखा; अधिक ढाल = अधिक प्रतिरोध। (NEEDS REVIEW)", anchor={"x": 300, "y": 175}),
            VisualPart(id="ohms_readout", label_en="Live I = V / R Readout", label_hi="लाइव I = V / R मान (NEEDS REVIEW)", description_en="Displays exact Current in Amperes and V = I × R.", description_hi="एम्पियर में सटीक धारा दिखाता है। (NEEDS REVIEW)", anchor={"x": 750, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. V Proportional to I", title_hi="1. V ∝ I संबंध (NEEDS REVIEW)", narration_en="Increase Voltage V while keeping R fixed: Current I rises along a straight line!", narration_hi="R स्थिर रखकर V बढ़ाने पर I सीधी रेखा में बढ़ता है। (NEEDS REVIEW)", highlight_part_ids=["vi_graph"]),
            VisualStep(id="step-2", order=2, title_en="2. Higher R = Lower Current", title_hi="2. अधिक R = कम धारा (NEEDS REVIEW)", narration_en="Increase Resistance R and watch Current I drop for the same Voltage.", narration_hi="प्रतिरोध R बढ़ाने पर धारा I घट जाती है। (NEEDS REVIEW)", highlight_part_ids=["ohms_readout"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 11)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch11-series-parallel",
        type="computed",
        chapter_code="CH11",
        title_en="Series vs Parallel Circuits ★",
        title_hi="श्रेणीक्रम बनाम समानांतरक्रम परिपथ ★ (NEEDS REVIEW)",
        short_desc_en="Switch between Series (Rs = R1+R2) and Parallel (1/Rp = 1/R1+1/R2) — and test what happens if one bulb fuses!",
        short_desc_hi="श्रेणीक्रम और समानांतरक्रम बदलकर कुल प्रतिरोध और फ्यूज बल्ब परीक्षण देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: In SERIES, current I is the SAME everywhere and Rs = R1 + R2 (high resistance; if one bulb breaks, "
            "all go dark!). In PARALLEL, voltage V is the SAME across each branch and 1/Rp = 1/R1 + 1/R2 (lower total resistance; "
            "home wiring uses Parallel so every appliance works independently!)."
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: श्रेणीक्रम में धारा समान रहती है (Rs = R1+R2) और एक बल्ब फ्यूज होने पर सब बंद हो जाते हैं। समानांतरक्रम में वोल्टता समान रहती है और हर शाखा स्वतंत्र चलती है! (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="mode", label_en="Connection (0=Series, 1=Parallel)", label_hi="संयोजन (NEEDS REVIEW)", unit="mode", min_value=0, max_value=1, step=1, default_value=1),
            VisualParameter(id="r1", label_en="Resistor R1", label_hi="प्रतिरोध R1 (NEEDS REVIEW)", unit="ohm", min_value=2, max_value=12, step=2, default_value=4),
            VisualParameter(id="r2", label_en="Resistor R2", label_hi="प्रतिरोध R2 (NEEDS REVIEW)", unit="ohm", min_value=2, max_value=12, step=2, default_value=4),
        ],
        parts=[
            VisualPart(id="circuit_layout", label_en="Series / Parallel Circuit", label_hi="परिपथ व्यवस्था (NEEDS REVIEW)", description_en="Shows single path (Series) vs branched paths (Parallel).", description_hi="एकल मार्ग (श्रेणी) बनाम अलग-अलग शाखाएँ (समानांतर)। (NEEDS REVIEW)", anchor={"x": 300, "y": 175}),
            VisualPart(id="eq_resistance", label_en="Equivalent Resistance & Current", label_hi="तुल्य प्रतिरोध और धारा (NEEDS REVIEW)", description_en="Computes Req and total current from a 12 V battery.", description_hi="12 V बैटरी से कुल प्रतिरोध और धारा की गणना। (NEEDS REVIEW)", anchor={"x": 750, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Series Adds Up (Rs = R1+R2)", title_hi="1. श्रेणीक्रम में जुड़ता है (NEEDS REVIEW)", narration_en="Two 4 Ω resistors in Series give 8 Ω; total current drops.", narration_hi="श्रेणी में दो 4 Ω प्रतिरोध मिलकर 8 Ω देते हैं। (NEEDS REVIEW)", highlight_part_ids=["circuit_layout", "eq_resistance"]),
            VisualStep(id="step-2", order=2, title_en="2. Parallel Drops Req (Home Wiring!)", title_hi="2. समानांतर में कम प्रतिरोध (NEEDS REVIEW)", narration_en="Two 4 Ω resistors in Parallel give only 2 Ω and full 12 V across each branch!", narration_hi="समानांतर में दो 4 Ω मिलकर केवल 2 Ω देते हैं। (NEEDS REVIEW)", highlight_part_ids=["eq_resistance"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 11)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch12-magnet-field-lines",
        type="curated",
        chapter_code="CH12",
        title_en="Magnetic Field Lines of a Bar Magnet ★",
        title_hi="छड़ चुंबक की चुंबकीय क्षेत्र रेखाएँ ★ (NEEDS REVIEW)",
        short_desc_en="Explore N -> S field lines outside, S -> N inside, pole crowding, and why lines NEVER cross!",
        short_desc_hi="चुंबक के बाहर N -> S और अंदर S -> N क्षेत्र रेखाएँ तथा ध्रुवों पर सघनता देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Magnetic field lines emerge from the North pole and merge into the South pole outside the magnet, "
            "and run South -> North inside to form CLOSED loops. Closer lines near the poles mean a STRONGER field. "
            "Two field lines NEVER intersect because a compass needle cannot point in two directions at once!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: चुंबकीय क्षेत्र रेखाएँ बाहर N से S और अंदर S से N जाकर बंद वक्र बनाती हैं। ध्रुवों पर रेखाएँ पास होने से क्षेत्र प्रबल होता है और ये कभी नहीं काटतीं। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="flip_poles", label_en="Magnet Polarity (0=N-S, 1=S-N)", label_hi="ध्रुव दिशा (NEEDS REVIEW)", unit="mode", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="poles", label_en="North & South Poles", label_hi="उत्तरी और दक्षिणी ध्रुव (NEEDS REVIEW)", description_en="Field lines are most crowded at the poles where magnetic strength is maximum.", description_hi="ध्रुवों पर क्षेत्र रेखाएँ सबसे घनी होती हैं। (NEEDS REVIEW)", anchor={"x": 500, "y": 175}),
            VisualPart(id="field_loops", label_en="Closed Field Loops (N -> S)", label_hi="बंद क्षेत्र लूप (N -> S) (NEEDS REVIEW)", description_en="Continuous closed curves that never intersect each other.", description_hi="लगातार बंद वक्र जो कभी आपस में नहीं काटते। (NEEDS REVIEW)", anchor={"x": 500, "y": 80}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Direction N -> S Outside", title_hi="1. बाहर दिशा N -> S (NEEDS REVIEW)", narration_en="Outside the magnet, arrows always go from North to South.", narration_hi="बाहर चुंबकीय रेखाएँ हमेशा उत्तर से दक्षिण की ओर जाती हैं। (NEEDS REVIEW)", highlight_part_ids=["field_loops"]),
            VisualStep(id="step-2", order=2, title_en="2. Never Intersect!", title_hi="2. कभी नहीं काटतीं! (NEEDS REVIEW)", narration_en="If two lines crossed, a compass at that point would point two ways at once — impossible!", narration_hi="यदि काटतीं तो दिक्सूचक की सुई एक साथ दो दिशाएँ दिखाती, जो असंभव है। (NEEDS REVIEW)", highlight_part_ids=["poles", "field_loops"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 12)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch12-wire-loop-solenoid",
        type="curated",
        chapter_code="CH12",
        title_en="Field Around Wire, Loop & Solenoid ★",
        title_hi="तार, लूप और परिनालिका के चारों ओर चुंबकीय क्षेत्र ★ (NEEDS REVIEW)",
        short_desc_en="Switch between Straight Wire, Circular Loop, and Solenoid — reverse current and watch the field flip!",
        short_desc_hi="सीधा तार, वृत्ताकार पाश और परिनालिका चुनें — धारा उलटकर चुंबकीय क्षेत्र पलटते देखें! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: A current-carrying wire acts like a magnet! Use the Right-Hand Thumb Rule: point your thumb "
            "along Current, and your curled fingers show the circular Magnetic Field. Coiling wire into a Solenoid "
            "creates a uniform magnetic field inside just like a bar magnet!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: दक्षिण-हस्त अंगुष्ठ नियम में अंगूठा धारा की दिशा और उँगलियाँ चुंबकीय क्षेत्र की दिशा दिखाती हैं। परिनालिका के अंदर एकसमान चुंबकीय क्षेत्र बनता है। (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="shape_idx", label_en="Shape (0=Straight Wire, 1=Circular Loop, 2=Solenoid)", label_hi="आकार चुनें (NEEDS REVIEW)", unit="shape", min_value=0, max_value=2, step=1, default_value=2),
            VisualParameter(id="reverse_current", label_en="Current Direction (0=Forward, 1=Reversed)", label_hi="धारा दिशा (NEEDS REVIEW)", unit="dir", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="conductor", label_en="Current-Carrying Conductor", label_hi="धारावाही चालक (NEEDS REVIEW)", description_en="Carries electric current; reversing current reverses the magnetic field!", description_hi="विद्युत धारा प्रवाहित करता है; धारा उलटने पर क्षेत्र उलट जाता है। (NEEDS REVIEW)", anchor={"x": 450, "y": 175}),
            VisualPart(id="magnetic_pattern", label_en="Magnetic Field Pattern", label_hi="चुंबकीय क्षेत्र पैटर्न (NEEDS REVIEW)", description_en="Concentric circles (wire) or uniform parallel lines inside (solenoid).", description_hi="तार के चारों ओर संकेंद्री वृत्त और परिनालिका के अंदर समानांतर रेखाएँ। (NEEDS REVIEW)", anchor={"x": 650, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. Right-Hand Thumb Rule", title_hi="1. दक्षिण-हस्त अंगुष्ठ नियम (NEEDS REVIEW)", narration_en="Thumb = Current direction; curled fingers = Magnetic Field direction.", narration_hi="अंगूठा = धारा दिशा; उँगलियाँ = चुंबकीय क्षेत्र दिशा। (NEEDS REVIEW)", highlight_part_ids=["conductor", "magnetic_pattern"]),
            VisualStep(id="step-2", order=2, title_en="2. Solenoid = Electromagnet", title_hi="2. परिनालिका = विद्युत चुंबक (NEEDS REVIEW)", narration_en="Inside a Solenoid, field lines are parallel & uniform — great for making an electromagnet!", narration_hi="परिनालिका के अंदर क्षेत्र रेखाएँ समानांतर व एकसमान होती हैं। (NEEDS REVIEW)", highlight_part_ids=["magnetic_pattern"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Curated Visual (CBSE Class 10 Ch 12)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
    VisualSpec(
        id="ch12-flemings-left-hand",
        type="computed",
        chapter_code="CH12",
        title_en="Force on Conductor & Fleming's Left-Hand Rule ★",
        title_hi="चालक पर बल और फ्लेमिंग का वाम-हस्त नियम ★ (NEEDS REVIEW)",
        short_desc_en="Flip Magnetic Field or Current direction to see the Force (Motion) arrow jump using Fleming's Left-Hand Rule!",
        short_desc_hi="चुंबकीय क्षेत्र या धारा की दिशा पलटकर देखें कि चालक पर बल किस दिशा में लगता है! (NEEDS REVIEW)",
        long_desc_en=(
            "How it works: Stretch your LEFT hand's Thumb, Forefinger, and Middle finger mutually perpendicular: "
            "Forefinger = Magnetic Field (N -> S), Middle finger = Current (+ -> -), and Thumb = Force / Motion! "
            "Reversing either Field or Current reverses the Force direction — the principle behind electric motors!"
        ),
        long_desc_hi=(
            "यह कैसे काम करता है: बाएँ हाथ की तर्जनी = चुंबकीय क्षेत्र (B), मध्यमा = धारा (I), और अंगूठा = बल/गति (F) की दिशा बताता है। यही विद्युत मोटर का सिद्धांत है! (NEEDS REVIEW)"
        ),
        parameters=[
            VisualParameter(id="field_dir", label_en="Magnetic Field (0=Right N->S, 1=Left S<-N)", label_hi="चुंबकीय क्षेत्र दिशा (NEEDS REVIEW)", unit="dir", min_value=0, max_value=1, step=1, default_value=0),
            VisualParameter(id="current_dir", label_en="Current (0=Into Page, 1=Out of Page)", label_hi="धारा दिशा (NEEDS REVIEW)", unit="dir", min_value=0, max_value=1, step=1, default_value=0),
        ],
        parts=[
            VisualPart(id="left_hand_rule", label_en="Fleming's 3 Perpendicular Axes", label_hi="फ्लेमिंग के 3 लंबवत अक्ष (NEEDS REVIEW)", description_en="Thumb (Force), Forefinger (Field), Middle finger (Current) at 90 degrees.", description_hi="अंगूठा (बल), तर्जनी (क्षेत्र), मध्यमा (धारा) परस्पर लंबवत। (NEEDS REVIEW)", anchor={"x": 300, "y": 175}),
            VisualPart(id="force_arrow", label_en="Resulting Force (Motion)", label_hi="परिणामी बल (गति) (NEEDS REVIEW)", description_en="Points UP or DOWN depending on Field and Current directions.", description_hi="क्षेत्र और धारा के अनुसार ऊपर या नीचे की दिशा दिखाता है। (NEEDS REVIEW)", anchor={"x": 720, "y": 175}),
        ],
        steps=[
            VisualStep(id="step-1", order=1, title_en="1. FBI Memory Trick", title_hi="1. FBI याद रखने की ट्रिक (NEEDS REVIEW)", narration_en="Thumb = Force (F), Forefinger = Magnetic Field (B), Middle finger = Current (I).", narration_hi="अंगूठा = बल (F), तर्जनी = क्षेत्र (B), मध्यमा = धारा (I)। (NEEDS REVIEW)", highlight_part_ids=["left_hand_rule"]),
            VisualStep(id="step-2", order=2, title_en="2. Flip Either Input", title_hi="2. किसी एक दिशा को पलटें (NEEDS REVIEW)", narration_en="Flipping Field OR Current flips Force 180 degrees; flipping BOTH keeps Force the same!", narration_hi="क्षेत्र या धारा में से एक को पलटने पर बल की दिशा उलट जाती है। (NEEDS REVIEW)", highlight_part_ids=["force_arrow"]),
        ],
        misconceptions=[],
        source="BRIDGE Original Computed Visual (CBSE Class 10 Ch 12)",
        licence="CC-BY-4.0 (Draft - Pending Review)",
        status="draft",
        has_unit_tests=True,
    ),
]
