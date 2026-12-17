import type { MathProblem, SolStandard } from '../types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fmtSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

function buildNumericDistractors(answer: number, candidates: number[]): string[] {
  const set = new Set<number>();
  for (const c of candidates) {
    if (c !== answer && c >= -36 && c <= 36) {
      set.add(c);
    }
    if (set.size >= 3) break;
  }
  const offsets = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5];
  let guard = 0;
  while (set.size < 3 && guard < 40) {
    guard++;
    const delta = pick(offsets);
    const alt = answer + delta;
    if (alt !== answer && alt >= -30 && alt <= 30) {
      set.add(alt);
    }
  }
  return Array.from(set).slice(0, 3).map(String);
}

// ---------------------------------------------------------------------------
// 6.CE.2: Add, subtract, multiply, divide two integers, absolute value bars,
//         and short 1-step / 2-step contextual word problems
// ---------------------------------------------------------------------------

function genAddSimple(): MathProblem {
  const a = randInt(-10, 10);
  let b = randInt(-10, 10);
  if (a >= 0 && b >= 0) {
    // Ensure at least one negative integer for Grade 6 integer practice
    b = -randInt(2, 10);
  }
  const ans = a + b;
  const prompt = b < 0 ? `${a} + (${b}) = ?` : `${a} + ${b} = ?`;
  const distractors = buildNumericDistractors(ans, [
    -ans,
    a - b,
    Math.abs(a) + Math.abs(b),
    ans + 2,
    ans - 2,
  ]);
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `${a} + ${fmtSigned(b)} = ${ans}`,
    difficulty: 1,
  };
}

function genSubtractBasic(): MathProblem {
  let a = randInt(-9, 7);
  let b = randInt(2, 10);
  if (a >= 0 && a >= b) {
    // Ensure we cross zero into negative integers for Grade 6 practice
    b = a + randInt(2, 9);
  }
  const ans = a - b;
  const prompt = `${a} - ${b} = ?`;
  const distractors = buildNumericDistractors(ans, [
    -ans,
    a + b,
    b - a,
    ans + 1,
    ans - 1,
  ]);
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `${a} - ${b} = ${ans}`,
    difficulty: 1,
  };
}

function genSubtractNegative(): MathProblem {
  const a = randInt(-10, 10);
  const b = -randInt(1, 10);
  const ans = a - b; // a + |b|
  const prompt = `${a} - (${b}) = ?`;
  const distractors = buildNumericDistractors(ans, [
    a + b, // common error: subtracting instead of adding
    -ans,
    -(Math.abs(a) + Math.abs(b)),
    ans - 2,
  ]);
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `${a} - (${b}) = ${a} + ${Math.abs(b)} = ${ans}`,
    difficulty: 2,
  };
}

function genMultiplyIntegers(): MathProblem {
  const a = randInt(-7, 7) || -3;
  let b = randInt(-6, 6) || -4;
  if (a > 0 && b > 0) b = -b;
  const ans = a * b;
  const prompt = `${fmtSigned(a)} × ${fmtSigned(b)} = ?`;
  const distractors = buildNumericDistractors(ans, [
    -ans,
    a + b,
    ans + Math.abs(a),
    ans - Math.abs(b),
  ]);
  const rule =
    a < 0 && b < 0
      ? 'negative × negative = positive'
      : 'different signs = negative';
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `${rule} → ${ans}`,
    difficulty: 2,
  };
}

function genDivideIntegers(): MathProblem {
  const divisor = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  let quotient = randInt(-6, 6);
  if (quotient === 0) quotient = -3;
  if (divisor > 0 && quotient > 0) quotient = -quotient;
  const dividend = divisor * quotient;
  const prompt = `${dividend} ÷ ${fmtSigned(divisor)} = ?`;
  const distractors = buildNumericDistractors(quotient, [
    -quotient,
    quotient + 1,
    quotient - 1,
    dividend - divisor,
  ]);
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(quotient),
    numericValue: quotient,
    distractors,
    hint: `${dividend} ÷ ${fmtSigned(divisor)} = ${quotient}`,
    difficulty: 2,
  };
}

