import type { Question, QuestionChoice } from '../types';

/**
 * Seeded PRNG (Mulberry32) so tests can verify deterministic outputs
 * while runtime practice can pass Date.now() or Math.random() seeds.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function buildChoices(
  correctText: string,
  distractors: Array<{ text: string; whyWrong: string }>,
  rng: () => number
): { choices: QuestionChoice[]; answer: number } {
  const seen = new Set<string>([correctText]);
  const items: Array<QuestionChoice & { isCorrect?: boolean }> = [
    { text: correctText, whyWrong: '', isCorrect: true },
  ];

  for (const d of distractors) {
    if (!seen.has(d.text) && items.length < 4) {
      seen.add(d.text);
      items.push({ text: d.text, whyWrong: d.whyWrong });
    }
  }

  // Guarantee 4 unique choices even if a randomized distractor collided
  let fallbackOffset = 1;
  while (items.length < 4) {
    const numMatch = correctText.match(/-?\d+(?:\.\d+)?/);
    const delta = fallbackOffset * 3;
    const candidate = numMatch
      ? correctText.replace(numMatch[0], String(Number(numMatch[0]) + delta))
      : `${correctText} (${fallbackOffset})`;
    fallbackOffset += 1;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      items.push({
        text: candidate,
        whyWrong: `This is off by +${delta} due to a carrying or addition slip in the final step.`,
      });
    }
  }

  // Fisher-Yates shuffle
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  const answer = items.findIndex((i) => i.isCorrect);
  const choices: QuestionChoice[] = items.map(({ text, whyWrong }) => ({
    text,
    whyWrong: whyWrong || '',
  }));

  return { choices, answer };
}

export function generateBasicOperations(seed: number): Question {
  const rng = createRng(seed);
  const a = randInt(rng, 12, 35);
  const b = randInt(rng, 3, 9);
  const c = randInt(rng, 2, 8);
  const d = randInt(rng, 4, 15);
  // a + b * c - d
  const ans = a + b * c - d;
  const leftToRight = (a + b) * c - d;
  const plusInsteadOfMinus = a + b * c + d;
  const offByOne = ans + 2;

  const { choices, answer } = buildChoices(
    String(ans),
    [
      { text: String(leftToRight), whyWrong: 'This adds before multiplying, violating PEMDAS/MDAS.' },
      { text: String(plusInsteadOfMinus), whyWrong: `This added ${d} instead of subtracting ${d}.` },
      { text: String(offByOne), whyWrong: 'Check your final addition and subtraction carefully.' },
    ],
    rng
  );

  return {
    id: `num-gen-basic-${seed}`,
    category: 'numerical',
    topic: 'Basic Operations',
    question: `Evaluate: ${a} + ${b} × ${c} − ${d}`,
    choices,
    answer,
    hints: [
      'Remember MDAS: Multiplication and Division come before Addition and Subtraction.',
      `First compute ${b} × ${c} = ${b * c}.`,
      `Now compute ${a} + ${b * c} − ${d}.`,
    ],
    explanation: `Following MDAS, multiply first: ${b} × ${c} = ${b * c}. Then work left to right: ${a} + ${b * c} = ${a + b * c}, and ${a + b * c} − ${d} = ${ans}.`,
    longMethod: `Step 1: ${b} × ${c} = ${b * c}\nStep 2: ${a} + ${b * c} = ${a + b * c}\nStep 3: ${a + b * c} − ${d} = ${ans}`,
    shortcut: `Combine (${a} − ${d}) = ${a - d}, then add (${b} × ${c}) = ${b * c} → ${ans}.`,
  };
}

export function generateFractions(seed: number): Question {
  const rng = createRng(seed);
  const d1 = [2, 3, 4, 5, 6][randInt(rng, 0, 4)];
  const d2 = [3, 4, 5, 6, 8][randInt(rng, 0, 4)];
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);

  const num = n1 * d2 + n2 * d1;
  const den = d1 * d2;
  const g = gcd(num, den);
  const simpNum = num / g;
  const simpDen = den / g;
  const correctText = simpDen === 1 ? `${simpNum}` : `${simpNum}/${simpDen}`;

  const naiveNum = n1 + n2;
  const naiveDen = d1 + d2;
  const ng = gcd(naiveNum, naiveDen);
  const naiveText = `${naiveNum / ng}/${naiveDen / ng}`;

  const { choices, answer } = buildChoices(
    correctText,
    [
      { text: naiveText, whyWrong: 'You cannot add numerators and denominators directly without a common denominator.' },
      { text: `${simpNum + 1}/${simpDen}`, whyWrong: 'Recheck the cross-multiplication for the numerator.' },
      { text: `${Math.max(1, simpNum - 1)}/${simpDen}`, whyWrong: 'Check your addition after converting to the LCD.' },
    ],
    rng
  );

  return {
    id: `num-gen-frac-${seed}`,
    category: 'numerical',
    topic: 'Fractions',
    question: `What is ${n1}/${d1} + ${n2}/${d2} in lowest terms?`,
    choices,
    answer,
    hints: [
      'Find a common denominator for both fractions.',
      `Use the butterfly method: (${n1}×${d2} + ${n2}×${d1}) / (${d1}×${d2}).`,
      `Simplify ${num}/${den} by dividing top and bottom by ${g}.`,
    ],
    explanation: `Convert to a common denominator (${den}): ${n1 * d2}/${den} + ${n2 * d1}/${den} = ${num}/${den}. Dividing both by ${g} gives ${correctText}.`,
    longMethod: `LCD of ${d1} and ${d2} → ${den}\n(${n1 * d2} + ${n2 * d1})/${den} = ${num}/${den}\nDivide by GCD(${num}, ${den}) = ${g} → ${correctText}`,
    shortcut: `Butterfly: (${n1}×${d2} + ${n2}×${d1}) / (${d1}×${d2}) = ${num}/${den} = ${correctText}.`,
  };
}

export function generateDecimals(seed: number): Question {
  const rng = createRng(seed);
  const aInt = randInt(rng, 12, 65);
  const bInt = randInt(rng, 2, 9);
  const a = aInt / 10; // e.g. 3.4
  const b = bInt / 10; // e.g. 0.6
  const exact = Number(((aInt * bInt) / 100).toFixed(2));
  const correctText = exact.toFixed(2);

  const { choices, answer } = buildChoices(
    correctText,
    [
      { text: (exact * 10).toFixed(2), whyWrong: 'You only moved the decimal point 1 place instead of 2 total decimal places.' },
      { text: (exact / 10).toFixed(3), whyWrong: 'You moved the decimal point one place too far to the left.' },
      { text: (exact + 0.2).toFixed(2), whyWrong: 'Recheck the integer product before placing the decimal.' },
    ],
    rng
  );

  return {
    id: `num-gen-dec-${seed}`,
    category: 'numerical',
    topic: 'Decimals',
    question: `Multiply: ${a.toFixed(1)} × ${b.toFixed(1)}`,
    choices,
    answer,
    hints: [
      'Ignore the decimal points first and multiply the whole numbers.',
      `Multiply ${aInt} × ${bInt} = ${aInt * bInt}.`,
      'Count the total decimal places (1 + 1 = 2) and place the decimal point.',
    ],
    explanation: `Multiply ${aInt} × ${bInt} = ${aInt * bInt}. Since each factor has 1 decimal place, the product has 2 decimal places: ${correctText}.`,
    longMethod: `${a.toFixed(1)} × ${b.toFixed(1)}\n= (${aInt}/10) × (${bInt}/10)\n= ${aInt * bInt}/100 = ${correctText}`,
    shortcut: `${aInt} × ${bInt} = ${aInt * bInt}, shift decimal left by 2 → ${correctText}.`,
  };
}

export function generatePercentage(seed: number): Question {
  const rng = createRng(seed);
  const rates = [10, 15, 20, 25, 30, 40];
  const rate = rates[randInt(rng, 0, rates.length - 1)];
  const base = randInt(rng, 4, 25) * 40; // divisible by 20 & 100 cleanly
  const discount = (base * rate) / 100;
  const salePrice = base - discount;

  const { choices, answer } = buildChoices(
    `₱${salePrice}`,
    [
      { text: `₱${discount}`, whyWrong: `₱${discount} is the discount amount, not the final sale price.` },
      { text: `₱${base + discount}`, whyWrong: 'This added the discount instead of subtracting it.' },
      { text: `₱${salePrice - 20}`, whyWrong: 'Double-check your subtraction from the original price.' },
    ],
    rng
  );

  return {
    id: `num-gen-pct-${seed}`,
    category: 'numerical',
    topic: 'Percentage',
    question: `An item priced at ₱${base} is on sale at ${rate}% off. What is the sale price?`,
    choices,
    answer,
    hints: [
      `A ${rate}% discount means you pay ${100 - rate}% of the original price.`,
      `Find ${rate}% of ₱${base}: (${rate}/100) × ${base} = ₱${discount}.`,
      `Subtract the discount: ₱${base} − ₱${discount}.`,
    ],
    explanation: `The discount is ${rate}% of ₱${base} = ₱${discount}. Subtracting from ₱${base} gives ₱${salePrice}.`,
    longMethod: `Discount = ${base} × ${rate / 100} = ₱${discount}\nSale Price = ${base} − ${discount} = ₱${salePrice}`,
    shortcut: `Pay ${100 - rate}% directly: ${base} × ${(100 - rate) / 100} = ₱${salePrice}.`,
  };
}

export function generateRatio(seed: number): Question {
  const rng = createRng(seed);
  const r1 = randInt(rng, 2, 5);
  const r2 = randInt(rng, 3, 7);
  const unit = randInt(rng, 5, 18);
  const total = (r1 + r2) * unit;
  const share2 = r2 * unit;
  const share1 = r1 * unit;

  const { choices, answer } = buildChoices(
    String(share2),
    [
      { text: String(share1), whyWrong: `${share1} is the first part (${r1} parts), not the second part (${r2} parts).` },
      { text: String(unit), whyWrong: `${unit} is the value of 1 part, not ${r2} parts.` },
      { text: String(share2 + unit), whyWrong: 'Recheck the total number of ratio parts.' },
    ],
    rng
  );

  return {
    id: `num-gen-ratio-${seed}`,
    category: 'numerical',
    topic: 'Ratio',
    question: `Two clerks share ${total} folders in the ratio ${r1}:${r2}. How many folders does the second clerk get?`,
    choices,
    answer,
    hints: [
      `Add the ratio parts: ${r1} + ${r2} = ${r1 + r2} total parts.`,
      `Find 1 part: ${total} ÷ ${r1 + r2} = ${unit}.`,
      `Multiply 1 part by ${r2} for the second clerk.`,
    ],
    explanation: `Total parts = ${r1} + ${r2} = ${r1 + r2}. One part = ${total} ÷ ${r1 + r2} = ${unit}. The second clerk gets ${r2} × ${unit} = ${share2}.`,
    longMethod: `${r1}x + ${r2}x = ${total}\n${r1 + r2}x = ${total} → x = ${unit}\nSecond clerk = ${r2}(${unit}) = ${share2}`,
    shortcut: `(${r2} / ${r1 + r2}) × ${total} = ${share2}.`,
  };
}

export function generateAverage(seed: number): Question {
  const rng = createRng(seed);
  const targetAvg = randInt(rng, 78, 92);
  const n1 = targetAvg - randInt(rng, 2, 6);
  const n2 = targetAvg + randInt(rng, 1, 5);
  const n3 = targetAvg - randInt(rng, 1, 4);
  const needed = targetAvg * 4 - (n1 + n2 + n3);

  const { choices, answer } = buildChoices(
    String(needed),
    [
      { text: String(targetAvg), whyWrong: 'Scoring the target average only maintains the average if previous scores already averaged that.' },
      { text: String(needed - 4), whyWrong: 'Recheck the sum of the first three scores.' },
      { text: String(needed + 3), whyWrong: 'Check 4 × target average minus the current sum.' },
    ],
    rng
  );

  return {
    id: `num-gen-avg-${seed}`,
    category: 'numerical',
    topic: 'Average',
    question: `A candidate scored ${n1}, ${n2}, and ${n3} on three quizzes. What score is needed on the 4th quiz to average ${targetAvg}?`,
    choices,
    answer,
    hints: [
      'Total sum needed = Desired Average × Number of Quizzes.',
      `Total needed = ${targetAvg} × 4 = ${targetAvg * 4}.`,
      `Subtract the current sum (${n1 + n2 + n3}) from ${targetAvg * 4}.`,
    ],
    explanation: `To average ${targetAvg} over 4 quizzes, the total must be ${targetAvg * 4}. Current sum is ${n1 + n2 + n3}, so the 4th score must be ${targetAvg * 4} − ${n1 + n2 + n3} = ${needed}.`,
    longMethod: `(${n1} + ${n2} + ${n3} + x) / 4 = ${targetAvg}\n${n1 + n2 + n3} + x = ${targetAvg * 4}\nx = ${needed}`,
    shortcut: `Track deviations from ${targetAvg}: (${n1 - targetAvg}) + (${n2 - targetAvg}) + (${n3 - targetAvg}) = ${n1 + n2 + n3 - 3 * targetAvg}. Offset it → ${targetAvg} − (${n1 + n2 + n3 - 3 * targetAvg}) = ${needed}.`,
  };
}

export function generateAge(seed: number): Question {
  const rng = createRng(seed);
  const sonNow = randInt(rng, 8, 18);
  const mult = randInt(rng, 2, 4);
  const parentNow = sonNow * mult;
  const years = randInt(rng, 4, 10);
  const parentFuture = parentNow + years;

  const { choices, answer } = buildChoices(
    `${parentFuture} years old`,
    [
      { text: `${parentNow} years old`, whyWrong: `That is the parent's current age, not in ${years} years.` },
      { text: `${sonNow + years} years old`, whyWrong: `That is the child's age in ${years} years.` },
      { text: `${parentFuture + years} years old`, whyWrong: `You added ${years} years twice.` },
    ],
    rng
  );

  return {
    id: `num-gen-age-${seed}`,
    category: 'numerical',
    topic: 'Age',
    question: `Ana is currently ${mult} times as old as her son. The sum of their current ages is ${parentNow + sonNow}. How old will Ana be in ${years} years?`,
    choices,
    answer,
    hints: [
      `Let son's age = x, so Ana's age = ${mult}x.`,
      `Solve x + ${mult}x = ${parentNow + sonNow} to find x = ${sonNow}.`,
      `Find Ana's current age (${parentNow}) and add ${years} years.`,
    ],
    explanation: `x + ${mult}x = ${parentNow + sonNow} → ${mult + 1}x = ${parentNow + sonNow} → x = ${sonNow}. Ana is ${parentNow} now, so in ${years} years she will be ${parentFuture}.`,
    longMethod: `Let son = x, Ana = ${mult}x\n${mult + 1}x = ${parentNow + sonNow} → x = ${sonNow}\nAna now = ${parentNow}; in ${years} yrs = ${parentFuture}`,
    shortcut: `Divide ${parentNow + sonNow} by ${mult + 1} = ${sonNow}; Ana = ${mult}×${sonNow} + ${years} = ${parentFuture}.`,
  };
}

export function generateWork(seed: number): Question {
  const rng = createRng(seed);
  const pairs: Array<[number, number, number]> = [
    [6, 3, 2],
    [12, 4, 3],
    [10, 15, 6],
    [12, 6, 4],
    [20, 5, 4],
  ];
  const [a, b, together] = pairs[randInt(rng, 0, pairs.length - 1)];

  const { choices, answer } = buildChoices(
    `${together} hours`,
    [
      { text: `${(a + b) / 2} hours`, whyWrong: 'You cannot average the two times; working together must be faster than the faster worker.' },
      { text: `${a + b} hours`, whyWrong: 'Adding the times means they work slower together, which is impossible.' },
      { text: `${together + 1} hours`, whyWrong: 'Recheck (A × B) ÷ (A + B).' },
    ],
    rng
  );

  return {
    id: `num-gen-work-${seed}`,
    category: 'numerical',
    topic: 'Work',
    question: `Printer A can finish a batch in ${a} hours, and Printer B can finish it in ${b} hours. Working together, how many hours will it take?`,
    choices,
    answer,
    hints: [
      `Rate of A = 1/${a} job/hr; Rate of B = 1/${b} job/hr.`,
      'Use the combined-work shortcut: (A × B) / (A + B).',
      `Compute (${a} × ${b}) ÷ (${a} + ${b}) = ${a * b} ÷ ${a + b}.`,
    ],
    explanation: `Combined rate is 1/${a} + 1/${b} = ${a + b}/${a * b} jobs/hour. Inverting gives ${a * b}/${a + b} = ${together} hours.`,
    longMethod: `1/${a} + 1/${b} = 1/t\n(${b} + ${a}) / ${a * b} = 1/t\nt = ${a * b} / ${a + b} = ${together} hours`,
    shortcut: `Product over Sum: (${a} × ${b}) / (${a} + ${b}) = ${together} hours.`,
  };
}

export function generateDistance(seed: number): Question {
  const rng = createRng(seed);
  const speed = randInt(rng, 4, 9) * 10; // 40 to 90 km/h
  const hours = randInt(rng, 2, 5);
  const distance = speed * hours;

  const { choices, answer } = buildChoices(
    `${distance} km`,
    [
      { text: `${speed + hours} km`, whyWrong: 'Distance is speed multiplied by time, not added.' },
      { text: `${Math.round(speed / hours)} km`, whyWrong: 'You divided instead of multiplying speed by time.' },
      { text: `${distance + speed} km`, whyWrong: 'Check the number of hours traveled.' },
    ],
    rng
  );

  return {
    id: `num-gen-dist-${seed}`,
    category: 'numerical',
    topic: 'Distance',
    question: `A bus travels at an average speed of ${speed} km/h for ${hours} hours. How far does it travel?`,
    choices,
    answer,
    hints: [
      'Recall the D = R × T formula (Distance = Rate × Time).',
      `Plug in Rate = ${speed} km/h and Time = ${hours} hours.`,
      `Multiply ${speed} × ${hours}.`,
    ],
    explanation: `Using Distance = Rate × Time: ${speed} km/h × ${hours} h = ${distance} km.`,
    longMethod: `D = R × T\nD = ${speed} × ${hours} = ${distance} km`,
    shortcut: `Multiply ${speed / 10} × ${hours} = ${(speed / 10) * hours}, then append 0 → ${distance} km.`,
  };
}

export function generateSimpleInterest(seed: number): Question {
  const rng = createRng(seed);
  const principal = randInt(rng, 2, 12) * 1000;
  const rate = randInt(rng, 4, 10);
  const years = randInt(rng, 2, 4);
  const interest = (principal * rate * years) / 100;

  const { choices, answer } = buildChoices(
    `₱${interest.toLocaleString()}`,
    [
      { text: `₱${(principal + interest).toLocaleString()}`, whyWrong: 'That is the total maturity amount (Principal + Interest), not the interest alone.' },
      { text: `₱${((principal * rate) / 100).toLocaleString()}`, whyWrong: `That is the interest for 1 year only, not ${years} years.` },
      { text: `₱${(interest * 2).toLocaleString()}`, whyWrong: 'Check your multiplication of P × r × t.' },
    ],
    rng
  );

  return {
    id: `num-gen-si-${seed}`,
    category: 'numerical',
    topic: 'Simple Interest',
    question: `How much simple interest is earned on ₱${principal.toLocaleString()} invested at ${rate}% per year for ${years} years?`,
    choices,
    answer,
    hints: [
      'Use the simple interest formula: I = P × r × t.',
      `Convert ${rate}% to ${rate / 100} and multiply by ₱${principal.toLocaleString()}.`,
      `Multiply the 1-year interest (₱${(principal * rate) / 100}) by ${years} years.`,
    ],
    explanation: `I = P × r × t = ${principal} × ${rate / 100} × ${years} = ₱${interest.toLocaleString()}.`,
    longMethod: `I = ${principal} × (${rate}/100) × ${years}\nI = ${(principal * rate) / 100} × ${years} = ₱${interest.toLocaleString()}`,
    shortcut: `Total rate = ${rate}% × ${years} = ${rate * years}%. ${rate * years}% of ${principal} = ₱${interest.toLocaleString()}.`,
  };
}

export function generateNumberSeries(seed: number): Question {
  const rng = createRng(seed);
  const start = randInt(rng, 2, 12);
  const stepStart = randInt(rng, 2, 5);
  const stepInc = randInt(rng, 2, 4);
  // Increasing differences: +d, +(d+k), +(d+2k), +(d+3k), +(d+4k)
  const seq = [start];
  let diff = stepStart;
  for (let i = 0; i < 4; i++) {
    seq.push(seq[seq.length - 1] + diff);
    diff += stepInc;
  }
  const nextVal = seq[seq.length - 1] + diff;

  const { choices, answer } = buildChoices(
    String(nextVal),
    [
      { text: String(seq[seq.length - 1] + diff - stepInc), whyWrong: 'This repeats the previous difference instead of increasing it.' },
      { text: String(nextVal + stepInc), whyWrong: 'This increased the difference by twice the pattern increment.' },
      { text: String(nextVal - 2), whyWrong: 'Recheck the differences between consecutive terms.' },
    ],
    rng
  );

  return {
    id: `num-gen-series-${seed}`,
    category: 'numerical',
    topic: 'Number Series',
    question: `Find the next number in the series: ${seq.join(', ')}, ___`,
    choices,
    answer,
    hints: [
      'Find the differences between consecutive numbers.',
      `The differences are +${stepStart}, +${stepStart + stepInc}, +${stepStart + 2 * stepInc}, +${stepStart + 3 * stepInc}.`,
      `The next difference is +${diff}. Add it to ${seq[seq.length - 1]}.`,
    ],
    explanation: `Each difference increases by ${stepInc}. The next difference is ${diff}, so ${seq[seq.length - 1]} + ${diff} = ${nextVal}.`,
    longMethod: `Differences: ${stepStart}, ${stepStart + stepInc}, ${stepStart + 2 * stepInc}, ${stepStart + 3 * stepInc}\nNext diff = ${diff}\n${seq[seq.length - 1]} + ${diff} = ${nextVal}`,
    shortcut: `Spot second-order difference (+${stepInc}), add ${diff} to last term → ${nextVal}.`,
  };
}

const GENERATORS: Record<string, (seed: number) => Question> = {
  'Basic Operations': generateBasicOperations,
  Fractions: generateFractions,
  Decimals: generateDecimals,
  Percentage: generatePercentage,
  Ratio: generateRatio,
  Average: generateAverage,
  Age: generateAge,
  Work: generateWork,
  Distance: generateDistance,
  'Simple Interest': generateSimpleInterest,
  'Number Series': generateNumberSeries,
};

export function generateNumericalQuestion(topic: string, seed = Date.now()): Question {
  const gen = GENERATORS[topic];
  if (!gen) {
    return generateBasicOperations(seed);
  }
  return gen(seed);
}

export function generateNumericalSet(topic: string, count: number, baseSeed = Date.now()): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < count; i++) {
    out.push(generateNumericalQuestion(topic, baseSeed + i * 997));
  }
  return out;
}
