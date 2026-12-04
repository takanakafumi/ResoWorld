# ResoWorld Viewshed Asset Generator（自宅 PC 用）

ResoWorld 本体の各スポット向けに、国土地理院 DEM10B（z12）と仮想海面シナリオ（`0m` / `+5m`）を用いた **純粋地形・水面 WebP 背景** と **投影メタデータ JSON（`viewshed-manifest.json`）** を事前生成するためのローカル専用パイプラインです。

> **重要**: Remote Agent や GitHub Pages CI では Blender を実行しません。生成された WebP と `viewshed-manifest.json` だけを Git にコミットして連携します。

## 1. 前提環境（自宅 PC）

- **Blender 5.3+**（`numpy` 同梱）
- **ffmpeg**（`libwebp` 有効ビルド）
- Windows の場合、環境変数またはリポジトリ直下の `.env.local` で実行パスを指定できます（`PATH` が通っていれば自動検出されます）：

```dotenv
RESOWORLD_BLENDER_EXE=A:\Blender\blender-5.3.0-windows-x64\blender.exe
RESOWORLD_FFMPEG_EXE=B:\ffmpeg-7.0.2-essentials_build\bin\ffmpeg.exe
```

## 2. `.gitignore` の推奨設定

DEM キャッシュ（`.npy`）と一時 PNG は Git 管理対象外にするため、ResoWorld ルートの `.gitignore` に以下を含めてください：

```gitignore
.cache/
```

## 3. 実行方法

### 全スポットを再生成する

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\viewshed\generate-viewsheds.ps1
```

### 特定スポットだけ生成・更新する

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\viewshed\generate-viewsheds.ps1 -SpotId spot-kashii-gu
```

### オプション

| パラメータ | 説明 | 既定値 |
| --- | --- | --- |
| `-SpotId` | 対象スポット ID のみ再生成（`viewshed-manifest.json` は他スポットとマージ維持） | すべて |
| `-CacheDir` | GSI 標高タイル `.npy` の保存先 | `<RepoRoot>\.cache\viewshed-dem` |
| `-WebpQuality` | `libwebp` エンコード品質 | `88` |
| `-KeepTemp` | 中間 PNG（`.cache\viewshed-tmp`）を削除せず残す | 終了時削除 |

## 4. 出力物とコミット前チェックリスト

生成される公開アセットは以下にまとまります：

- `apps/web/public/maps/viewshed/viewshed-manifest.json`
- `apps/web/public/maps/viewshed/<spotId>/eye-0m.webp`
- `apps/web/public/maps/viewshed/<spotId>/eye-5m.webp`
- `apps/web/public/maps/viewshed/<spotId>/diorama-0m.webp`
- `apps/web/public/maps/viewshed/<spotId>/diorama-5m.webp`

コミット前の確認：
1. `apps/web/public/maps/viewshed/` に中間 `.png` やローカル絶対パスが含まれていないこと。
2. 新しい `spotId` / `targetSpotId` が `apps/web/src/data/published-review-dataset.json`（`atlas.spots[].id`）と一致していること。
3. 既存の同期・テスト（`pnpm --dir apps/web test` / `build:pages` 等）が通ること。
