export type CharClass = 'upper' | 'lower' | 'digit' | 'symbol' | 'space' | 'other';

export type StrengthLabel = 'Weak' | 'Moderate' | 'Strong' | 'Excellent';

export type FindingSeverity = 'high' | 'medium' | 'low';

export type FindingType =
  | 'common-password'
  | 'dictionary'
  | 'leetspeak'
  | 'sequence'
  | 'keyboard-walk'
  | 'repetition'
  | 'repeat-segment'
  | 'date-year'
  | 'predictable-structure'
  | 'short-length'
  | 'low-diversity';

export interface ForensicFinding {
  id: string;
  type: FindingType;
  severity: FindingSeverity;
  title: string;
  /** Safe description that avoids leaking the password into exported reports */
  safeDescription: string;
  /** Detailed description shown locally in interactive views */
  detail: string;
  start: number;
  end: number;
  entropyPenalty: number;
  recommendation: string;
}

export interface CriterionCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  value: string;
  note: string;
}

export interface CharToken {
  index: number;
  char: string;
  charClass: CharClass;
  flags: FindingType[];
  isWeak: boolean;
}

export interface CompositionBreakdown {
  upper: number;
  lower: number;
  digit: number;
  symbol: number;
  space: number;
  other: number;
  uniqueCount: number;
  diversityRatio: number;
  poolSize: number;
}

export interface StrengthDetail {
  id: string;
  title: string;
  description: string;
  impact: string;
}

export interface AnalysisResult {
  length: number;
  score: number;
  classification: StrengthLabel;
  rawEntropyBits: number;
  shannonEntropyBits: number;
  effectiveEntropyBits: number;
  composition: CompositionBreakdown;
  criteria: CriterionCheck[];
  findings: ForensicFinding[];
  strengths: StrengthDetail[];
  suggestions: string[];
  tokens: CharToken[];
  hasPassphraseSignal: boolean;
  estimatedWordCount: number;
  patternCoverageRatio: number;
  /** Safe synthetic fingerprint (non-reversible structural code, never derived from characters) */
  specimenCode: string;
}

// Compact offline dictionary of commonly observed passwords, words, names, and tech terms.
// Used strictly in-memory in the browser for educational vulnerability detection.
const COMMON_PASSWORDS = new Set([
  '123456', 'password', '123456789', '12345678', '12345', '1234567', '1234567890',
  'qwerty', 'abc123', 'password1', '111111', '123123', 'admin', 'letmein', 'welcome',
  'monkey', 'dragon', 'master', 'sunshine', 'princess', 'iloveyou', 'football',
  'baseball', 'shadow', 'superman', 'michael', 'jennifer', 'thomas', 'jessica',
  'charlie', 'robert', 'daniel', 'matthew', 'jordan', 'ashley', 'andrew', 'joshua',
  'amanda', 'nicole', 'michelle', 'passw0rd', 'p@ssword', 'p@ssw0rd', 'trustno1',
  'qwerty123', 'qwertyuiop', 'asdfgh', 'asdfghjkl', 'zxcvbn', 'zxcvbnm', '000000',
  '654321', '987654321', '666666', '888888', '7777777', '999999', '112233', '121212',
  '1q2w3e', '1q2w3e4r', '1qaz2wsx', 'qazwsx', 'zaq12wsx', 'admin123', 'root', 'toor',
  'welcome1', 'welcome123', 'changeme', 'secret', 'default', 'guest', 'test', 'testing',
  'access', 'login', 'pass', 'passwd', 'freedom', 'whatever', 'starwars', 'batman',
  'pokemon', 'hunter', 'buster', 'soccer', 'hockey', 'mustang', 'harley', 'killer',
  'george', 'pepper', 'ginger', 'summer', 'winter', 'spring', 'autumn', 'fall',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september',
  'october', 'november', 'december', 'monday', 'friday', 'sunday', 'hello', 'world',
  'india', 'london', 'paris', 'tokyo', 'york', 'chicago', 'berlin', 'sydney',
  'apple', 'google', 'amazon', 'orange', 'banana', 'purple', 'yellow', 'silver',
  'golden', 'coffee', 'chocolate', 'flower', 'garden', 'angel', 'butter', 'cheese',
  'cookie', 'lovely', 'happy', 'smile', 'dream', 'heart', 'music', 'guitar', 'matrix',
  'cyber', 'hacker', 'security', 'secure', 'system', 'network', 'server', 'cloud',
  'online', 'office', 'school', 'college', 'family', 'friend', 'winner', 'player',
  'master1', 'password123', 'admin@123', 'welcome@123', 'pass@123', 'test123',
]);

