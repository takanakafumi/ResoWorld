import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { registeredLensKnowledgePacks } from "../src/domain/lens-packs/knowledge-registry";
import { getAllLoadedKnowledgePacks } from "../src/domain/lens-packs/pack-loader";
import type { LensKnowledgePack } from "../src/domain/lens-packs/schema";
import {
  isVerifiedCoordinateSource,
  type CoordinateSource,
} from "../src/domain/map/coordinate-provenance";
import type { ReviewAtlasSpot, ReviewDataset } from "../src/domain/review/types";

type MuniEntry = {
  muniCd: string;
  prefecture: string;
  municipality: string;
};

type ReverseGeocodeOutput = {
  muniCd: string;
  lv01Nm: string;
  prefecture: string;
  municipality: string;
} | null;

type OutsidePolygonAdvisory = {
  scope: "atlas" | "lens";
  id: string;
  name: string;
  regionOrPack: string;
  latitude: number;
  longitude: number;
  provenanceStatus: "verified" | "unverified";
  coordinateSource?: CoordinateSource;
};

type PrefectureMismatchAdvisory = {
  scope: "atlas" | "lens";
  id: string;
  name: string;
  declaredPrefecture: string;
  gsiPrefecture: string;
  gsiMunicipality: string;
  latitude: number;
  longitude: number;
  provenanceStatus: "verified" | "unverified";
};

const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
  "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
  "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
  "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
] as const;

function parseArgs(argv: readonly string[]) {
  const args = argv.filter((arg) => arg !== "--");
  const lookupIdx = args.indexOf("--lookup");
  const lookupQuery = lookupIdx >= 0 ? args[lookupIdx + 1] : undefined;
  return {
    lookupQuery,
    json: args.includes("--json"),
    includeLens: args.includes("--include-lens"),
  };
}

function extractPrefecture(text: string): string | null {
  for (const pref of PREFECTURES) {
    if (text.includes(pref)) return pref;
  }
  return null;
}

async function runForwardLookup(query: string) {
  const url = `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    throw new Error(`GSI AddressSearch failed: HTTP ${res.status}`);
  }
  const features = (await res.json()) as Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: { title?: string };
  }>;

  const today = new Date().toISOString().slice(0, 10);
  const top = features.slice(0, 5).map((f) => {
    const [lon, lat] = f.geometry?.coordinates ?? [NaN, NaN];
    const title = f.properties?.title ?? query;
    return {
      title,
      latitude: lat,
      longitude: lon,
      coordinateSource: {
        provider: "gsi-geocoder" as const,
        reference: `国土地理院ジオコーダ ${title}`,
        verifiedAt: today,
      },
    };
  });

  console.log(JSON.stringify({ query, count: features.length, topResults: top }, null, 2));
}

async function loadGsiMuniMap(): Promise<Map<string, MuniEntry>> {
  const res = await fetch("https://maps.gsi.go.jp/js/muni.js", {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`Failed to load GSI muni.js: HTTP ${res.status}`);
  }
  const text = await res.text();
  const map = new Map<string, MuniEntry>();
  const regex = /GSI\.MUNI_ARRAY\["(\d+)"\]\s*=\s*'([^']+)'/g;
  for (const match of text.matchAll(regex)) {
    const rawCode = match[1];
    const parts = match[2].split(",").map((s) => s.trim());
    const prefName = parts.length >= 4 ? parts[1] : parts[0] ?? "";
    const muniName = parts.length >= 4 ? parts[3] : parts[1] ?? "";
    const normalizedCode = rawCode.padStart(5, "0");
    const entry: MuniEntry = {
      muniCd: normalizedCode,
      prefecture: prefName,
      municipality: muniName,
    };
    map.set(rawCode, entry);
    map.set(normalizedCode, entry);
  }
  return map;
}

async function reverseGeocodeGsi(
  latitude: number,
  longitude: number,
  muniMap: Map<string, MuniEntry>,
): Promise<ReverseGeocodeOutput> {
  const url = `https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${latitude}&lon=${longitude}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    results?: { muniCd?: string; lv01Nm?: string };
  };
  const muniCd = data.results?.muniCd;
  if (!muniCd) return null;
  const entry = muniMap.get(muniCd) ?? muniMap.get(muniCd.padStart(5, "0"));
  return {
    muniCd,
    lv01Nm: data.results?.lv01Nm ?? "",
    prefecture: entry?.prefecture ?? "",
    municipality: entry?.municipality ?? "",
  };
}

async function mapBatched<T, R>(
  items: readonly T[],
  batchSize: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    results.push(...(await Promise.all(batch.map(fn))));
  }
  return results;
}

function collectUniquePacks(): LensKnowledgePack[] {
  const byId = new Map<string, LensKnowledgePack>();
  for (const entry of registeredLensKnowledgePacks) {
    byId.set(entry.pack.id, entry.pack);
  }
  for (const pack of getAllLoadedKnowledgePacks()) {
    if (!byId.has(pack.id)) {
      byId.set(pack.id, pack);
    }
  }
  return [...byId.values()];
}

