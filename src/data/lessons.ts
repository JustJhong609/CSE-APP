import type { CategoryId, Lesson } from '../types';

export const LESSONS: Lesson[] = [
  {
    id: 'les-num-basic',
    category: 'numerical',
    topic: 'Basic Operations',
    title: 'Order of Operations (PEMDAS / MDAS)',
    shortLesson:
      'Always evaluate Parentheses first, then Exponents, then Multiplication & Division from left to right, and finally Addition & Subtraction from left to right.',
    shortcut:
      'Group multiplication/division terms mentally first, then combine positive and negative terms in one pass.',
    memoryAid: 'P-E-(MD)-(AS): MD and AS are pairs—never force M before D if D appears first on the left.',
    workedExample: {
      problem: 'Evaluate 36 ÷ 6 × 3 + 5',
      steps: [
        'Divide left to right first: 36 ÷ 6 = 6',
        'Multiply next: 6 × 3 = 18',
        'Add last: 18 + 5 = 23',
      ],
      answer: '23',
    },
    whenTrickFails:
      'Grouping terms fails if you ignore a minus sign right before parentheses, e.g., 10 − (4 + 2) is 4, not 8.',
  },
  {
    id: 'les-num-frac',
    category: 'numerical',
    topic: 'Fractions',
    title: 'Fast Fraction Operations',
    shortLesson:
      'To add or subtract fractions, they must share a common denominator. To multiply, multiply straight across. To divide, flip the second fraction and multiply.',
    shortcut:
      'Butterfly Method for a/b + c/d: numerator is (ad + bc), denominator is bd, then simplify.',
    memoryAid: 'Keep–Change–Flip for dividing fractions.',
    workedExample: {
      problem: 'Compute 2/3 + 1/4',
      steps: [
        'Cross-multiply: (2 × 4) + (1 × 3) = 8 + 3 = 11',
        'Multiply denominators: 3 × 4 = 12',
        'Combine: 11/12 (already in lowest terms)',
      ],
      answer: '11/12',
    },
    whenTrickFails:
      'Butterfly creates large numbers when denominators share a factor (like 1/12 + 1/18). Use LCD (36) instead so you avoid big simplifications.',
  },
  {
    id: 'les-num-dec',
    category: 'numerical',
    topic: 'Decimals',
    title: 'Multiplying & Dividing Decimals',
    shortLesson:
      'For multiplication, ignore decimal points, multiply as whole numbers, then restore the total count of decimal places. For division, shift both decimals right until the divisor is a whole number.',
    shortcut: 'Count total decimal digits before multiplying; estimate magnitude to sanity-check.',
    memoryAid: 'Multiply = Count & Shift; Divide = Slide Both Right.',
    workedExample: {
      problem: 'Multiply 2.4 × 0.5',
      steps: [
        'Multiply whole numbers: 24 × 5 = 120',
        'Total decimal places: 1 + 1 = 2',
        'Place decimal: 1.20 = 1.2',
      ],
      answer: '1.2',
    },
    whenTrickFails:
      'Trailing zeros like 120 → 1.20 still count when placing the decimal! Dropping the zero before shifting causes a 10× error.',
  },
  {
    id: 'les-num-pct',
    category: 'numerical',
    topic: 'Percentage',
    title: 'Percentages, Discounts & Percent Change',
    shortLesson:
      'Percent means "per 100". Percent change is always (Change ÷ Original) × 100%. For discounts, multiply by (100% − discount%).',
    shortcut: 'Find 10% by shifting the decimal left once; halve it for 5%, double it for 20%.',
    memoryAid: 'Change over ORIGINAL—never over the new value.',
    workedExample: {
      problem: 'A ₱800 jacket is 25% off. What is the sale price?',
      steps: [
        'You pay 100% − 25% = 75% (which is 3/4)',
        'Compute 3/4 of 800 = 3 × 200 = ₱600',
      ],
      answer: '₱600',
    },
    whenTrickFails:
      'Successive discounts (e.g., 20% off then 10% off) do NOT add to 30% off—you pay 0.80 × 0.90 = 0.72 (28% total discount).',
  },
  {
    id: 'les-num-ratio',
    category: 'numerical',
    topic: 'Ratio',
    title: 'Part-to-Part & Part-to-Whole Ratios',
    shortLesson:
      'When a total is shared in ratio a:b, add the parts (a + b), divide the total by that sum to get 1 part, then multiply.',
    shortcut: 'Share = (Target Parts / Total Parts) × Total Amount.',
    memoryAid: 'Add → Divide → Multiply.',
    workedExample: {
      problem: 'Split ₱1,500 in the ratio 2:3. Find the larger share.',
      steps: [
        'Total parts = 2 + 3 = 5',
        '1 part = ₱1,500 ÷ 5 = ₱300',
        'Larger share = 3 × ₱300 = ₱900',
      ],
      answer: '₱900',
    },
    whenTrickFails:
      'If the problem gives the DIFFERENCE between shares instead of the total, divide by (b − a), not (a + b).',
  },
  {
    id: 'les-num-avg',
    category: 'numerical',
    topic: 'Average',
    title: 'Arithmetic Mean & Missing Score',
    shortLesson: 'Average = Sum ÷ Count, which means Sum = Average × Count.',
    shortcut: 'Use deviation balancing: surpluses above the target average must cancel deficits below it.',
    memoryAid: 'T = A × N (Total = Average × Number of items).',
    workedExample: {
      problem: 'Scores: 80, 84, 82. What 4th score gives an average of 85?',
      steps: [
        'Total needed = 85 × 4 = 340',
        'Current sum = 80 + 84 + 82 = 246',
        '4th score = 340 − 246 = 94',
      ],
      answer: '94',
    },
    whenTrickFails:
      'Average speed for a round trip is NOT the simple average of the two speeds—use Total Distance ÷ Total Time.',
  },
  {
    id: 'les-num-age',
    category: 'numerical',
    topic: 'Age',
    title: 'Age Word Problems',
    shortLesson:
      'Anchor variables to PRESENT ages. Moving forward t years adds t to everyone; moving back subtracts t.',
    shortcut: 'The age difference between two people NEVER changes over time.',
    memoryAid: 'Set Present = x, then shift (+t or −t) for every person.',
    workedExample: {
      problem: 'Ben is 3× as old as Leo. Sum of ages is 48. Find Ben’s age.',
      steps: [
        'Let Leo = x, Ben = 3x',
        'x + 3x = 48 → 4x = 48 → x = 12',
        'Ben = 3(12) = 36',
      ],
      answer: '36 years old',
    },
    whenTrickFails:
      'Always re-read whether the question asks for PRESENT age or FUTURE/PAST age before picking a choice.',
  },
  {
    id: 'les-num-work',
    category: 'numerical',
    topic: 'Work',
    title: 'Combined Work Rate Problems',
    shortLesson:
      'If someone finishes a job in t hours, their rate is 1/t job per hour. Add rates when working together.',
    shortcut: 'For two workers A and B: Time together = (A × B) ÷ (A + B).',
    memoryAid: 'Product over Sum for 2 workers.',
    workedExample: {
      problem: 'A finishes in 6 hrs, B in 3 hrs. How long together?',
      steps: ['(6 × 3) ÷ (6 + 3) = 18 ÷ 9 = 2 hours'],
      answer: '2 hours',
    },
    whenTrickFails:
      'Product-over-Sum only works for TWO workers starting and finishing together. For 3 workers or staggered starts, use 1/A + 1/B + 1/C.',
  },
  {
    id: 'les-num-dist',
    category: 'numerical',
    topic: 'Distance',
    title: 'Distance, Rate, and Time',
    shortLesson: 'Distance = Rate × Time (D = R × T). Keep units consistent (km/h with hours).',
    shortcut: 'Opposite directions → ADD speeds. Same direction (chasing) → SUBTRACT speeds.',
    memoryAid: 'D-R-T triangle: cover what you need.',
    workedExample: {
      problem: 'Two cars leave at 50 km/h and 70 km/h in opposite directions. Distance apart after 2 hours?',
      steps: ['Combined speed = 50 + 70 = 120 km/h', 'Distance = 120 × 2 = 240 km'],
      answer: '240 km',
    },
    whenTrickFails:
      'Watch out for minutes mixed with km/h! Convert 30 minutes to 0.5 hours before multiplying.',
  },
  {
    id: 'les-num-si',
    category: 'numerical',
    topic: 'Simple Interest',
    title: 'Simple Interest (I = Prt)',
    shortLesson:
      'Simple interest grows only on the original principal: I = P × r × t, where r is annual rate in decimal and t is in years.',
    shortcut: 'Combine r × t into a single total percentage first (e.g., 5% for 3 yrs = 15% of P).',
    memoryAid: 'I-P-R-T ("I Pretty" = Principal × Rate × Time).',
    workedExample: {
      problem: '₱10,000 at 6% for 2 years. Find the interest.',
      steps: ['Total rate = 6% × 2 = 12%', '12% of ₱10,000 = ₱1,200'],
      answer: '₱1,200',
    },
    whenTrickFails:
      'If time is given in months (e.g., 6 months), divide by 12 (t = 6/12 = 0.5). Also check if the question asks for Maturity Value (P + I) instead of I.',
  },
  {
    id: 'les-num-series',
    category: 'numerical',
    topic: 'Number Series',
    title: 'Spotting Number Series Patterns',
    shortLesson:
      'Check differences between consecutive terms first. If differences aren’t constant, check second-level differences, ratios (×/÷), or alternating interleaved sequences.',
    shortcut: 'Write the differences right underneath the gaps—patterns jump out immediately.',
    memoryAid: 'D-R-A: Differences → Ratios → Alternating.',
    workedExample: {
      problem: '2, 5, 10, 17, 26, ___',
      steps: ['Differences: +3, +5, +7, +9', 'Next difference is +11', '26 + 11 = 37'],
      answer: '37',
    },
    whenTrickFails:
      'If a series jumps up and down (e.g., 2, 10, 4, 8, 6, 6), don’t force one rule—split odd positions and even positions.',
  },
  {
    id: 'les-ver-vocab',
    category: 'verbal',
    topic: 'Vocabulary',
    title: 'Context Clues (English & Filipino)',
    shortLesson:
      'Use surrounding words, tone (+/−), and root words (salitang-ugat) to infer meaning without memorizing a whole dictionary.',
    shortcut: 'Cover the choices, predict your own simple word for the blank/bold word, then match.',
    memoryAid: 'Predict first, peek second.',
    workedExample: {
      problem: 'The frugal clerk brought homemade lunch daily to save money.',
      steps: ['Clue: "to save money"', 'Predict: thrifty / economical'],
      answer: 'Thrifty',
    },
    whenTrickFails:
      'Watch out for contrast words like "unlike", "although", or "ngunit"—they flip the clue to the OPPOSITE meaning.',
  },
  {
    id: 'les-ver-gram',
    category: 'verbal',
    topic: 'Grammar',
    title: 'Subject-Verb Agreement & Nang/Ng',
    shortLesson:
      'Ignore prepositional phrases between subject and verb. In Filipino, use "nang" for manner/time/reason and "ng" before nouns.',
    shortcut: 'Cross out "of the...", "along with...", "as well as..." to expose the true subject.',
    memoryAid: 'NANG = Paano / Kailan; NG = Ano / Kanino.',
    workedExample: {
      problem: 'The list of requirements (is / are) posted online.',
      steps: ['Cross out "of requirements"', 'True subject is "list" (singular) → is'],
      answer: 'is',
    },
    whenTrickFails:
      'With "either...or" and "neither...nor", do NOT cross out the second noun—match the verb to the nearer subject.',
  },
  {
    id: 'les-ver-sc',
    category: 'verbal',
    topic: 'Sentence Completion',
    title: 'Signal Words & Logical Flow',
    shortLesson:
      'Transition words tell you whether the blank continues the idea (moreover, therefore) or reverses it (although, however, yet).',
    shortcut: 'Tag each clause as (+) or (−) based on the signal word.',
    memoryAid: 'Same sign for "and/because"; Flip sign for "but/although".',
    workedExample: {
      problem: 'Despite the heavy rain, the volunteers remained ___.',
      steps: ['"Despite" flips the negative rain to a positive attitude', 'Pick: determined / enthusiastic'],
      answer: 'determined',
    },
    whenTrickFails:
      'Double negatives ("not uncommon") flip the polarity twice—read carefully!',
  },
  {
    id: 'les-ver-po',
    category: 'verbal',
    topic: 'Paragraph Organization',
    title: 'Finding Anchors & Pronoun Links',
    shortLesson:
      'Find the topic sentence (broadest, no orphan pronouns like "This" or "Therefore"), then chain pronoun references and time markers.',
    shortcut: 'Spot the opener and closer first—usually eliminates 2 to 3 choices instantly.',
    memoryAid: 'Intro (no orphan pronoun) → Bridge → Conclusion ("Therefore / As a result").',
    workedExample: {
      problem: 'Link: (A) "This system..." and (B) "The agency built a digital system."',
      steps: ['"This system" must immediately follow the sentence introducing "a digital system" (B → A).'],
      answer: 'B before A',
    },
    whenTrickFails:
      'Sometimes a paragraph starts with a chronological opener ("Previously...") rather than a definition—check the timeline.',
  },
  {
    id: 'les-ver-rc',
    category: 'verbal',
    topic: 'Reading Comprehension',
    title: 'Main Idea vs. Supporting Details',
    shortLesson:
      'The main idea covers the whole passage without being too narrow (just one example) or too extreme ("always", "never", "only").',
    shortcut: 'Read the question stem BEFORE the passage so you know what to hunt for.',
    memoryAid: 'Beware extreme words: always, never, all, only.',
    workedExample: {
      problem: 'Passage lists 3 ways trees cool cities.',
      steps: ['Main idea = Trees help cool urban areas (not just "shade is nice").'],
      answer: 'Broad, accurate summary',
    },
    whenTrickFails:
      'If a passage explicitly quotes an absolute rule ("All citizens must..."), an extreme word CAN be correct—always verify in the text.',
  },
  {
    id: 'les-ana-analogy',
    category: 'analytical',
    topic: 'Analogies',
    title: 'The Bridge Sentence Method',
    shortLesson:
      'Build a short, exact sentence connecting the first pair, then test the second pair in the exact same order.',
    shortcut: 'Check part-of-speech and direction (A→B must match C→D, never flipped).',
    memoryAid: 'Same Bridge, Same Direction.',
    workedExample: {
      problem: 'SCALPEL : SURGEON :: GAVEL : ___',
      steps: ['Bridge: A scalpel is a tool used by a surgeon.', 'A gavel is a tool used by a JUDGE.'],
      answer: 'JUDGE',
    },
    whenTrickFails:
      'If two choices fit a vague bridge ("is related to"), make your bridge more specific.',
  },
  {
    id: 'les-ana-logic',
    category: 'analytical',
    topic: 'Logic',
    title: 'Syllogisms & Necessary Conclusions',
    shortLesson:
      'Stick strictly to what the premises prove—never bring in outside real-world assumptions.',
    shortcut: 'Draw quick nested or overlapping circles (Venn diagram) in 5 seconds.',
    memoryAid: 'All A are B does NOT mean All B are A.',
    workedExample: {
      problem: 'All roses are flowers. Some flowers fade quickly. Must some roses fade quickly?',
      steps: ['The "some flowers" could be outside the roses circle.', 'So it is NOT guaranteed.'],
      answer: 'No, cannot be concluded',
    },
    whenTrickFails:
      'Everyday English uses "some" to mean "not all", but in formal logic "some" means "at least one (possibly all)".',
  },
  {
    id: 'les-ana-assump',
    category: 'analytical',
    topic: 'Assumptions and Conclusions',
    title: 'The Negation Test for Assumptions',
    shortLesson:
      'An assumption is an unstated premise that MUST be true for the argument to hold.',
    shortcut: 'Negate the choice: if the argument collapses, that choice is the true assumption.',
    memoryAid: 'Negate it → Argument breaks = True Assumption.',
    workedExample: {
      problem: '"Install solar panels to lower our electricity bill."',
      steps: ['Negate: "Solar panels do not reduce electricity costs." → Plan collapses!'],
      answer: 'Solar panels reduce electricity costs',
    },
    whenTrickFails:
      'Don’t confuse a CONCLUSION (what follows from the evidence) with an ASSUMPTION (what the argument relies on beforehand).',
  },
  {
    id: 'les-ana-abs',
    category: 'analytical',
    topic: 'Abstract Reasoning',
    title: 'Isolate One Visual Element at a Time',
    shortLesson:
      'Track shape, rotation, shading, and count separately instead of staring at the whole figure.',
    shortcut: 'Use the easiest element (like dot position or shading toggle) to eliminate 2–3 options fast.',
    memoryAid: 'S-R-S-C: Shape, Rotation, Shading, Count.',
    workedExample: {
      problem: 'Arrow rotates 90° clockwise each step: Up, Right, Down, ___',
      steps: ['90° clockwise from Down is Left.'],
      answer: 'Left',
    },
    whenTrickFails:
      'Watch for elements that alternate (e.g., +90°, +180°, +90°) rather than moving at a constant step.',
  },
  {
    id: 'les-ana-data',
    category: 'analytical',
    topic: 'Data Interpretation',
    title: 'Reading Tables & Charts Quickly',
    shortLesson:
      'Read the title, axis units (thousands? millions?), and legend before touching any numbers.',
    shortcut: 'Round to friendly numbers to estimate when answer choices are far apart.',
    memoryAid: 'Units first, math second.',
    workedExample: {
      problem: 'Sales: 200, 300, 500. Share of the 500 bar?',
      steps: ['Total = 1,000', '500 / 1,000 = 50%'],
      answer: '50%',
    },
    whenTrickFails:
      'Do not round aggressively when two choices are within 1–2% of each other—compute exact values.',
  },
  {
    id: 'les-gen-const',
    category: 'general-info',
    topic: '1987 Constitution',
    title: 'Core Articles of the 1987 Constitution',
    shortLesson:
      'Focus on Article II (State Policies), Article III (Bill of Rights), Article VI–VIII (Three Branches), and Article IX (Constitutional Commissions: CSC, COMELEC, COA).',
    shortcut: 'Memorize term lengths: President (6, no re-election), Senator (6, max 2 consecutive), Rep (3, max 3 consecutive).',
    memoryAid: '6-6-3 for Pres–Sen–Rep.',
    workedExample: {
      problem: 'Who is the central personnel agency of government?',
      steps: ['Article IX-B, Section 3 → Civil Service Commission (CSC).'],
      answer: 'Civil Service Commission',
    },
    whenTrickFails:
      'Remember that the Commission on Human Rights (CHR) is under Article XIII, NOT one of the three Article IX Constitutional Commissions.',
  },
  {
    id: 'les-gen-ra6713',
    category: 'general-info',
    topic: 'RA 6713',
    title: 'Code of Conduct & Ethical Standards (RA 6713)',
    shortLesson:
      'RA 6713 sets 8 Norms of Conduct, the 15-working-day reply rule, SALN filing, and prohibitions against conflicts of interest and soliciting gifts.',
    shortcut: 'Key numbers: 8 Norms, 15 working days to reply, SALN filed on/before April 30 annually.',
    memoryAid: '8 Norms · 15 Working Days · April 30 SALN.',
    workedExample: {
      problem: 'Within how many working days must officials reply to public letters?',
      steps: ['Section 5(a) of RA 6713 → 15 working days.'],
      answer: '15 working days',
    },
    whenTrickFails:
      'Distinguish working days (15) from calendar days—exam distractors love swapping them.',
  },
  {
    id: 'les-gen-hr',
    category: 'general-info',
    topic: 'Peace and Human Rights',
    title: 'Bill of Rights & Universal Human Rights',
    shortLesson:
      'Article III protects due process, equal protection, free speech, privacy, bail, and protection against self-incrimination and double jeopardy.',
    shortcut: 'Pair the right with its trigger phrase (e.g., "witness against himself" → self-incrimination).',
    memoryAid: 'Due Process = Notice + Hearing.',
    workedExample: {
      problem: 'Protection from being tried twice for the same offense?',
      steps: ['Article III, Section 21 → Right against double jeopardy.'],
      answer: 'Double jeopardy',
    },
    whenTrickFails:
      'Remember that the Bill of Rights primarily restricts GOVERNMENT action against individuals.',
  },
  {
    id: 'les-gen-env',
    category: 'general-info',
    topic: 'Environmental Protection',
    title: 'Key Philippine Environmental Laws',
    shortLesson:
      'Know the big three: RA 8749 (Clean Air), RA 9003 (Ecological Solid Waste Management), and RA 9275 (Clean Water), plus RA 9729 (Climate Change Act).',
    shortcut: 'Chronological order: 8749 Air (1999) → 9003 Waste (2000) → 9275 Water (2004).',
    memoryAid: 'Air (8749) · Waste (9003) · Water (9275).',
    workedExample: {
      problem: 'Which law mandates waste segregation at source?',
      steps: ['Solid waste = RA 9003.'],
      answer: 'RA 9003',
    },
    whenTrickFails:
      'Don’t mix up RA 9003 (Solid Waste) with RA 6969 (Toxic Substances & Hazardous Waste).',
  },
];

export function getLessonForTopic(category: CategoryId, topic: string): Lesson | undefined {
  return LESSONS.find((l) => l.category === category && l.topic === topic);
}

export function getLessonsByCategory(category: CategoryId): Lesson[] {
  return LESSONS.filter((l) => l.category === category);
}