function genAbsoluteValueExpr(): MathProblem {
  const variant = randInt(0, 2);
  if (variant === 0) {
    // -|a - b|
    const a = randInt(2, 9);
    const b = a + randInt(2, 7); // inside is negative
    const inside = a - b;
    const ans = -Math.abs(inside);
    const prompt = `-|${a} - ${b}| = ?`;
    const distractors = buildNumericDistractors(ans, [
      Math.abs(inside), // forgot outer negative
      a + b,
      -(a + b),
      ans - 1,
    ]);
    return {
      sol: '6.CE.2',
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `|${inside}| = ${Math.abs(inside)}, then negate → ${ans}`,
      difficulty: 3,
    };
  }
  if (variant === 1) {
    // |a + b|
    const a = -randInt(3, 10);
    const b = randInt(1, 12);
    const inside = a + b;
    const ans = Math.abs(inside);
    const prompt = `|${a} + ${b}| = ?`;
    const distractors = buildNumericDistractors(ans, [
      -ans,
      Math.abs(a) + Math.abs(b),
      Math.abs(a) - b,
      ans + 2,
    ]);
    return {
      sol: '6.CE.2',
      prompt,
      answer: String(ans),
      numericValue: ans,
      distractors,
      hint: `|${a} + ${b}| = |${inside}| = ${ans}`,
      difficulty: 3,
    };
  }
  // |-a| - b
  const a = -randInt(3, 10);
  const b = randInt(4, 12);
  const ans = Math.abs(a) - b;
  const prompt = `|${a}| - ${b} = ?`;
  const distractors = buildNumericDistractors(ans, [
    a - b,
    Math.abs(a) + b,
    -ans,
    ans + 2,
  ]);
  return {
    sol: '6.CE.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `|${a}| = ${Math.abs(a)}, then ${Math.abs(a)} - ${b} = ${ans}`,
    difficulty: 3,
  };
}

function genWordProblem(): MathProblem {
  const templates: Array<() => MathProblem> = [
    () => {
      const start = -randInt(3, 12);
      const rise = randInt(5, 16);
      const ans = start + rise;
      return {
        sol: '6.CE.2',
        prompt: `Temp ${start}°F rises ${rise}°F. Now?`,
        answer: String(ans),
        numericValue: ans,
        distractors: buildNumericDistractors(ans, [
          start - rise,
          -ans,
          rise - Math.abs(start) + 2,
        ]),
        hint: `${start} + ${rise} = ${ans}°F`,
        difficulty: 3,
      };
    },
    () => {
      const depth = -randInt(6, 15);
      const dive = randInt(3, 9);
      const ans = depth - dive;
      return {
        sol: '6.CE.2',
        prompt: `Diver at ${depth}m dives ${dive}m deeper?`,
        answer: String(ans),
        numericValue: ans,
        distractors: buildNumericDistractors(ans, [
          depth + dive,
          -ans,
          dive - Math.abs(depth),
        ]),
        hint: `${depth} - ${dive} = ${ans}m`,
        difficulty: 3,
      };
    },
    () => {
      const start = randInt(4, 10);
      const drop = randInt(8, 16);
      const ans = start - drop;
      return {
        sol: '6.CE.2',
        prompt: `Elevation ${start}m drops ${drop}m. Now?`,
        answer: String(ans),
        numericValue: ans,
        distractors: buildNumericDistractors(ans, [
          -ans,
          start + drop,
          ans - 2,
        ]),
        hint: `${start} - ${drop} = ${ans}m`,
        difficulty: 3,
      };
    },
    () => {
      const owe = -randInt(5, 12);
      const earn = randInt(10, 20);
      const spend = randInt(2, 6);
      const ans = owe + earn - spend;
      return {
        sol: '6.CE.2',
        prompt: `Start $${owe}, earn $${earn}, spend $${spend}?`,
        answer: String(ans),
        numericValue: ans,
        distractors: buildNumericDistractors(ans, [
          owe + earn + spend,
          -ans,
          earn - spend,
        ]),
        hint: `${owe} + ${earn} - ${spend} = ${ans}`,
        difficulty: 3,
      };
    },
  ];
  return pick(templates)();
}

// ---------------------------------------------------------------------------
// 6.NS.2: Absolute value as distance from zero, comparing & ordering integers
// ---------------------------------------------------------------------------

function genAbsoluteDistance(): MathProblem {
  const n = -randInt(3, 18);
  const ans = Math.abs(n);
  const useWord = Math.random() < 0.55;
  const prompt = useWord ? `Distance of ${n} from 0?` : `|${n}| = ?`;
  const distractors = buildNumericDistractors(ans, [n, ans - 1, ans + 1, 0]);
  return {
    sol: '6.NS.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `Absolute value is distance from 0: |${n}| = ${ans}`,
    difficulty: 1,
  };
}

