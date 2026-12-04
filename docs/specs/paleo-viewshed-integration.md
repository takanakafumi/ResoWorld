# ResoWorld 古代視界（Plan B）統合仕様書 — Remote Agent 引き継ぎ用

本仕様書は、`resoworld_viewshed_export/` の成果物を `22_ResoWorld_bionic` に配置したあと、**Remote Agent 側でフロントエンド UI・ドメイン辞書・Vitest 不変条件テストを実装するための指示書**です。

> 本番表現には **Plan B（純粋地形・水面 WebP 背景 ＋ `viewshed-manifest.json` ＋ React/SVG オーバーレイ）** を採用します。Blender が焼くのは地形と水面のみで、3D ピン・視線・日本語ラベルはすべて ResoWorld 側の React/SVG で描画します。

---

## 1. ファイルを `22_ResoWorld_bionic` へ配置する対応表

| コピー元（本パッケージ内） | 配置先（`22_ResoWorld_bionic` 内） | 管理主体 |
| --- | --- | --- |
| `scripts/viewshed/` | `scripts/viewshed/` | 自宅 PC（Blender/ffmpeg 実行） |
| `apps/web/public/maps/viewshed/` | `apps/web/public/maps/viewshed/` | Git 管理（Remote Agent / GitHub Pages が参照） |
| `RESOWORLD_INTEGRATION_SPEC.md` | `docs/specs/paleo-viewshed-integration.md`（任意） | 仕様書 |

併せて `22_ResoWorld_bionic/.gitignore` にキャッシュディレクトリ除外を追記してください：

```gitignore
# Viewshed DEM tile cache & temp PNGs (local generator only)
.cache/
```

---

## 2. Manifest スキーマと TypeScript 型定義

生成ファイル: `apps/web/public/maps/viewshed/viewshed-manifest.json`

- **ローカル絶対パス禁止**: `B:\...`, `C:\...`, `/Users/...` 等を含めない。画像 URL は常に `/maps/viewshed/<spotId>/<file>.webp` とする。
- **静的 $O(1)$ 辞書引き（[AGENTS.md](../../AGENTS.md) 原則⑥準拠）**: `spotsById` をキー引き（`Record<string, PaleoViewshedSpot>`）し、レンダリング中の配列全走査を行わない。

推奨配置: `apps/web/src/domain/paleo-viewshed.ts`

```ts
import manifestJson from "../../public/maps/viewshed/viewshed-manifest.json";

export type PaleoViewshedProjectedPoint = {
  name: string;
  u: number;
  v: number;
  inFrame: boolean;
};

export type PaleoViewshedLandmark = {
  name: string;
  lat: number;
  lon: number;
  groundZM: number;
  distanceKm: number;
  azimuthDeg: number;
  compass: string;
  elevationAngleDeg: number;
  visible: boolean;
  maxObstructionM: number;
  u: number;
  v: number;
  inFrame: boolean;
  targetSpotId?: string;
};

export type PaleoViewshedScenario = {
  tag: string;
  seaLevelM: number;
  label: string;
  eyeUrl: string;
  dioramaUrl: string;
  eyeBytes?: number;
  dioramaBytes?: number;
};

export type PaleoViewshedSpot = {
  spotId: string;
  title: string;
  subtitle: string;
  defaultScenarioTag: string;
  defaultSeaLevelM: number;
  observer: {
    name: string;
    lat: number;
    lon: number;
    eyeOffsetM: number;
    groundZM: number;
    eyeZM: number;
    dioramaProj: PaleoViewshedProjectedPoint;
  };
  eyeCamera: {
    azimuthDeg: number;
    pitchDeg: number;
    fovDeg: number;
    aspectRatio: string;
  };
  dioramaCamera: {
    fovDeg: number;
    zExag: number;
    aspectRatio: string;
  };
  scenarios: PaleoViewshedScenario[];
  eyeLandmarks: PaleoViewshedLandmark[];
  dioramaLandmarks: PaleoViewshedLandmark[];
};

export type PaleoViewshedManifest = {
  schemaVersion: number;
  generatedAt: string;
  source: string;
  sourceUrl: string;
  warning: string;
  spotOrder: string[];
  spotsById: Record<string, PaleoViewshedSpot>;
};

export const PALEO_VIEWSHED_MANIFEST = manifestJson as PaleoViewshedManifest;

/** O(1) ルックアップ（未登録スポットは null を返し UI を非表示にする） */
export function resolveViewshedForSpot(spotId: string): PaleoViewshedSpot | null {
  return PALEO_VIEWSHED_MANIFEST.spotsById[spotId] ?? null;
}
```

---

## 3. GitHub Pages `basePath` 対応（重要）

`apps/web/next.config.ts` では `GITHUB_PAGES=true` のとき `basePath: "/ResoWorld"` が付くため、WebP パスは直接 `<img src={scenario.eyeUrl} />` とせず、既存の `getAssetPath`（`apps/web/src/app/review/map-style.ts`）を再利用してください：

