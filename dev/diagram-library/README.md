# Topic diagram library (original, offline, vector)

55 clean educational SVG diagrams drawn from code (tools/diagram-library/*.py). They are stored as local files in `figures/`,
listed in the service-worker precache (works offline) and rasterised by the DOCX exporter, so Word exports include them.
They are original schematics (not downloaded: the build sandbox has no general web access), labelled to textbook conventions.

How questions get diagrams (tools/diagram-library/attach.py):
- one file per topic, reused for every question on that topic;
- a diagram is attached only if the question names the topic AND matches a per-diagram wording rule;
- MCQ stems stay clean; questions that point at a specific figure ("in the figure shown", given values, spectra) are NOT given a generic diagram;
- 'draw / sketch / construct / give the symbol' questions get no figure (it would reveal the answer) - they are listed in
  `question-bank-reports/diagram-library-answer-reference.csv` for answer keys. Set `ATTACH_DRAW=True` in attach.py to attach them anyway;
- 'lettered' variants (A-G, unlabelled) exist for neuron, mitochondrion, animal cell, plant cell and heart for 'label the parts' tasks.

Rebuild: `python3 tools/diagram-library/build.py && python3 tools/diagram-library/attach.py && node tools/build-precache.js`

| Subject | Diagram | File | Variant |
|---|---|---|---|
| physics | Resistors in Series | `lib-physics-series-circuit.svg` | concept |
| physics | Resistors in Parallel | `lib-physics-parallel-circuit.svg` | concept |
| physics | Potential Divider | `lib-physics-potential-divider.svg` | concept |
| physics | RC Circuit: Charging and Discharging a Capacitor | `lib-physics-rc-charge-discharge.svg` | concept |
| physics | Alternating Voltage (Sinusoidal AC) | `lib-physics-ac-waveform.svg` | concept |
| physics | Phasor Diagrams for R, C and L | `lib-physics-ac-phasors-r-c-l.svg` | concept |
| physics | Impedance Triangle for a Series RLC / RL / RC Circuit | `lib-physics-impedance-triangle.svg` | concept |
| physics | Half-Wave Rectifier | `lib-physics-half-wave-rectifier.svg` | concept |
| physics | Logic Gate Symbols | `lib-physics-logic-gate-symbols.svg` | concept |
| physics | Free-Body Diagram of a Block | `lib-physics-free-body-diagram.svg` | concept |
| physics | Magnetic Field Lines of a Bar Magnet | `lib-physics-bar-magnet-field.svg` | concept |
| physics | Charged Particle in a Uniform Magnetic Field | `lib-physics-charged-particle-in-magnetic-field.svg` | concept |
| physics | Electric Field Lines: Two Opposite Charges | `lib-physics-electric-field-opposite-charges.svg` | concept |
| physics | Reflection of Light at a Plane Mirror | `lib-physics-reflection-of-light.svg` | concept |
| physics | Image Formation by a Convex Lens | `lib-physics-convex-lens-ray-diagram.svg` | concept |
| physics | Transverse Wave: Amplitude and Wavelength | `lib-physics-transverse-wave.svg` | concept |
| physics | Wheatstone Bridge | `lib-physics-wheatstone-bridge.svg` | concept |
| chemistry | Energy Profile: Exothermic Reaction | `lib-chemistry-exothermic-energy-profile.svg` | concept |
| chemistry | Energy Profile: Endothermic Reaction | `lib-chemistry-endothermic-energy-profile.svg` | concept |
| chemistry | Effect of a Catalyst on Activation Energy | `lib-chemistry-catalyst-energy-profile.svg` | concept |
| chemistry | Maxwell–Boltzmann Distribution | `lib-chemistry-maxwell-boltzmann-distribution.svg` | concept |
| chemistry | Daniell Cell (Zn–Cu Galvanic Cell) | `lib-chemistry-daniell-cell.svg` | concept |
| chemistry | Electrolytic Cell | `lib-chemistry-electrolytic-cell.svg` | concept |
| chemistry | Simple Distillation Apparatus | `lib-chemistry-simple-distillation-apparatus.svg` | concept |
| chemistry | Shapes of s and p Orbitals | `lib-chemistry-s-and-p-orbital-shapes.svg` | concept |
| chemistry | Laboratory Hazard Symbols | `lib-chemistry-hazard-warning-symbols.svg` | concept |
| chemistry | Bohr Model of an Atom | `lib-chemistry-bohr-atom-model.svg` | concept |
| chemistry | Molecular Orbital Diagram of H₂ | `lib-chemistry-molecular-orbital-diagram-h2.svg` | concept |
| chemistry | Heating Curve of a Pure Substance | `lib-chemistry-heating-curve.svg` | concept |
| chemistry | Charles’ Law: Volume against Temperature | `lib-chemistry-charles-law-graph.svg` | concept |
| chemistry | Energy Profile of a Two-Step Reaction | `lib-chemistry-two-step-energy-profile.svg` | concept |
| biology | Structure of a Motor Neuron | `lib-biology-neuron-labelled.svg` | labelled |
| biology | Neuron: Identify and Label the Parts (A–G) | `lib-biology-neuron-lettered.svg` | lettered |
| biology | Structure of a Mitochondrion | `lib-biology-mitochondrion-labelled.svg` | labelled |
| biology | Mitochondrion: Name Structures A–G | `lib-biology-mitochondrion-lettered.svg` | lettered |
| biology | Animal Cell | `lib-biology-animal-cell-labelled.svg` | labelled |
| biology | Animal Cell: Label the Parts | `lib-biology-animal-cell-lettered.svg` | lettered |
| biology | Plant Cell | `lib-biology-plant-cell-labelled.svg` | labelled |
| biology | Plant Cell: Label the Parts | `lib-biology-plant-cell-lettered.svg` | lettered |
| biology | Structure of the Human Heart | `lib-biology-heart-labelled.svg` | labelled |
| biology | Human Heart: Label the Parts | `lib-biology-heart-lettered.svg` | lettered |
| biology | Action Potential of a Neuron | `lib-biology-action-potential.svg` | labelled |
| computer | Use Case Diagram: Online Banking System | `lib-computer-use-case-online-banking.svg` | labelled |
| computer | Sequence Diagram: Placing a Food Order | `lib-computer-sequence-food-delivery.svg` | labelled |
| computer | Waterfall Model of Software Development | `lib-computer-waterfall-model.svg` | labelled |
| computer | Flowchart Symbols | `lib-computer-flowchart-symbols.svg` | labelled |
| computer | Activity Diagram: Processing an Order | `lib-computer-activity-diagram.svg` | labelled |
| computer | Stack and Queue | `lib-computer-stack-and-queue.svg` | labelled |
| computer | Tree Data Structure | `lib-computer-binary-tree.svg` | labelled |
| maths | Venn Diagram: Two Sets | `lib-maths-venn-two-sets.svg` | labelled |
| maths | Venn Diagram: Three Sets | `lib-maths-venn-three-sets.svg` | labelled |
| maths | Right-Angled Triangle and Trigonometric Ratios | `lib-maths-right-triangle-trigonometry.svg` | labelled |
| maths | Parts of a Circle | `lib-maths-circle-parts.svg` | labelled |
| maths | Angle at the Centre and at the Circumference | `lib-maths-inscribed-angle-theorem.svg` | labelled |
| maths | Argand Diagram | `lib-maths-argand-diagram.svg` | labelled |