function genCompareIntegers(): MathProblem {
  const findGreatest = Math.random() < 0.5;
  const pool = new Set<number>();
  // Include mostly negative integers so students practice negative ordering!
  while (pool.size < 4) {
    pool.add(randInt(-16, 4));
  }
  const nums = Array.from(pool);
  const ans = findGreatest ? Math.max(...nums) : Math.min(...nums);
  const distractors = nums.filter((x) => x !== ans).map(String);
  const prompt = findGreatest
    ? `Eat the GREATEST integer!`
    : `Eat the LEAST integer!`;
  return {
    sol: '6.NS.2',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: findGreatest
      ? `${ans} is farthest right on the number line`
      : `${ans} is farthest left on the number line`,
    difficulty: 2,
  };
}

// ---------------------------------------------------------------------------
// 6.MG.3: Coordinate Plane — Quadrants I–IV and x/y coordinates
// ---------------------------------------------------------------------------

function genQuadrantQuestion(): MathProblem {
  const quadrants: Array<{ q: string; sx: number; sy: number; desc: string }> = [
    { q: 'I', sx: 1, sy: 1, desc: '(+, +) → Quadrant I' },
    { q: 'II', sx: -1, sy: 1, desc: '(-, +) → Quadrant II' },
    { q: 'III', sx: -1, sy: -1, desc: '(-, -) → Quadrant III' },
    { q: 'IV', sx: 1, sy: -1, desc: '(+, -) → Quadrant IV' },
  ];
  const chosen = pick(quadrants);
  const x = chosen.sx * randInt(1, 8);
  const y = chosen.sy * randInt(1, 6);
  const distractors = quadrants
    .filter((item) => item.q !== chosen.q)
    .map((item) => item.q);
  return {
    sol: '6.MG.3',
    prompt: `Which quadrant is (${x}, ${y}) in?`,
    answer: chosen.q,
    numericValue: null,
    distractors,
    hint: `(${x}, ${y}) has signs ${chosen.desc}`,
    difficulty: 2,
  };
}

function genCoordinateValueQuestion(): MathProblem {
  const askX = Math.random() < 0.5;
  const x = randInt(-8, 8) || -3;
  let y = randInt(-6, 6) || 4;
  if (x === y) y = -y || 2;
  const ans = askX ? x : y;
  const other = askX ? y : x;
  const prompt = askX
    ? `x-coordinate of (${x}, ${y})?`
    : `y-coordinate of (${x}, ${y})?`;
  const distractors = buildNumericDistractors(ans, [other, -ans, -other]);
  return {
    sol: '6.MG.3',
    prompt,
    answer: String(ans),
    numericValue: ans,
    distractors,
    hint: `In (x, y), ${askX ? `x = ${x}` : `y = ${y}`}`,
    difficulty: 2,
  };
}

// ---------------------------------------------------------------------------
// Public generator with progressive difficulty & balanced VA SOL coverage
// ---------------------------------------------------------------------------

export function getDifficultyLevel(equationsSolved: number): 1 | 2 | 3 {
  if (equationsSolved < 3) return 1;
  if (equationsSolved < 7) return 2;
  return 3;
}

export function generateProblem(
  equationsSolved: number,
  lastSol?: SolStandard
): MathProblem {
  const level = getDifficultyLevel(equationsSolved);

  if (level === 1) {
    // Friendly ramp: integer addition/subtraction + simple absolute value distance
    const pool = [
      genAddSimple,
      genAddSimple,
      genSubtractBasic,
      genSubtractBasic,
      genAbsoluteDistance,
    ];
    return pick(pool)();
  }

  if (level === 2) {
    // Introduce subtracting negatives, multiply/divide, compare, and coordinate plane
    const pool = [
      genSubtractNegative,
      genSubtractNegative,
      genMultiplyIntegers,
      genDivideIntegers,
      genCompareIntegers,
      genQuadrantQuestion,
      genCoordinateValueQuestion,
    ];
    let prob = pick(pool)();
    // Slight nudge to vary SOL standards back-to-back
    if (lastSol && prob.sol === lastSol && Math.random() < 0.4) {
      prob = pick(pool)();
    }
    return prob;
  }

  // Level 3+: Full VA SOL 6.CE.2 + 6.NS.2 + 6.MG.3 showcase
  const pool = [
    genSubtractNegative,
    genMultiplyIntegers,
    genDivideIntegers,
    genAbsoluteValueExpr,
    genAbsoluteValueExpr,
    genWordProblem,
    genAbsoluteDistance,
    genCompareIntegers,
    genQuadrantQuestion,
    genCoordinateValueQuestion,
  ];
  let prob = pick(pool)();
  if (lastSol && prob.sol === lastSol && Math.random() < 0.45) {
    prob = pick(pool)();
  }
  return prob;
}