```ts
import { getAssetPath } from "./map-style";

const eye0mSrc = getAssetPath(scenario0m.eyeUrl);
```

---

## 4. UI コンポーネント実装要件（`<PaleoViewshedCard />`）

### 配置箇所
既存の `<SanctuaryComplexCard spotId={selectedSpot.id} onSelectSpot={onSelectSpot} />` と同じ流れで、以下の2箇所に組み込みます：
- `apps/web/src/app/review/atlas-spot-inspector.tsx`
- `apps/web/src/app/review/atlas-map-inspector.tsx`

```tsx
<PaleoViewshedCard spotId={selectedSpot.id} onSelectSpot={onSelectSpot} />
```

※ `resolveViewshedForSpot(spotId)` が `null` の場合は何もレンダリングせず `null` を返します（現状データが存在する `spot-kashii-gu` と `usa-jingu` でのみ表示）。

### 必須機能と UI 仕様
1. **視点切替**: `地上視界 (1:1)` (`eye`) ↔ `鳥瞰ジオラマ` (`diorama`)。ステージの CSS `aspect-ratio` を `eyeCamera.aspectRatio` (`1440 / 600`) / `dioramaCamera.aspectRatio` (`1280 / 720`) に同期し、CLS を防ぐ。
2. **海面比較スライダー（`0m` ↔ `+5m`）**:
   - 下層 `<img src={getAssetPath(s0.url)} />` と上層 `<img src={getAssetPath(s5.url)} style={{ opacity: seaMix }} />` の 2 枚を重ねてクロスフェード（初期値 `seaMix = 1`）。
   - クイックボタン（`現在 0m` / `仮想海面 +5m`）も用意する。
3. **見通しフィルタ**: `すべて表示` / `見通しOKのみ`（`lm.visible === true`）。
4. **SVG 視線レイ＋クリック可能な HTML ピン**:
   - Diorama モードでは `observer.dioramaProj` から各 `lm` 座標 `(u, v)` へ SVG `<line>` を描画（`visible` は実線・ティール/ゴールド強調、遮蔽は破線・控えめ色）。Blender 側にはピン・線を焼き込んでいないため、フィルタや選択ハイライトと完全に連動します。
   - ピン／チップクリック時：詳細（距離 `distanceKm`・方位 `compass`・仰角 `elevationAngleDeg`・見通し / `maxObstructionM`）をミニバーに表示し、`lm.targetSpotId` がある場合はワンクリックで `onSelectSpot(lm.targetSpotId)` をディスパッチ（ADR-0022 準拠）。
5. **スマホ幅（`@container`）適応**:
   - カードコンテナに `container-type: inline-size` を設定し、`@container (max-width: 520px)` では画像上の長文ラベルを隠して「番号付き丸ピン」＋「画像下の横スクロールチップ列」へ自動切替する。
6. **典拠・エピステミック注記（[docs/map-platform.md](../map-platform.md) 整合）**:
   - カード最下部に `PALEO_VIEWSHED_MANIFEST.source`・`sourceUrl`・`warning` を必ず明記し、「特定時代の歴史的海岸線の正確な復元ではなく仮想海面比較による地形把握である」旨を常時表示する。

---

## 5. Vitest 必須テスト要件（[AGENTS.md](../../AGENTS.md) 準拠）

`apps/web/src/domain/paleo-viewshed.test.ts`（または UI コンポーネントテスト）を追加し、`pnpm --dir apps/web test`・`pnpm --dir apps/web run typecheck`・`pnpm --dir apps/web run build:pages` が通ることを完了条件とします。

1. **参照整合テスト（原則①・⑲）**:
   - `PALEO_VIEWSHED_MANIFEST.spotOrder` と `Object.keys(PALEO_VIEWSHED_MANIFEST.spotsById)` が一致し、すべての `spotId` が `published-review-dataset.json` の `atlas.spots[].id` に実在すること。
   - すべてのランドマークの `targetSpotId`（定義されている場合）が `atlas.spots[].id` に実在すること。
2. **アセット実在・容量テスト**:
   - すべての `scenario.eyeUrl` / `scenario.dioramaUrl` に対応する `.webp` ファイルが `apps/web/public/` 配下に存在し、空ファイルでないこと。
3. **ローカルパス非混入テスト（原則⑲）**:
   - `JSON.stringify(PALEO_VIEWSHED_MANIFEST)` に対して `/[A-Za-z]:\\\\|\/Users\/|\/home\//` が一致しないこと。
4. **コンポーネント振る舞いテスト（原則④・⑫）**:
   - 未登録 `spotId`（例: `"unknown-spot-id"`）で `resolveViewshedForSpot` が `null` を返すこと（ハードコードフォールバック禁止）。
   - `PaleoViewshedCard` で `targetSpotId` を持つランドマークをクリックした際、`onSelectSpot` がその `targetSpotId` で 1 回呼ばれること。
