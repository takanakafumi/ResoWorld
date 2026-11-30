const normalizeCache = new Map<string, string>();
const candidateNamesCache = new Map<string, string[]>();

export function normalizeLensEntityName(value: string) {
  const cached = normalizeCache.get(value);
  if (cached !== undefined) return cached;
  const normalized = value.normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s・･()（）「」『』\-_/]/g, "");
  normalizeCache.set(value, normalized);
  return normalized;
}

const GENERIC_PARENTHETICAL_TOKENS = new Set<string>([
  "上宮",
  "下宮",
  "中宮",
  "中宮跡",
  "本宮",
  "奥宮",
  "奥の院",
  "奥院",
  "里宮",
  "元宮",
  "古宮",
  "頓宮",
  "若宮",
  "離宮",
  "分宮",
  "分社",
  "摂社",
  "末社",
  "本殿",
  "拝殿",
  "奉幣殿",
  "遥拝所",
  "山頂",
  "山麓",
  "境内",
  "遺跡",
  "古墳",
  "古墳群",
  "資料館",
  "博物館",
]);

export function extractEntityCandidateNames(value: string): string[] {
  const cached = candidateNamesCache.get(value);
  if (cached !== undefined) return cached;

  const trimmed = value.trim();
  const parenMatch = trimmed.match(/^([^（(]+)[（(]([^）)]+)[）)]$/);
  if (!parenMatch) {
    const result = [trimmed];
    candidateNamesCache.set(value, result);
    return result;
  }

  const base = parenMatch[1].trim();
  const subs = parenMatch[2]
    .split(/[・･,、/]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !GENERIC_PARENTHETICAL_TOKENS.has(s));
  const result = [trimmed, base, ...subs];
  candidateNamesCache.set(value, result);
  return result;
}

const DISTINCT_SUB_FACILITY_SUFFIXES = [
  "中津宮",
  "沖津宮",
  "遥拝所",
  "奥宮",
  "奥の院",
  "奥院",
  "上宮",
  "下宮",
  "元宮",
  "古宮",
  "頓宮",
  "若宮",
  "離宮",
  "分宮",
  "分社",
  "摂社",
  "末社",
  "古墳",
  "古墳群",
  "窯跡",
  "窯跡群",
  "資料館",
  "博物館",
  "展示室",
  "歴史館",
  "記念館",
  "民俗館",
] as const;

function singleNameMatch(left: string, right: string): boolean {
  const normalizedLeft = normalizeLensEntityName(left);
  const normalizedRight = normalizeLensEntityName(right);
  if (normalizedLeft.length < 2 || normalizedRight.length < 2) return false;
  if (normalizedLeft === normalizedRight) return true;

  const shorter = normalizedLeft.length <= normalizedRight.length ? normalizedLeft : normalizedRight;
  const longer = shorter === normalizedLeft ? normalizedRight : normalizedLeft;
  // 短縮名が4文字以上かつ、完全包含される場合。ただし長さに極端な開きがある場合（説明文や長文コンセプト）は除外
  if (shorter.length < 4 || !longer.includes(shorter) || longer.length > shorter.length * 2.5) {
    return false;
  }

  // 親社名・親遺跡名が、別個の分宮・遥拝所・奥宮・古墳・資料館等へ誤包含されるのを構造的に遮断する
  if (longer.startsWith(shorter)) {
    const suffix = longer.slice(shorter.length);
    if (DISTINCT_SUB_FACILITY_SUFFIXES.some((marker) => suffix === marker || suffix.endsWith(marker))) {
      return false;
    }
  }

  return true;
}

export function lensEntityNamesMatch(left: string, right: string): boolean {
  if (singleNameMatch(left, right)) return true;

  const leftCandidates = extractEntityCandidateNames(left);
  const rightCandidates = extractEntityCandidateNames(right);
  if (leftCandidates.length === 1 && rightCandidates.length === 1) return false;

  for (const l of leftCandidates) {
    for (const r of rightCandidates) {
      if (l === left && r === right) continue;
      if (singleNameMatch(l, r)) return true;
    }
  }

  return false;
}