const DICTIONARY_WORDS = new Set(
  Array.from(
    new Set([
    ...Array.from(COMMON_PASSWORDS).filter((w) => /^[a-z]{4,}$/.test(w)),
    'love', 'home', 'work', 'life', 'time', 'user', 'name', 'code', 'data', 'safe',
    'lock', 'keys', 'pass', 'word', 'blue', 'dark', 'fire', 'star', 'moon', 'rain',
    'snow', 'wind', 'rock', 'king', 'queen', 'lord', 'hero', 'wolf', 'bear', 'lion',
    'bird', 'fish', 'tree', 'rose', 'gold', 'iron', 'tech', 'soft', 'hard', 'fast',
    'good', 'best', 'cool', 'real', 'true', 'free', 'open', 'live', 'play', 'game',
    'team', 'club', 'city', 'town', 'road', 'bank', 'cash', 'mail', 'chat', 'book',
    'note', 'page', 'link', 'site', 'core', 'node', 'byte', 'hash', 'port', 'host',
    'desk', 'room', 'door', 'gate', 'wall', 'fort', 'camp', 'ship', 'auto', 'bike',
    'cars', 'food', 'cake', 'mint', 'milk', 'rice', 'soup', 'wine', 'beer', 'tea',
    'baby', 'girl', 'boys', 'kids', 'dogs', 'cats', 'pets', 'bird', 'farm', 'lake',
    'hill', 'peak', 'wave', 'sand', 'leaf', 'pine', 'oak', 'fern', 'mist', 'dawn',
    'dusk', 'noon', 'year', 'week', 'days', 'alex', 'john', 'mark', 'paul', 'luke',
    'mike', 'dave', 'nick', 'adam', 'ryan', 'sara', 'anna', 'emma', 'lily', 'lucy',
    'kate', 'maya', 'nina', 'tina', 'ravi', 'arun', 'amit', 'priya', 'neha', 'rahul',
    'rohan', 'ankit', 'kumar', 'singh', 'smith', 'jones', 'brown', 'white', 'black',
    'green', 'alpha', 'bravo', 'delta', 'omega', 'sigma', 'tiger', 'eagle', 'cobra',
    'viper', 'panda', 'horse', 'zebra', 'shark', 'whale', 'spark', 'flash', 'storm',
    'frost', 'blaze', 'steel', 'stone', 'glass', 'crown', 'royal', 'magic', 'power',
    'force', 'light', 'night', 'ocean', 'river', 'cloud', 'pilot', 'rider', 'scout',
    'ghost', 'ninja', 'rover', 'laser', 'cyber', 'nexus', 'atlas', 'orbit', 'pulse',
    'vault', 'guard', 'shield', 'watch', 'tower', 'forge', 'quest', 'prime', 'ultra',
    'super', 'hyper', 'mega', 'mini', 'turbo', 'retro', 'smart', 'sharp', 'swift',
    'happy', 'lucky', 'sunny', 'fresh', 'sweet', 'great', 'first', 'final', 'space',
    'north', 'south', 'east', 'west', 'india', 'spain', 'italy', 'japan', 'china',
    'texas', 'miami', 'paris', 'delhi', 'mumbai', 'dubai', 'boston', 'seattle',
    'denver', 'austin', 'friday', 'monday', 'sunday', 'monday', 'secret', 'shadow',
    'simple', 'strong', 'change', 'forgot', 'verify', 'member', 'portal', 'studio',
    'mobile', 'laptop', 'device', 'router', 'backup', 'folder', 'window', 'orange',
    'purple', 'silver', 'bronze', 'marble', 'forest', 'desert', 'valley', 'island',
    'bridge', 'harbor', 'castle', 'planet', 'rocket', 'galaxy', 'comet', 'beacon',
    'horizon', 'thunder', 'phoenix', 'unicorn', 'diamond', 'emerald', 'crystal',
    'journey', 'victory', 'freedom', 'harmony', 'silence', 'compass', 'lantern',
    'football', 'cricket', 'tennis', 'baseball', 'password', 'security', 'database',
    'computer', 'internet', 'software', 'hardware', 'developer', 'engineer', 'birthday',
    'sunshine', 'butterfly', 'rainbow', 'mountain', 'adventure', 'chocolate', 'midnight',
    'forever', 'together', 'remember', 'welcome', 'nothing', 'special', 'mystery',
    'awesome', 'perfect', 'amazing', 'morning', 'evening', 'holiday', 'weekend',
    'January', 'February', 'March', 'April', 'August', 'October', 'November', 'December',
  ].map((w) => w.toLowerCase()))
  )
);

const KEYBOARD_ROWS = [
  '`1234567890-=',
  'qwertyuiop[]\\',
  "asdfghjkl;'",
  'zxcvbnm,./',
  '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik,9ol.0p;/',
  'qazwsxedcrfvtgbyhnujmikolp',
];

const LEET_MAP: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '8': 'b',
  '3': 'e',
  '6': 'g',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  '$': 's',
  '7': 't',
  '+': 't',
  '2': 'z',
};

export function classifyChar(ch: string): CharClass {
  if (/[A-Z]/.test(ch)) return 'upper';
  if (/[a-z]/.test(ch)) return 'lower';
  if (/[0-9]/.test(ch)) return 'digit';
  if (ch === ' ') return 'space';
  if (/[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/.test(ch)) return 'symbol';
  return 'other';
}

function normalizeLeet(str: string): { normalized: string; replacedCount: number } {
  let replacedCount = 0;
  let normalized = '';
  for (const ch of str.toLowerCase()) {
    if (LEET_MAP[ch]) {
      normalized += LEET_MAP[ch];
      replacedCount++;
    } else {
      normalized += ch;
    }
  }
  return { normalized, replacedCount };
}

function computeShannonEntropy(password: string): number {
  if (password.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const ch of password) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let h = 0;
  for (const count of counts.values()) {
    const p = count / password.length;
    h -= p * Math.log2(p);
  }
  return h * password.length;
}

function getPoolSize(comp: CompositionBreakdown): number {
  let pool = 0;
  if (comp.lower > 0) pool += 26;
  if (comp.upper > 0) pool += 26;
  if (comp.digit > 0) pool += 10;
  if (comp.symbol > 0) pool += 32;
  if (comp.space > 0) pool += 1;
  if (comp.other > 0) pool += 64;
  return pool;
}

function buildSpecimenCode(length: number, comp: CompositionBreakdown): string {
  const flags = [
    comp.upper > 0 ? 'U' : '-',
    comp.lower > 0 ? 'L' : '-',
    comp.digit > 0 ? 'D' : '-',
    comp.symbol > 0 ? 'S' : '-',
  ].join('');
  return `SPEC-${String(length).padStart(2, '0')}-${flags}-${String(comp.uniqueCount).padStart(2, '0')}Q`;
}

function isSequentialRun(sub: string): 'alpha' | 'numeric' | null {
  const lower = sub.toLowerCase();
  const isAlpha = /^[a-z]+$/.test(lower);
  const isDigit = /^[0-9]+$/.test(lower);
  if (!isAlpha && !isDigit) return null;

  let asc = true;
  let desc = true;
  for (let i = 1; i < lower.length; i++) {
    const diff = lower.charCodeAt(i) - lower.charCodeAt(i - 1);
    if (diff !== 1) asc = false;
    if (diff !== -1) desc = false;
  }
  if (asc || desc) return isAlpha ? 'alpha' : 'numeric';
  return null;
}

function mergeRanges(ranges: Array<[number, number]>): Array<[number, number]> {
  if (ranges.length === 0) return [];
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    if (sorted[i][0] <= last[1]) {
      last[1] = Math.max(last[1], sorted[i][1]);
    } else {
      merged.push(sorted[i]);
    }
  }
  return merged;
}

