// Curated pre-20th-century archival passages by department (fresh concise translations
// from Latin, German, French, Greek, and Italian originals, plus brief 17th-19th c. excerpts).
// Each entry is drawn at most once across the entire station.

export const ARCHIVAL_TEXTS = {
  philosophy: [
    {
      author: 'Plato (c. 360 BC)',
      work: 'Timaeus, 37d',
      excerpt: 'Seeking to fashion a moving likeness of eternity, the maker ordered the heavens according to number—that enduring measure we call Time.',
    },
    {
      author: 'Aristotle (c. 340 BC)',
      work: 'Metaphysics, Book I',
      excerpt: 'It was wonder that first led human beings to philosophize, and still leads them now: first wondering at perplexities close at hand, then advancing little by little to the phases of the Moon, the courses of the Sun, and the origin of the cosmos.',
    },
    {
      author: 'Lucretius (c. 55 BC)',
      work: 'De Rerum Natura, Book II',
      excerpt: 'Through empty void the first bodies fall without rest; yet at an uncertain moment and an uncertain place they swerve by the smallest interval, without which nature would never have brought anything to birth.',
    },
    {
      author: 'Boethius (524)',
      work: 'De Consolatione Philosophiae, Book V',
      excerpt: 'Everything that is known is grasped not according to the force of the thing itself, but rather according to the faculty of those who comprehend it.',
    },
    {
      author: 'René Descartes (1641)',
      work: 'Meditationes de Prima Philosophia',
      excerpt: 'Even should an all-powerful deceiver bend every artifice to mislead me, he can never bring it about that I am nothing for so long as I think that I am something.',
    },
    {
      author: 'Baruch Spinoza (1677)',
      work: 'Ethica, Ordine Geometrico Demonstrata',
      excerpt: 'The order and connection of ideas is one and the same as the order and connection of things; mind and extension are two expressions of a single infinite substance.',
    },
    {
      author: 'Gottfried Wilhelm Leibniz (1714)',
      work: 'La Monadologie, §61',
      excerpt: 'Every simple substance is a perpetual living mirror of the universe; a mind nimble enough could read in the smallest part everything that unfolds across the whole.',
    },
    {
      author: 'John Locke (1689)',
      work: 'An Essay Concerning Human Understanding',
      excerpt: 'No mortal knowledge can reach further than experience and reflection upon the operations of our own minds furnish it with materials.',
    },
    {
      author: 'David Hume (1739)',
      work: 'A Treatise of Human Nature',
      excerpt: 'When we follow one event after another, we observe their conjunction, never a visible tie binding them together; necessity dwells in the mind that expects, not in the bodies observed.',
    },
    {
      author: 'Immanuel Kant (1781)',
      work: 'Kritik der reinen Vernunft',
      excerpt: 'Thoughts without intuited content are empty, intuitions without concepts are blind; only from their union can genuine cognition arise.',
    },
    {
      author: 'Arthur Schopenhauer (1818)',
      work: 'Die Welt als Wille und Vorstellung',
      excerpt: 'No truth is more certain than that all which exists for knowledge—this whole world—is object only in relation to a perceiving subject.',
    },
    {
      author: 'George Boole (1854)',
      work: 'An Investigation of the Laws of Thought',
      excerpt: 'The symbolic operations of algebra need not be confined to number and magnitude; they express with equal rigor the formal laws by which the intellect reasons.',
    },
    {
      author: 'Charles Sanders Peirce (1878)',
      work: 'How to Make Our Ideas Clear',
      excerpt: 'To weigh what a conception truly means, consider what sensible bearings might conceivably follow from its truth; our whole notion of those bearings is our whole notion of the object.',
    },
    {
      author: 'Gottlob Frege (1884)',
      work: 'Die Grundlagen der Arithmetik',
      excerpt: 'Never ask for the meaning of a word in isolation, but only within the context of a proposition; arithmetic is no game of marks, but an extension of pure logic.',
    },
  ],
  statistics: [
    {
      author: 'Jakob Bernoulli (1713)',
      work: 'Ars Conjectandi, Part IV',
      excerpt: 'Even the most uncertain observer, by multiplying trials without limit, may approach moral certainty as closely as any desired fraction of error.',
    },
    {
      author: 'Abraham de Moivre (1733)',
      work: 'Approximatio ad Summam Terminorum Binomii',
      excerpt: 'Though chance brings forth irregularities in small counts, over great multitudes those deviations arrange themselves beneath a symmetrical curve governed by the square root of the trials.',
    },
    {
      author: 'Leonhard Euler (1737)',
      work: 'Variae Observationes Circa Series Infinitas',
      excerpt: 'When the harmonic powers of all whole numbers are summed, the series transforms into an infinite product taken solely over the prime numbers—linking addition and indivisibility in one identity.',
    },
    {
      author: 'Thomas Bayes (1763)',
      work: 'Doctrine of Chances (Phil. Trans.)',
      excerpt: 'From the count of trials in which an unknown event has succeeded and failed, we may bound the degree of probability rightly assigned to its next occurrence.',
    },
    {
      author: 'Carl Friedrich Gauss (1809)',
      work: 'Theoria Motus Corporum Coelestium',
      excerpt: 'Out of imperfect astronomical sightings scattered by small independent disturbances, the most probable orbit is that which renders the sum of the squared residuals a minimum.',
    },
    {
      author: 'Pierre-Simon Laplace (1814)',
      work: 'Essai Philosophique sur les Probabilités',
      excerpt: 'Probability is relative in part to our ignorance, in part to our knowledge; at bottom the theory of chance is nothing other than good sense reduced to calculus.',
    },
    {
      author: 'Adolphe Quetelet (1835)',
      work: 'Sur l’Homme et le Développement de ses Facultés',
      excerpt: 'What appears capricious in a single individual reveals, when gathered across tens of thousands, a constancy rivaling the motions of celestial bodies.',
    },
    {
      author: 'Siméon Denis Poisson (1837)',
      work: 'Recherches sur la Probabilité des Jugements',
      excerpt: 'Events of extreme rarity, when given innumerable occasions to occur, still obey an exact exponential law determined solely by their mean rate.',
    },
    {
      author: 'Augusta Ada King, Countess of Lovelace (1843)',
      work: 'Notes on Sketch of the Analytical Engine',
      excerpt: 'The Analytical Engine weaves algebraic patterns just as the Jacquard loom weaves flowers and leaves; it can arrange and combine whatever relations we know how to prescribe to it.',
    },
    {
      author: 'Bernhard Riemann (1854)',
      work: 'Über die Hypothesen, welche der Geometrie zu Grunde liegen',
      excerpt: 'Space itself is only a special three-dimensional case of a multiply extended magnitude; its curvature must not be assumed from axioms alone, but sought in the binding forces of matter.',
    },
    {
      author: 'Bernhard Riemann (1859)',
      work: 'Über die Anzahl der Primzahlen unter einer gegebenen Grösse',
      excerpt: 'It seems very probable that all complex roots of the function lie along the straight line whose real part equals one half; I have set this aside for the moment after several fleeting attempts to prove it.',
    },
    {
      author: 'Georg Cantor (1883)',
      work: 'Grundlagen einer allgemeinen Mannigfaltigkeitslehre',
      excerpt: 'The essence of mathematics lies precisely in its freedom—including the freedom to distinguish an ascending hierarchy of transfinite magnitudes beyond the countable.',
    },
    {
      author: 'Richard Dedekind (1888)',
      work: 'Was sind und was sollen die Zahlen?',
      excerpt: 'Numbers are free creations of the human mind; they serve as an instrument for grasping the diversity of things more sharply and more purely.',
    },
    {
      author: 'Francis Galton (1889)',
      work: 'Natural Inheritance',
      excerpt: 'Throw a crowd of independent disturbances together and marshal the outcomes by size: out of apparent disorder steps the quiet, bell-shaped curve of error.',
    },
    {
      author: 'Henri Poincaré (1890)',
      work: 'Sur le Problème des Trois Corps',
      excerpt: 'An imperceptible discrepancy in initial position may grow until two trajectories diverge completely; prediction becomes impossible even when the governing equations are wholly deterministic.',
    },
  ],
  languages: [
    {
      author: 'Gottfried Wilhelm Leibniz (1679)',
      work: 'De Scientia Universali seu Calculo Philosophico',
      excerpt: 'If we possessed an alphabet of human thoughts—a true universal characteristic—disputes between scholars could be settled calmly at a table with the words: let us calculate.',
    },
    {
      author: 'Sir William Jones (1786)',
      work: 'Third Anniversary Discourse, Asiatic Society',
      excerpt: 'So close is the affinity among Sanskrit, Greek, and Latin in both verbal roots and grammatical forms that no philologer can examine all three without concluding they sprang from some common vanished source.',
    },
    {
      author: 'Franz Bopp (1816)',
      work: 'Über das Conjugationssystem der Sanskritsprache',
      excerpt: 'Inflections are worn fossils of older independent words; by comparing sister tongues side by side, we recover stages of speech older than any surviving monument.',
    },
    {
      author: 'Jacob Grimm (1822)',
      work: 'Deutsche Grammatik, Second Edition',
      excerpt: 'Consonants do not drift at random across centuries; they rotate in regular, interlocking shifts, each sound vacating a place that its neighbor steps forward to fill.',
    },
    {
      author: 'Jean-François Champollion (1822)',
      work: 'Lettre à M. Dacier',
      excerpt: 'Egyptian hieroglyphs are neither purely pictorial nor purely alphabetic, but a single script weaving figurative signs, symbols, and phonetic characters inside the same phrase.',
    },
    {
      author: 'Wilhelm von Humboldt (1836)',
      work: 'Über die Verschiedenheit des menschlichen Sprachbaues',
      excerpt: 'Language is no finished product, but an unceasing activity—making infinite use of finite means in order to give inward thought an audible shape.',
    },
    {
      author: 'Max Müller (1861)',
      work: 'Lectures on the Science of Language',
      excerpt: 'Grammars grow like crystals and strata before any grammarian names their rules; the comparative scholar studies speech as the geologist studies ancient rock.',
    },
    {
      author: 'Ferdinand de Saussure (1879)',
      work: 'Mémoire sur le Système Primitif des Voyelles',
      excerpt: 'Even an unattested sound may be deduced purely from the symmetries and gaps it leaves behind in the vowel alternations of descendant tongues.',
    },
  ],
  architecture: [
    {
      author: 'Leon Battista Alberti (1452)',
      work: 'De Re Aedificatoria, Book VI',
      excerpt: 'Harmonic proportion requires that nothing could be added, subtracted, or altered in an edifice without rendering the whole less consonant.',
    },
    {
      author: 'Andrea Palladio (1570)',
      work: 'I Quattro Libri dell’Architettura',
      excerpt: 'Just as in a well-formed body the members answer one another in measure, so in a hall the vaults, columns, and apertures must correspond to the purpose of the whole.',
    },
    {
      author: 'Étienne-Louis Boullée (c. 1793)',
      work: 'Architecture, Essai sur l’Art (Cenotaph for Newton)',
      excerpt: 'Imagine a vast hollow sphere pierced by slender funnels proportioned like constellations: by day the exterior daylight pricks its dark vault with the exact image of the starry sky.',
    },
    {
      author: 'John Ruskin (1849)',
      work: 'The Seven Lamps of Architecture',
      excerpt: 'Architecture is the art that so disposes and adorns the structures raised by human hands that the sight of them contributes to clarity, memory, and quietness of mind.',
    },
    {
      author: 'Gottfried Semper (1851)',
      work: 'Die vier Elemente der Baukunst',
      excerpt: 'Before stone walls stood for enclosure, woven mats and carpets divided the interior space; masonry remembers in ornament the older craft of textiles.',
    },
    {
      author: 'Owen Jones (1856)',
      work: 'The Grammar of Ornament',
      excerpt: 'True ornament springs from geometrical construction; every line upon a vault or dado should grow naturally from the structural ribs beneath it.',
    },
    {
      author: 'Eugène Viollet-le-Duc (1863)',
      work: 'Entretiens sur l’Architecture',
      excerpt: 'Give truthful form to the material at hand—iron where tension rules, terracotta and stone where compression bears—and style will emerge without disguise.',
    },
    {
      author: 'William Morris (1882)',
      work: 'Hopes and Fears for Art',
      excerpt: 'Keep nothing in your rooms that you do not recognize to be genuinely serviceable or judge to be worthy of contemplation.',
    },
  ],
  english: [
    {
      author: 'Sir Thomas More (1516)',
      work: 'De Optimo Reipublicae Statu deque Nova Insula Utopia',
      excerpt: 'To travelers sailing beyond known charts, strange commonwealths hold up a mirror in which familiar customs look suddenly questionable.',
    },
    {
      author: 'Francis Bacon (1625)',
      work: 'Essays — Of Studies',
      excerpt: 'Some books are to be tasted, others swallowed, and some few chewed and digested: read not to contradict and confute, nor to take for granted, but to weigh and consider.',
    },
    {
      author: 'John Milton (1644)',
      work: 'Areopagitica',
      excerpt: 'A good book is the precious lifeblood of a master spirit, embalmed and treasured up on purpose to a life beyond life.',
    },
    {
      author: 'Margaret Cavendish (1666)',
      work: 'The Description of a New World, Called The Blazing-World',
      excerpt: 'Joined pole to pole with our own globe spun another world lit by unfamiliar suns, where philosophers debated with telescopes, microscopes, and engines of brass.',
    },
    {
      author: 'Jonathan Swift (1726)',
      work: 'Travels into Several Remote Nations (Laputa)',
      excerpt: 'The astronomers of the flying island had one eye turned inward and the other fixed up toward the zenith, listening perpetually for disturbances among the planets.',
    },
    {
      author: 'Samuel Taylor Coleridge (1817)',
      work: 'Biographia Literaria, Chapter XIV',
      excerpt: 'The poet asks of the reader that willing suspension of disbelief for the moment, which constitutes poetic faith.',
    },
    {
      author: 'Mary Shelley (1818)',
      work: 'Frankenstein; or, The Modern Prometheus (Preface)',
      excerpt: 'Invention does not create out of void, but out of chaos; it gives form to dark, shapely substances already floating on the edges of science.',
    },
    {
      author: 'Edgar Allan Poe (1848)',
      work: 'Eureka: A Prose Poem',
      excerpt: 'So intimately is every atom bound to every star across the abyss that one cannot displace a grain of dust without sending a tremor through the farthest nebula.',
    },
    {
      author: 'Herman Melville (1851)',
      work: 'Moby-Dick; or, The Whale',
      excerpt: 'It is not plotted down on any chart; true places never are.',
    },
    {
      author: 'H. G. Wells (1895)',
      work: 'The Time Machine, Chapter I',
      excerpt: 'Any real body must have extension in four directions: length, breadth, thickness, and Duration—yet through a natural infirmity of the flesh we overlook the fourth.',
    },
  ],
  history: [
    {
      author: 'Herodotus (c. 430 BC)',
      work: 'Historiae, Book I',
      excerpt: 'These inquiries are set down so that the deeds of human beings may not be erased by time, nor great and marvelous works go unremembered.',
    },
    {
      author: 'Thucydides (c. 400 BC)',
      work: 'History of the Peloponnesian War, I.22',
      excerpt: 'This account has been composed as a possession for all time rather than a prize-piece to be heard for a single hour, since the future will resemble what has gone before.',
    },
    {
      author: 'Polybius (c. 140 BC)',
      work: 'Historiae, Book I',
      excerpt: 'Previously the affairs of the world lay scattered apart; afterward history began to move as a single connected body, every distant event bearing upon the rest.',
    },
    {
      author: 'Tacitus (c. 115)',
      work: 'Annales, Book I',
      excerpt: 'It is the historian’s office to write without bitterness and without partiality, since the motives for either lie far behind.',
    },
    {
      author: 'Ibn Khaldun (1377)',
      work: 'Al-Muqaddimah, Book I',
      excerpt: 'Cities, crafts, and sciences flourish only through cooperative association; when solidarity unravels, even the grandest monuments revert to silent ruins.',
    },
    {
      author: 'Giambattista Vico (1725)',
      work: 'Principi di Scienza Nuova',
      excerpt: 'The civil world has certainly been made by human beings, and therefore its principles can and must be recovered within the modifications of our own human mind.',
    },
    {
      author: 'Montesquieu (1734)',
      work: 'Considérations sur les Romains',
      excerpt: 'General causes—moral as well as physical—govern every commonwealth; if a single chance battle ruins a state, a deeper disposition made it fall at a single blow.',
    },
    {
      author: 'Edward Gibbon (1776)',
      work: 'Decline and Fall of the Roman Empire',
      excerpt: 'Prosperity ripened the principle of decay; the stupendous fabric yielded at last to the pressure of its own immeasurable weight.',
    },
    {
      author: 'Leopold von Ranke (1824)',
      work: 'Geschichten der romanischen und germanischen Völker',
      excerpt: 'To history has been assigned the high office of judging the past; this work attempts something humbler—merely to show how things actually stood.',
    },
    {
      author: 'Alexis de Tocqueville (1835)',
      work: 'De la Démocratie en Amérique',
      excerpt: 'A new world calls for a new political science; yet carried along a rapid current, we keep our eyes obstinately fixed on remnants of the shore.',
    },
    {
      author: 'Jules Michelet (1833)',
      work: 'Histoire de France, Preface',
      excerpt: 'Working among dusty archives, I soon perceived that those silent papers were not mere parchments, but human lives, provinces, and peoples asking to speak.',
    },
    {
      author: 'Jacob Burckhardt (1860)',
      work: 'Die Cultur der Renaissance in Italien',
      excerpt: 'Where medieval consciousness lay veiled in guild and lineage, the Renaissance workshop forged the state, the machine, and the individual alike as deliberate works of art.',
    },
  ],
  sds: [
    {
      author: 'Daniel Bernoulli (1738)',
      work: 'Specimen Theoriae Novae de Mensura Sortis',
      excerpt: 'The value of a risky prospect must not be reckoned from its bare monetary price, but from the moral utility it yields—which rises ever more slowly as wealth grows.',
    },
    {
      author: 'Montesquieu (1748)',
      work: 'De l’Esprit des Lois',
      excerpt: 'Laws are the necessary relations arising from the nature of things; to prevent abuse, institutions must be arranged so that power checks power.',
    },
    {
      author: 'Adam Smith (1759)',
      work: 'The Theory of Moral Sentiments',
      excerpt: 'We judge our own conduct only by stepping outside ourselves and asking how an impartial spectator, informed of every circumstance, would regard it.',
    },
    {
      author: 'Jean-Jacques Rousseau (1762)',
      work: 'Du Contrat Social, Book I',
      excerpt: 'Find a form of association that defends with the whole common force the person and goods of each associate, while leaving each as free as before.',
    },
    {
      author: 'Adam Smith (1776)',
      work: 'The Wealth of Nations, Book I',
      excerpt: 'Not a pin nor a woolen coat reaches us save through the uncoordinated cooperation of thousands of strangers, none of whom knows a tenth of the chain.',
    },
    {
      author: 'Marquis de Condorcet (1785)',
      work: 'Essai sur l’Application de l’Analyse aux Décisions',
      excerpt: 'Even when every voter ranks options consistently, majority rule across three choices can cycle endlessly: A beating B, B beating C, and C beating A.',
    },
    {
      author: 'Antoine Augustin Cournot (1838)',
      work: 'Recherches sur les Principes Mathématiques des Richesses',
      excerpt: 'Two rivals adjusting their outputs independently settle at a determinate equilibrium—one where neither can improve its position by moving alone.',
    },
    {
      author: 'John Stuart Mill (1843)',
      work: 'A System of Logic, Book VI',
      excerpt: 'Human actions obey causal regularities no less than the tides, yet because the concurring causes are innumerable, social science predicts tendencies rather than certainties.',
    },
    {
      author: 'William Stanley Jevons (1871)',
      work: 'The Theory of Political Economy',
      excerpt: 'Value depends entirely upon the final degree of utility: the worth of one additional unit when our urgent wants have already been supplied.',
    },
    {
      author: 'Francis Ysidro Edgeworth (1881)',
      work: 'Mathematical Psychics',
      excerpt: 'Between isolated bargaining and a crowded market lies a shrinking contract curve; as participants multiply, indeterminacy narrows to a sharp equilibrium.',
    },
    {
      author: 'Émile Durkheim (1895)',
      work: 'Les Règles de la Méthode Sociologique',
      excerpt: 'Social facts consist of ways of acting, thinking, and feeling external to the individual, endowed with a quiet power of coercion over every member.',
    },
    {
      author: 'Vilfredo Pareto (1896)',
      work: 'Cours d’Économie Politique',
      excerpt: 'Across ages and nations, distributions of resources follow a stubborn power law—and an allocation is optimal only when no one can be helped without harming another.',
    },
  ],
  civil: [
    {
      author: 'Vitruvius (c. 25 BC)',
      work: 'De Architectura, I.3',
      excerpt: 'Every sound structure must satisfy three demands together: firmitas—structural endurance; utilitas—fitness to use; and venustas—grace of proportion.',
    },
    {
      author: 'Sextus Julius Frontinus (97)',
      work: 'De Aquaeductu Urbis Romae',
      excerpt: 'Compare these indispensable stone channels carrying clear water across valleys with idle monuments celebrated in song, and judge where true engineering lies.',
    },
    {
      author: 'Leonardo da Vinci (c. 1508)',
      work: 'Codex Leicester (Notes on Water)',
      excerpt: 'Observe the motion of the surface of water, how it resembles curling hair: one part follows the main current while another coils into balancing eddies.',
    },
    {
      author: 'Galileo Galilei (1638)',
      work: 'Discorsi e Dimostrazioni Matematiche intorno a Due Nuove Scienze',
      excerpt: 'Scale a beam to twice its length while keeping its shape, and its own weight grows eightfold while its cross-sectional strength grows only fourfold.',
    },
    {
      author: 'Daniel Bernoulli (1738)',
      work: 'Hydrodynamica',
      excerpt: 'Wherever an incompressible stream narrows and accelerates through a conduit, its lateral pressure against the pipe wall correspondingly diminishes.',
    },
    {
      author: 'Leonhard Euler (1757)',
      work: 'Sur la Force des Colonnes',
      excerpt: 'A slender vertical column bears loads undisturbed up to a critical threshold proportional to the inverse square of its length, beyond which it bows suddenly sideways.',
    },
    {
      author: 'Charles-Augustin de Coulomb (1773)',
      work: 'Essai sur une Application des Règles de Maximis et Minimis',
      excerpt: 'Retaining walls fail along an inclined plane where earth thrust overcomes cohesion and friction; geometry fixes the exact wedge of maximum pressure.',
    },
    {
      author: 'John Smeaton (1791)',
      work: 'A Narrative of the Building of the Eddystone Lighthouse',
      excerpt: 'Like the trunk of an oak rooted in ledge rock, a tower battered by heavy seas must interlock every stone course by dovetails and hydraulic mortar.',
    },
    {
      author: 'Claude-Louis Navier (1826)',
      work: 'Résumé des Leçons sur la Résistance des Corps Solides',
      excerpt: 'Instead of guessing when a truss ruptures, the engineer computes the elastic deformation under working loads and keeps every fiber well within its limit.',
    },
    {
      author: 'Alexander von Humboldt (1845)',
      work: 'Kosmos — Entwurf einer physischen Weltbeschreibung',
      excerpt: 'In this great chain of causes and effects, no single fact of climate, soil, or current may be considered in isolation from the planetary whole.',
    },
    {
      author: 'Henry Darcy (1856)',
      work: 'Les Fontaines Publiques de la Ville de Dijon',
      excerpt: 'Discharge through a porous bed is directly proportional to the head difference and inversely proportional to the thickness of the filtering stratum.',
    },
    {
      author: 'George Perkins Marsh (1864)',
      work: 'Man and Nature; or, Physical Geography Modified',
      excerpt: 'Fell the mountain forest and the springs below vanish; every watershed is a delicate balance easily deranged and only slowly restored.',
    },
    {
      author: 'John Augustus Roebling (1869)',
      work: 'Long and Short Span Railway Bridges',
      excerpt: 'Unite parabolic wire suspension cables with a diagonal stay truss, and spans once deemed impossible stand rigid against gale and moving load alike.',
    },
    {
      author: 'Gustave Eiffel (1885)',
      work: 'Études sur l’Aérodynamique et les Grandes Constructions',
      excerpt: 'Before the wind itself, curve the iron uprights along the tangent of the overturning moments so that horizontal shear resolves purely along the chords.',
    },
  ],
  psychology: [
    {
      author: 'Hippocrates (c. 400 BC)',
      work: 'De Morbo Sacro',
      excerpt: 'From the brain, and from the brain alone, arise our pleasures, joys, laughter, and jests, as well as our sorrows, griefs, and wakeful anxieties.',
    },
    {
      author: 'Robert Burton (1621)',
      work: 'The Anatomy of Melancholy',
      excerpt: 'No cord or cable can draw so forcibly, or bind so fast, as an obsession fixed quietly in the imagination of a solitary scholar.',
    },
    {
      author: 'Thomas Willis (1664)',
      work: 'Cerebri Anatome',
      excerpt: 'Around the base of the brain an arterial ring joins the vessels in mutual communication, guarding perception should any single channel falter.',
    },
    {
      author: 'Julien Offray de La Mettrie (1747)',
      work: 'L’Homme Machine',
      excerpt: 'The human body is a clockwork of astonishing subtlety that winds its own springs, each state of the mind answering to a state of the nervous fibers.',
    },
    {
      author: 'Philippe Pinel (1801)',
      work: 'Traité Médico-Philosophique sur l’Aliénation Mentale',
      excerpt: 'The alienist who strikes away chains and listens patiently discovers method and wounded reason where custody saw only tumult.',
    },
    {
      author: 'Ernst Heinrich Weber (1834)',
      work: 'De Pulsu, Resorptione, Auditu et Tactu',
      excerpt: 'In comparing two weights or two tones, we perceive not the absolute difference between them, but the ratio that increment bears to the whole stimulus.',
    },
    {
      author: 'Johannes Peter Müller (1838)',
      work: 'Handbuch der Physiologie des Menschen',
      excerpt: 'Whether the optic nerve is stirred by light, pressure, or electricity, it reports luminosity alone; each sensory pathway speaks only its native tongue.',
    },
    {
      author: 'Alexander Bain (1855)',
      work: 'The Senses and the Intellect',
      excerpt: 'Memory and habit reside not in isolated cells, but in the strengthened junctions through which nervous currents divide and recombine.',
    },
    {
      author: 'Gustav Theodor Fechner (1860)',
      work: 'Elemente der Psychophysik',
      excerpt: 'As physical intensity multiplies in geometric progression, inward sensation climbs only in arithmetic steps—following the logarithm of the stimulus.',
    },
    {
      author: 'Hermann von Helmholtz (1867)',
      work: 'Handbuch der Physiologischen Optik',
      excerpt: 'Visual perception works by unconscious inference: out of flat ambiguous retinal signs, the mind continually tests hypotheses about a three-dimensional world.',
    },
    {
      author: 'Paul Broca (1861)',
      work: 'Remarques sur le Siège de la Faculté du Langage Articulé',
      excerpt: 'Comprehension may remain wholly intact while articulated speech vanishes after injury to a single convolution of the left frontal lobe.',
    },
    {
      author: 'Franz Brentano (1874)',
      work: 'Psychologie vom Empirischen Standpunkt',
      excerpt: 'Every mental phenomenon is marked by intentionality—reference toward an object: in thinking, something is thought; in desiring, something is desired.',
    },
    {
      author: 'Wilhelm Wundt (1874)',
      work: 'Grundzüge der Physiologischen Psychologie',
      excerpt: 'By timing reaction to the hundredth of a second on a brass chronoscope, we measure the duration required for simple apprehension and choice.',
    },
    {
      author: 'Hermann Ebbinghaus (1885)',
      work: 'Über das Gedächtnis',
      excerpt: 'Forgetting rushes steeply downward in the first hours after learning, then levels into a slow logarithmic trace that faint cueing can still revive.',
    },
    {
      author: 'Pierre Janet (1889)',
      work: 'L’Automatisme Psychologique',
      excerpt: 'Beneath waking attention, split-off streams of habit and memory continue to write, reckon, and respond without the subject’s awareness.',
    },
    {
      author: 'William James (1890)',
      work: 'The Principles of Psychology',
      excerpt: 'Thought never appears chopped into discrete links; it flows continuously, and the art of knowing what to overlook is the very root of attention.',
    },
    {
      author: 'Santiago Ramón y Cajal (1894)',
      work: 'Croonian Lecture — La Fine Structure des Centres Nerveux',
      excerpt: 'Nerve cells are independent arborizations touching by contiguity, not continuity; mental exercise multiplies their delicate dendritic branches like a tended garden.',
    },
  ],
};