async function runAdvisoryAudit(options: { json: boolean; includeLens: boolean }) {
  const repoRoot = resolve(__dirname, "../../..");
  const publishedPath = resolve(repoRoot, "apps/web/src/data/published-review-dataset.json");
  const dataset = JSON.parse(readFileSync(publishedPath, "utf8")) as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];

  const muniMap = await loadGsiMuniMap();

  const outsidePolygonAdvisories: OutsidePolygonAdvisory[] = [];
  const prefectureMismatchAdvisories: PrefectureMismatchAdvisory[] = [];

  const spotGeos = await mapBatched(spots, 12, async (spot) => ({
    spot,
    geo: await reverseGeocodeGsi(spot.latitude, spot.longitude, muniMap),
  }));

  for (const { spot, geo } of spotGeos) {
    const provenanceStatus = isVerifiedCoordinateSource(spot.coordinateSource)
      ? ("verified" as const)
      : ("unverified" as const);

    if (!geo) {
      outsidePolygonAdvisories.push({
        scope: "atlas",
        id: spot.id,
        name: spot.name,
        regionOrPack: spot.region,
        latitude: spot.latitude,
        longitude: spot.longitude,
        provenanceStatus,
        coordinateSource: spot.coordinateSource,
      });
      continue;
    }

    const declaredPref = extractPrefecture(spot.region);
    if (declaredPref && geo.prefecture && declaredPref !== geo.prefecture) {
      prefectureMismatchAdvisories.push({
        scope: "atlas",
        id: spot.id,
        name: spot.name,
        declaredPrefecture: declaredPref,
        gsiPrefecture: geo.prefecture,
        gsiMunicipality: `${geo.municipality} ${geo.lv01Nm}`.trim(),
        latitude: spot.latitude,
        longitude: spot.longitude,
        provenanceStatus,
      });
    }
  }

  let lensCheckedCount = 0;
  if (options.includeLens) {
    const packs = collectUniquePacks();
    const entitiesWithCoords = packs.flatMap((pack) =>
      pack.entities
        .filter((e): e is typeof e & { coordinates: { latitude: number; longitude: number } } =>
          Boolean(e.coordinates),
        )
        .map((entity) => ({ packId: pack.id, entity })),
    );
    lensCheckedCount = entitiesWithCoords.length;

    const spotById = new Map(spots.map((s) => [s.id, s]));
    const entityGeos = await mapBatched(entitiesWithCoords, 12, async ({ packId, entity }) => ({
      packId,
      entity,
      geo: await reverseGeocodeGsi(entity.coordinates.latitude, entity.coordinates.longitude, muniMap),
    }));

    for (const { packId, entity, geo } of entityGeos) {
      const boundSpot = entity.primarySpotId ? spotById.get(entity.primarySpotId) : undefined;
      const effectiveSource = entity.coordinateSource ?? boundSpot?.coordinateSource;
      const provenanceStatus = isVerifiedCoordinateSource(effectiveSource)
        ? ("verified" as const)
        : ("unverified" as const);

      if (!geo) {
        outsidePolygonAdvisories.push({
          scope: "lens",
          id: `${packId}::${entity.id}`,
          name: entity.label,
          regionOrPack: packId,
          latitude: entity.coordinates.latitude,
          longitude: entity.coordinates.longitude,
          provenanceStatus,
          coordinateSource: effectiveSource,
        });
      }
    }
  }

  const unverifiedOutside = outsidePolygonAdvisories.filter((a) => a.provenanceStatus === "unverified");
  const verifiedOutside = outsidePolygonAdvisories.filter((a) => a.provenanceStatus === "verified");

  const payload = {
    advisoryNote:
      "Advisory GSI protective safety-net report. Outside-polygon results do not distinguish erroneous pins from genuine bridges, reefs, or intertidal sanctuaries — rely on coordinateSource provenance as the domain SSOT.",
    checkedAtlasSpots: spots.length,
    checkedLensEntities: lensCheckedCount,
    unverifiedOutsidePolygonCount: unverifiedOutside.length,
    verifiedOutsidePolygonCount: verifiedOutside.length,
    prefectureMismatchCount: prefectureMismatchAdvisories.length,
    unverifiedOutsidePolygon: unverifiedOutside,
    verifiedOutsidePolygon: verifiedOutside,
    prefectureMismatches: prefectureMismatchAdvisories,
  };

  if (options.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(
    `[audit:coordinates] Checked ${spots.length} Atlas spots` +
      (options.includeLens ? ` + ${lensCheckedCount} LENS entities` : "") +
      ` (advisory safety net — exit 0)`,
  );
  console.log(`  - Unverified outside GSI polygon: ${unverifiedOutside.length}`);
  for (const item of unverifiedOutside) {
    console.log(
      `    [PROVENANCE: unverified] [${item.scope}] ${item.id} (${item.name} / ${item.regionOrPack}) @ ${item.latitude}, ${item.longitude}`,
    );
  }
  console.log(`  - Verified outside GSI polygon (bridges/islets/offshore): ${verifiedOutside.length}`);
  for (const item of verifiedOutside) {
    console.log(
      `    [PROVENANCE: verified] [${item.scope}] ${item.id} (${item.name}) @ ${item.latitude}, ${item.longitude} — ${item.coordinateSource?.reference ?? ""}`,
    );
  }
  console.log(`  - Prefecture mismatches vs spot.region: ${prefectureMismatchAdvisories.length}`);
  for (const item of prefectureMismatchAdvisories) {
    console.log(
      `    [PROVENANCE: ${item.provenanceStatus}] ${item.id} (${item.name}): region=${item.declaredPrefecture} vs GSI=${item.gsiPrefecture} (${item.gsiMunicipality}) @ ${item.latitude}, ${item.longitude}`,
    );
  }
}

async function main() {
  const { lookupQuery, json, includeLens } = parseArgs(process.argv.slice(2));
  if (lookupQuery) {
    await runForwardLookup(lookupQuery);
    return;
  }
  await runAdvisoryAudit({ json, includeLens });
}

main().catch((err) => {
  console.error("[audit:coordinates] Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