export function analyzePassword(password: string): AnalysisResult {
  const length = password.length;
  const comp: CompositionBreakdown = {
    upper: 0,
    lower: 0,
    digit: 0,
    symbol: 0,
    space: 0,
    other: 0,
    uniqueCount: 0,
    diversityRatio: 0,
    poolSize: 0,
  };

  const uniqueChars = new Set<string>();
  const tokens: CharToken[] = [];

  for (let i = 0; i < length; i++) {
    const ch = password[i];
    const charClass = classifyChar(ch);
    comp[charClass]++;
    uniqueChars.add(ch);
    tokens.push({ index: i, char: ch, charClass, flags: [], isWeak: false });
  }

  comp.uniqueCount = uniqueChars.size;
  comp.diversityRatio = length > 0 ? comp.uniqueCount / length : 0;
  comp.poolSize = getPoolSize(comp);

  const rawEntropyBits = length > 0 && comp.poolSize > 0 ? length * Math.log2(comp.poolSize) : 0;
  const shannonEntropyBits = computeShannonEntropy(password);

  if (length === 0) {
    return {
      length: 0,
      score: 0,
      classification: 'Weak',
      rawEntropyBits: 0,
      shannonEntropyBits: 0,
      effectiveEntropyBits: 0,
      composition: comp,
      criteria: [
        { id: 'len', label: 'Length (16+ recommended)', status: 'fail', value: '0 chars', note: 'Enter a specimen to begin examination.' },
        { id: 'case', label: 'Upper & lowercase letters', status: 'fail', value: '0 / 0', note: 'Awaiting specimen.' },
        { id: 'num', label: 'Numbers', status: 'fail', value: '0', note: 'Awaiting specimen.' },
        { id: 'sym', label: 'Special characters', status: 'fail', value: '0', note: 'Awaiting specimen.' },
        { id: 'div', label: 'Character diversity', status: 'fail', value: '0%', note: 'Awaiting specimen.' },
        { id: 'pat', label: 'Free of predictable patterns', status: 'fail', value: 'Pending', note: 'Awaiting specimen.' },
      ],
      findings: [],
      strengths: [],
      suggestions: ['Enter a password or load a synthetic specimen to run the local forensic examination.'],
      tokens: [],
      hasPassphraseSignal: false,
      estimatedWordCount: 0,
      patternCoverageRatio: 0,
      specimenCode: 'SPEC-00-----00Q',
    };
  }

  const findings: ForensicFinding[] = [];
  const weakRanges: Array<[number, number]> = [];
  const addFlag = (start: number, end: number, flag: FindingType) => {
    for (let i = Math.max(0, start); i < Math.min(length, end); i++) {
      if (!tokens[i].flags.includes(flag)) tokens[i].flags.push(flag);
      tokens[i].isWeak = true;
    }
    weakRanges.push([Math.max(0, start), Math.min(length, end)]);
  };

  const lowerPwd = password.toLowerCase();
  const { normalized: leetNorm, replacedCount: leetTotal } = normalizeLeet(password);
  const coreWithoutSuffix = password.replace(/[!@#$%^&*?.\d]+$/, '');
  const { normalized: coreLeetNorm, replacedCount: coreLeetCount } = normalizeLeet(coreWithoutSuffix);

  // 1. Exact common password check (including leetspeak & trailing digit/symbol variants)
  let isExactCommon = false;
  if (COMMON_PASSWORDS.has(lowerPwd)) {
    isExactCommon = true;
    findings.push({
      id: 'exact-common',
      type: 'common-password',
      severity: 'high',
      title: 'Widely Observed Common Password',
      safeDescription: 'Entire specimen matches a high-frequency password list.',
      detail: 'Matches a widely observed password found in top public breach corpora and tried in the very first seconds of dictionary attacks.',
      start: 0,
      end: length,
      entropyPenalty: Math.max(rawEntropyBits - 8, 28),
      recommendation: 'Replace this completely with a randomly generated password or a multi-word random passphrase (16+ characters).',
    });
    addFlag(0, length, 'common-password');
  } else if (
    (leetTotal > 0 && COMMON_PASSWORDS.has(leetNorm)) ||
    (coreWithoutSuffix.length >= 4 &&
      coreWithoutSuffix.length < length &&
      (COMMON_PASSWORDS.has(coreWithoutSuffix.toLowerCase()) ||
        (coreLeetCount > 0 && COMMON_PASSWORDS.has(coreLeetNorm))))
  ) {
    isExactCommon = true;
    const swapCount = Math.max(leetTotal, coreLeetCount);
    findings.push({
      id: 'leet-common',
      type: 'leetspeak',
      severity: 'high',
      title: 'Predictable Character-Substituted Common Password',
      safeDescription: `Common password masked with predictable substitution/suffix (${swapCount} swap(s)).`,
      detail: `Normalizing symbol/digit substitutions and trailing punctuation reveals a widely used password. Automated rule sets reverse these mutations immediately.`,
      start: 0,
      end: length,
      entropyPenalty: Math.max(rawEntropyBits - 14, 28),
      recommendation: 'Avoid substituting letters with look-alike symbols like "@" or "0" or appending "!". Increase length with unpredictable words or random characters.',
    });
    addFlag(0, length, 'leetspeak');
  }

  // 2. Repeated single characters (3+ identical in a row)
  const repeatRegex = /(.)\1{2,}/g;
  let repMatch: RegExpExecArray | null;
  while ((repMatch = repeatRegex.exec(password)) !== null) {
    const start = repMatch.index;
    const end = start + repMatch[0].length;
    findings.push({
      id: `rep-${start}`,
      type: 'repetition',
      severity: repMatch[0].length >= 4 ? 'high' : 'medium',
      title: 'Repeated Character Cluster',
      safeDescription: `${repMatch[0].length} identical consecutive characters at positions ${start + 1}–${end}.`,
      detail: `A run of ${repMatch[0].length} identical characters collapses search-space entropy sharply because attackers test homogeneous repeats early.`,
      start,
      end,
      entropyPenalty: Math.min(20, (repMatch[0].length - 1) * 5.2),
      recommendation: 'Eliminate consecutive repeated characters; each position should be independently unpredictable.',
    });
    addFlag(start, end, 'repetition');
  }

  // 3. Repeated substring segments (e.g., 123123, abcabc, 1212)
  const seenSeg = new Set<string>();
  for (let segLen = 2; segLen <= Math.floor(length / 2); segLen++) {
    for (let i = 0; i <= length - segLen * 2; i++) {
      const seg = lowerPwd.slice(i, i + segLen);
      const next = lowerPwd.slice(i + segLen, i + segLen * 2);
      if (seg === next && new Set(seg).size > 1 && !seenSeg.has(`${i}-${segLen}`)) {
        seenSeg.add(`${i}-${segLen}`);
        const end = i + segLen * 2;
        findings.push({
          id: `seg-${i}-${segLen}`,
          type: 'repeat-segment',
          severity: 'medium',
          title: 'Repeated Pattern Cycle',
          safeDescription: `A ${segLen}-character block repeats consecutively at positions ${i + 1}–${end}.`,
          detail: `Repeating a ${segLen}-character segment doubles length visually without meaningfully increasing unpredictability.`,
          start: i,
          end,
          entropyPenalty: Math.min(18, segLen * 4),
          recommendation: 'Replace cyclic or mirrored chunks with independent characters or distinct random words.',
        });
        addFlag(i, end, 'repeat-segment');
      }
    }
  }

  // 4. Sequential alphabetical/numeric runs (length >= 3)
  let seqIdx = 0;
  while (seqIdx <= length - 3) {
    let bestEnd = 0;
    let bestKind: 'alpha' | 'numeric' | null = null;
    for (let end = length; end >= seqIdx + 3; end--) {
      const kind = isSequentialRun(password.slice(seqIdx, end));
      if (kind) {
        bestEnd = end;
        bestKind = kind;
        break;
      }
    }
    if (bestKind && bestEnd > 0) {
      const spanLen = bestEnd - seqIdx;
      findings.push({
        id: `seq-${seqIdx}`,
        type: 'sequence',
        severity: spanLen >= 4 ? 'high' : 'medium',
        title: bestKind === 'numeric' ? 'Numerical Sequence Detected' : 'Alphabetical Sequence Detected',
        safeDescription: `${bestKind === 'numeric' ? 'Numeric' : 'Alphabetical'} sequence of ${spanLen} characters at positions ${seqIdx + 1}–${bestEnd}.`,
        detail: `Sequential ${bestKind === 'numeric' ? 'digits' : 'letters'} (${spanLen} chars) follow a trivial ±1 code-point step that automated generators enumerate instantly.`,
        start: seqIdx,
        end: bestEnd,
        entropyPenalty: Math.min(24, spanLen * 4.2),
        recommendation: 'Break up sequential runs by replacing them with non-adjacent, randomly chosen characters.',
      });
      addFlag(seqIdx, bestEnd, 'sequence');
      seqIdx = bestEnd;
    } else {
      seqIdx++;
    }
  }

  // 5. Keyboard walk patterns (length >= 4)
  const kbCovered: Array<[number, number]> = [];
  for (let i = 0; i <= length - 4; i++) {
    let bestEnd = 0;
    for (let end = length; end >= i + 4; end--) {
      const sub = lowerPwd.slice(i, end);
      const rev = sub.split('').reverse().join('');
      const matched = KEYBOARD_ROWS.some((row) => row.includes(sub) || row.includes(rev));
      if (matched) {
        bestEnd = end;
        break;
      }
    }
    if (bestEnd > 0 && !kbCovered.some(([s, e]) => i >= s && bestEnd <= e)) {
      const spanLen = bestEnd - i;
      kbCovered.push([i, bestEnd]);
      findings.push({
        id: `kb-${i}`,
        type: 'keyboard-walk',
        severity: spanLen >= 5 ? 'high' : 'medium',
        title: 'Keyboard Walk Pattern',
        safeDescription: `Adjacent-key walk of ${spanLen} characters at positions ${i + 1}–${bestEnd}.`,
        detail: `These ${spanLen} characters trace a straight line across a standard QWERTY keyboard. Spatial walks are included in modern pattern-guessing dictionaries.`,
        start: i,
        end: bestEnd,
        entropyPenalty: Math.min(26, spanLen * 4.5),
        recommendation: 'Avoid tracing adjacent keys across rows or columns on the keyboard.',
      });
      addFlag(i, bestEnd, 'keyboard-walk');
    }
  }

  // 6. Year / date-like sequences (1940–2039)
  const yearRegex = /(?:19[4-9]\d|20[0-3]\d)/g;
  let yrMatch: RegExpExecArray | null;
  while ((yrMatch = yearRegex.exec(password)) !== null) {
    const start = yrMatch.index;
    const end = start + 4;
    findings.push({
      id: `yr-${start}`,
      type: 'date-year',
      severity: 'medium',
      title: 'Year / Date Pattern Detected',
      safeDescription: `4-digit year-like number at positions ${start + 1}–${end}.`,
      detail: 'Four-digit years represent less than ~100 realistic values (under 7 bits of entropy) and are routinely appended during rule-based guessing.',
      start,
      end,
      entropyPenalty: 8,
      recommendation: 'Avoid birth years, anniversaries, or current years; attackers test 1950–2035 automatically.',
    });
    addFlag(start, end, 'date-year');
  }

  // 7. Dictionary & leetspeak word spans (when not already exact common)
  const wordMatches: Array<{ start: number; end: number; isLeet: boolean; wordLen: number }> = [];
  if (!isExactCommon) {
    // Check greedy non-overlapping longest dictionary words (length >= 4)
    const occupied = new Uint8Array(length);
    for (let i = 0; i <= length - 4; i++) {
      if (occupied[i]) continue;
      let matchedLen = 0;
      let matchedLeet = false;
      const maxLen = Math.min(14, length - i);
      for (let len = maxLen; len >= 4; len--) {
        const rawSlice = lowerPwd.slice(i, i + len);
        if (/^[a-z]+$/.test(rawSlice) && DICTIONARY_WORDS.has(rawSlice)) {
          matchedLen = len;
          matchedLeet = false;
          break;
        }
        const normSlice = normalizeLeet(rawSlice);
        if (normSlice.replacedCount > 0 && /^[a-z]+$/.test(normSlice.normalized) && DICTIONARY_WORDS.has(normSlice.normalized)) {
          matchedLen = len;
          matchedLeet = true;
          break;
        }
      }
      if (matchedLen >= 4) {
        // Guard against marking valid long passphrase words with extreme penalty; mark accurately
        wordMatches.push({ start: i, end: i + matchedLen, isLeet: matchedLeet, wordLen: matchedLen });
        for (let k = i; k < i + matchedLen; k++) occupied[k] = 1;
      }
    }
  }

  // Determine passphrase signal: >= 3 separator-delimited chunks or >= 20 chars with spaces/hyphens/underscores
  const delimiterParts = password.split(/[\s\-_./]+/).filter((p) => p.length >= 2);
  const hasPassphraseSignal = delimiterParts.length >= 3 && length >= 14;
  const estimatedWordCount = Math.max(delimiterParts.length, wordMatches.length);

  if (!isExactCommon && wordMatches.length > 0) {
    // For genuine long passphrases (3+ words & 18+ chars), dictionary words are expected and scored by word-level entropy
    const treatAsPassphrase = hasPassphraseSignal && length >= 18 && wordMatches.every((m) => !m.isLeet);
    for (const wm of wordMatches) {
      if (wm.isLeet) {
        findings.push({
          id: `leet-w-${wm.start}`,
          type: 'leetspeak',
          severity: 'medium',
          title: 'Predictable Word Substitution',
          safeDescription: `Dictionary word with character substitution (${wm.wordLen} chars) at positions ${wm.start + 1}–${wm.end}.`,
          detail: `A ${wm.wordLen}-letter common word is disguised with look-alike symbols or digits. Rule-based crackers handle leetspeak automatically.`,
          start: wm.start,
          end: wm.end,
          entropyPenalty: Math.min(18, wm.wordLen * 2.4),
          recommendation: 'Prefer genuine randomness or extra unrelated words over predictable letter-to-symbol swaps.',
        });
        addFlag(wm.start, wm.end, 'leetspeak');
      } else if (!treatAsPassphrase) {
        findings.push({
          id: `dict-${wm.start}`,
          type: 'dictionary',
          severity: length < 16 ? 'high' : 'low',
          title: 'Dictionary Word Detected',
          safeDescription: `Common ${wm.wordLen}-letter dictionary word at positions ${wm.start + 1}–${wm.end}.`,
          detail: `Contains a recognizable ${wm.wordLen}-letter dictionary word. Single words combined with short numbers or symbols remain vulnerable to wordlist attacks.`,
          start: wm.start,
          end: wm.end,
          entropyPenalty: length < 16 ? Math.min(18, wm.wordLen * 2.2) : Math.min(8, wm.wordLen * 0.9),
          recommendation: length < 16
            ? 'A single dictionary word is easy to guess. Combine 4+ unrelated words or switch to fully random characters.'
            : 'Using multiple unrelated words works best when each word is randomly selected rather than forming a common phrase.',
        });
        addFlag(wm.start, wm.end, 'dictionary');
      } else {
        // Still highlight gently in X-Ray as dictionary token without inflating severity
        for (let i = wm.start; i < wm.end; i++) {
          if (!tokens[i].flags.includes('dictionary')) tokens[i].flags.push('dictionary');
        }
      }
    }
  }

  // 8. Predictable structural pattern: Capitalized word + trailing digits/symbol (e.g. Summer2024!)
  if (!isExactCommon && /^[A-Z][a-z]{3,}\d{1,4}[!@#$%^&*?.]?$/.test(password)) {
    findings.push({
      id: 'struct-cap-num-sym',
      type: 'predictable-structure',
      severity: 'high',
      title: 'Predictable "Word + Digits + Symbol" Formula',
      safeDescription: 'Follows the classic uppercase-first + lowercase word + trailing digits/symbol template.',
      detail: 'Password policies inadvertently trained millions of people to capitalize the first letter and append digits or "!". Attackers explicitly prioritize this exact mask.',
      start: 0,
      end: length,
      entropyPenalty: 16,
      recommendation: 'Break the template by moving unpredictability throughout the password or using a 16+ character random string / multi-word passphrase.',
    });
    addFlag(0, length, 'predictable-structure');
  } else if (
    !isExactCommon &&
    comp.upper === 1 &&
    classifyChar(password[0]) === 'upper' &&
    length >= 6 &&
    /[!@#$%^&*?.]$/.test(password) &&
    comp.symbol === 1
  ) {
    findings.push({
      id: 'struct-bookend',
      type: 'predictable-structure',
      severity: 'low',
      title: 'Predictable Capital & Trailing Symbol Placement',
      safeDescription: 'Single uppercase character at position 1 paired with a single trailing symbol.',
      detail: 'Placing the only uppercase letter at the start and the only symbol at the end adds far less unpredictability than placing varied characters throughout.',
      start: length - 1,
      end: length,
      entropyPenalty: 5,
      recommendation: 'Distribute uppercase letters, digits, and symbols unpredictably rather than bookending the string.',
    });
    addFlag(length - 1, length, 'predictable-structure');
  }

  // 9. Length finding
  if (length < 12) {
    findings.push({
      id: 'short-length',
      type: 'short-length',
      severity: length < 8 ? 'high' : 'medium',
      title: length < 8 ? 'Critically Short Length' : 'Below Recommended Length',
      safeDescription: `Specimen length is ${length} characters (16+ recommended).`,
      detail: `At ${length} characters, the total combinatorial keyspace is dramatically smaller than modern recommended lengths of 16+ characters.`,
      start: 0,
      end: length,
      entropyPenalty: length < 8 ? 14 : 6,
      recommendation: 'Increase length to at least 16 characters — length is the single strongest multiplier of resistance.',
    });
  }

  // 10. Low diversity finding
  if (length >= 6 && comp.diversityRatio < 0.55) {
    findings.push({
      id: 'low-diversity',
      type: 'low-diversity',
      severity: comp.diversityRatio < 0.35 ? 'high' : 'medium',
      title: 'Low Character Diversity',
      safeDescription: `Only ${comp.uniqueCount} unique characters across ${length} positions (${Math.round(comp.diversityRatio * 100)}%).`,
      detail: 'A high rate of character reuse lowers effective unpredictability relative to raw password length.',
      start: 0,
      end: length,
      entropyPenalty: Math.min(18, (0.6 - comp.diversityRatio) * 35),
      recommendation: 'Use a wider mix of distinct characters so positions do not repeat the same subset.',
    });
  }

  // Calculate coverage ratio of weak tokens
  const mergedWeak = mergeRanges(weakRanges);
  const weakCharCount = mergedWeak.reduce((sum, [s, e]) => sum + (e - s), 0);
  const patternCoverageRatio = length > 0 ? weakCharCount / length : 0;

  // Compute effective forensic entropy
  // NOTE: Sample Shannon entropy (L * log2(unique)) underestimates true randomness on short
  // uniform strings (e.g. a 14-char CSPRNG password has at most 14 unique chars), so we use
  // rawEntropyBits modulated by repetition ratio and explicit pattern penalties.
  const diversityFactor = comp.diversityRatio >= 0.75 ? 1 : Math.max(0.28, Math.pow(comp.diversityRatio / 0.75, 0.85));
  const totalPenalty = findings.reduce((sum, f) => sum + f.entropyPenalty, 0);

  let effectiveEntropyBits: number;
  if (isExactCommon) {
    effectiveEntropyBits = Math.min(rawEntropyBits * 0.22, 10);
  } else if (hasPassphraseSignal && wordMatches.every((m) => !m.isLeet)) {
    // Academic Diceware-style estimate: ~12.9 bits per random dictionary word + small bonus for extra chars/digits/symbols
    const wordBits = delimiterParts.length * 12.9;
    const bonusBits =
      (comp.digit > 0 ? 7 : 0) +
      (comp.symbol > 0 ? 4 : 0) +
      (comp.upper > 0 && comp.lower > 0 ? 3 : 0);
    const highPenalties = findings.filter((f) => f.severity === 'high').length * 12;
    effectiveEntropyBits = Math.max(12, Math.min(rawEntropyBits, wordBits + bonusBits + Math.max(0, length - 20) * 0.9 - highPenalties));
  } else {
    const baseEntropy = rawEntropyBits * diversityFactor;
    effectiveEntropyBits = Math.max(4, baseEntropy - totalPenalty * 0.82);
  }
  effectiveEntropyBits = Math.round(Math.min(effectiveEntropyBits, rawEntropyBits) * 10) / 10;

  // Score calculation (0 - 100) tightly linked to effective entropy & structural hygiene
  // 0 bits -> 0, 28 bits -> ~28, 45 bits -> ~50, 60 bits -> ~72, 75 bits -> ~86, 95+ bits -> 96-100
  let score = 0;
  if (effectiveEntropyBits < 28) {
    score = effectiveEntropyBits * 1.05;
  } else if (effectiveEntropyBits < 50) {
    score = 29 + ((effectiveEntropyBits - 28) / 22) * 26;
  } else if (effectiveEntropyBits < 72) {
    score = 55 + ((effectiveEntropyBits - 50) / 22) * 23;
  } else if (effectiveEntropyBits < 96) {
    score = 78 + ((effectiveEntropyBits - 72) / 24) * 17;
  } else {
    score = 95 + Math.min(5, (effectiveEntropyBits - 96) / 10);
  }

  // Cap score accurately if severe structural flaws exist
  if (isExactCommon) score = Math.min(score, 12);
  else if (findings.some((f) => f.type === 'predictable-structure' && f.severity === 'high') && length < 16) {
    score = Math.min(score, 42);
  } else if (length < 8) {
    score = Math.min(score, 32);
  } else if (length < 12 && findings.some((f) => f.severity === 'high')) {
    score = Math.min(score, 48);
  }

  // Mild bonus for 16+ length with no high findings
  if (length >= 16 && !findings.some((f) => f.severity === 'high')) {
    score += 4;
  }

  score = Math.round(Math.max(0, Math.min(100, score)));

  const classification: StrengthLabel =
    score >= 85 ? 'Excellent' : score >= 70 ? 'Strong' : score >= 40 ? 'Moderate' : 'Weak';

  // Criteria checks
  const hasHighPattern = findings.some((f) => f.severity === 'high' && f.type !== 'short-length' && f.type !== 'low-diversity');
  const hasMedPattern = findings.some((f) => f.severity === 'medium' && f.type !== 'short-length' && f.type !== 'low-diversity');

  const criteria: CriterionCheck[] = [
    {
      id: 'len',
      label: 'Length (16+ recommended)',
      status: length >= 16 ? 'pass' : length >= 12 ? 'warn' : 'fail',
      value: `${length} chars`,
      note: length >= 16 ? 'Meets modern 16+ character guidance.' : length >= 12 ? 'Acceptable baseline; 16+ is stronger.' : 'Short passwords collapse quickly under brute force.',
    },
    {
      id: 'case',
      label: 'Upper & lowercase letters',
      status: comp.upper > 0 && comp.lower > 0 ? 'pass' : comp.upper > 0 || comp.lower > 0 ? 'warn' : 'fail',
      value: `${comp.upper}U / ${comp.lower}L`,
      note: comp.upper > 0 && comp.lower > 0 ? 'Both letter cases present.' : 'Mixing cases expands the character pool to 52 letters.',
    },
    {
      id: 'num',
      label: 'Numbers',
      status: comp.digit >= 2 ? 'pass' : comp.digit === 1 ? 'warn' : 'fail',
      value: `${comp.digit}`,
      note: comp.digit >= 2 ? 'Multiple digits detected.' : comp.digit === 1 ? 'One digit offers minimal pool expansion.' : 'No numeric digits detected.',
    },
    {
      id: 'sym',
      label: 'Special characters',
      status: comp.symbol >= 2 ? 'pass' : comp.symbol === 1 ? 'warn' : 'fail',
      value: `${comp.symbol}`,
      note: comp.symbol >= 2 ? 'Multiple symbols increase alphabet size.' : comp.symbol === 1 ? 'A single symbol is predictable if placed at the end.' : 'No symbols present (optional for long passphrases).',
    },
    {
      id: 'div',
      label: 'Character diversity',
      status: comp.diversityRatio >= 0.72 ? 'pass' : comp.diversityRatio >= 0.5 ? 'warn' : 'fail',
      value: `${Math.round(comp.diversityRatio * 100)}%`,
      note: `${comp.uniqueCount} unique characters across ${length} positions.`,
    },
    {
      id: 'pat',
      label: 'Free of predictable patterns',
      status: hasHighPattern ? 'fail' : hasMedPattern ? 'warn' : 'pass',
      value: hasHighPattern ? 'Flagged' : hasMedPattern ? 'Caution' : 'Clear',
      note: hasHighPattern ? 'High-risk predictable pattern(s) identified.' : hasMedPattern ? 'Moderate pattern cues detected.' : 'No common words, walks, or repeats detected.',
    },
  ];

  // Positive strengths
  const strengths: StrengthDetail[] = [];
  if (length >= 16) {
    strengths.push({
      id: 'str-len',
      title: 'Strong Length Margin',
      description: `At ${length} characters, each additional character multiplies search space by the active pool size.`,
      impact: `+${Math.round(length * Math.log2(Math.max(2, comp.poolSize)))} raw bits`,
    });
  }
  if (comp.poolSize >= 70) {
    strengths.push({
      id: 'str-pool',
      title: 'Broad Character Alphabet',
      description: `Active character pool spans approximately ${comp.poolSize} possible symbols per position.`,
      impact: `${comp.poolSize}-symbol alphabet`,
    });
  }
  if (comp.diversityRatio >= 0.75 && length >= 10) {
    strengths.push({
      id: 'str-div',
      title: 'High Positional Uniqueness',
      description: `${comp.uniqueCount} of ${length} characters are distinct, reducing structural redundancy.`,
      impact: `${Math.round(comp.diversityRatio * 100)}% unique`,
    });
  }
  if (hasPassphraseSignal && wordMatches.every((m) => !m.isLeet)) {
    strengths.push({
      id: 'str-phrase',
      title: 'Multi-Segment Passphrase Structure',
      description: `Contains ${delimiterParts.length} separator-delimited segments, combining strong length with memorability.`,
      impact: `${delimiterParts.length} segments`,
    });
  }
  if (!hasHighPattern && !hasMedPattern && length >= 12) {
    strengths.push({
      id: 'str-clean',
      title: 'Clean Pattern Profile',
      description: 'Passed local checks for common passwords, keyboard walks, sequences, and repeated runs.',
      impact: '0 pattern alerts',
    });
  }

  // Deduplicated prioritized suggestions
  const suggestionsSet = new Set<string>();
  if (length < 16) {
    suggestionsSet.add(`Extend length from ${length} to at least 16 characters — length outweighs symbol complexity alone.`);
  }
  for (const f of findings.sort((a, b) => (a.severity === 'high' ? -1 : b.severity === 'high' ? 1 : 0))) {
    suggestionsSet.add(f.recommendation);
  }
  if (comp.upper === 0 || comp.lower === 0) {
    suggestionsSet.add('Mix uppercase and lowercase letters unpredictably to double the letter pool from 26 to 52.');
  }
  if (comp.symbol === 0 && !hasPassphraseSignal) {
    suggestionsSet.add('Include random symbols placed inside the password — not only at the very end.');
  }
  if (score >= 85) {
    suggestionsSet.add('Store this type of strong credential in a reputable password manager and pair it with multi-factor authentication (MFA).');
  }

  return {
    length,
    score,
    classification,
    rawEntropyBits: Math.round(rawEntropyBits * 10) / 10,
    shannonEntropyBits: Math.round(shannonEntropyBits * 10) / 10,
    effectiveEntropyBits,
    composition: comp,
    criteria,
    findings,
    strengths,
    suggestions: Array.from(suggestionsSet).slice(0, 6),
    tokens,
    hasPassphraseSignal,
    estimatedWordCount,
    patternCoverageRatio,
    specimenCode: buildSpecimenCode(length, comp),
  };
}

// Cryptographically secure browser-local generator (Experiment Lab)
const GEN_UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const GEN_LOWER = 'abcdefghijkmnopqrstuvwxyz';
const GEN_DIGITS = '23456789';
const GEN_SYMBOLS = '!@#$%^&*-_=+?~';

const PASSPHRASE_WORDS = [
  'amber', 'anchor', 'arch', 'atlas', 'autumn', 'badger', 'beacon', 'birch', 'breeze',
  'bridge', 'canyon', 'cedar', 'cinder', 'cipher', 'cobalt', 'comet', 'compass', 'copper',
  'coral', 'crater', 'crest', 'crimson', 'crystal', 'dagger', 'delta', 'drift', 'dune',
  'echo', 'ember', 'falcon', 'fjord', 'flint', 'flora', 'forge', 'fossil', 'frost',
  'garnet', 'glacier', 'granite', 'grove', 'harbor', 'hazel', 'helix', 'horizon', 'indigo',
  'island', 'ivory', 'jasper', 'juniper', 'kelp', 'kestrel', 'lagoon', 'lantern', 'larch',
  'laurel', 'ledger', 'lichen', 'linen', 'lumen', 'marble', 'meadow', 'mesa', 'meteor',
  'mirage', 'moss', 'nebula', 'nectar', 'nickel', 'nomad', 'nova', 'oasis', 'obsidian',
  'ochre', 'onyx', 'opal', 'orbit', 'orchid', 'osprey', 'otter', 'pebble', 'pelican',
  'petal', 'pewter', 'photon', 'pillar', 'pine', 'plume', 'polar', 'prism', 'pulse',
  'quartz', 'quiver', 'raven', 'reef', 'ridge', 'ripple', 'river', 'saffron', 'sage',
  'sandstone', 'satin', 'scout', 'sequoia', 'shale', 'sierra', 'slate', 'solstice', 'sonar',
  'spruce', 'strata', 'summit', 'sundial', 'talon', 'tempest', 'thistle', 'timber', 'topaz',
  'torrent', 'trail', 'tundra', 'umber', 'valiant', 'vector', 'velvet', 'verdigris', 'vessel',
  'willow', 'wren', 'zenith', 'zephyr',
];

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function generateRandomPassword(options: {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
}): string {
  const pools: string[] = [];
  if (options.upper) pools.push(GEN_UPPER);
  if (options.lower) pools.push(GEN_LOWER);
  if (options.digits) pools.push(GEN_DIGITS);
  if (options.symbols) pools.push(GEN_SYMBOLS);
  if (pools.length === 0) pools.push(GEN_LOWER);

  const combined = pools.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each enabled pool
  for (const pool of pools) {
    if (chars.length < options.length) {
      chars.push(pool[secureRandomInt(pool.length)]);
    }
  }
  while (chars.length < options.length) {
    chars.push(combined[secureRandomInt(combined.length)]);
  }

  // Fisher-Yates shuffle with CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

export function generatePassphrase(wordCount = 4, separator = '-', addNumber = true, capitalize = false): string {
  const selected: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    let w = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
    if (capitalize) w = w[0].toUpperCase() + w.slice(1);
    selected.push(w);
  }
  if (addNumber) {
    selected.push(String(100 + secureRandomInt(900)));
  }
  return selected.join(separator);
}

/** Formats very large numbers safely in scientific/human notation for Brute Force visualization */
export function formatGuessSpace(bits: number): string {
  if (bits <= 0) return '0';
  if (bits < 20) {
    return Math.round(Math.pow(2, bits)).toLocaleString('en-US');
  }
  const exp = bits * Math.log10(2);
  const exponent = Math.floor(exp);
  const mantissa = Math.pow(10, exp - exponent);
  if (exponent < 6) return Math.round(Math.pow(10, exp)).toLocaleString('en-US');
  if (exponent < 9) return `${(Math.pow(10, exp) / 1e6).toFixed(1)} million`;
  if (exponent < 12) return `${(Math.pow(10, exp) / 1e9).toFixed(1)} billion`;
  if (exponent < 15) return `${(Math.pow(10, exp) / 1e12).toFixed(1)} trillion`;
  return `${mantissa.toFixed(2)} × 10^${exponent}`;
}

export function formatEducationalDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0.001) return 'Sub-millisecond (illustrative)';
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)} milliseconds`;
  if (seconds < 60) return `${seconds.toFixed(1)} seconds`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} minutes`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hours`;
  if (seconds < 86400 * 365) return `${(seconds / 86400).toFixed(1)} days`;
  const years = seconds / (86400 * 365.25);
  if (years < 1000) return `${Math.round(years).toLocaleString('en-US')} years`;
  if (years < 1e6) return `${(years / 1e3).toFixed(1)} thousand years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  if (years < 1e15) return `${(years / 1e12).toFixed(1)} trillion years`;
  const exp = Math.floor(Math.log10(years));
  return `~10^${exp} years`;
}
