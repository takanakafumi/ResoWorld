# ResoWorld Viewshed Asset Generator（ローカル PC / リモート Linux 両対応）

ResoWorld 本体の各スポット向けに、国土地理院 DEM10B（z12）と仮想海面シナリオ（`0m` / `+5m`）を用いた **純粋地形・水面 WebP 背景** と **投影メタデータ JSON（`viewshed-manifest.json`）** を事前生成するためのパイプラインです。

> **重要**: GitHub Pages ビルド CI では Blender を実行しません。自宅 PC またはリモート Linux 環境で生成した WebP と `viewshed-manifest.json` だけを Git にコミットして連携します。

---

## 1. 実行環境の使い分け（推奨運用）

どちらの環境も **公式 Blender 5.3.0** ＋ **`ffmpeg`（`libwebp` quality 88）** を使うため、出力画像は **SSIM 0.998+ / PSNR 54〜58 dB** で完全互換です。

| 用途 | 推奨環境 | 目安時間（1 スポット / 4 枚） |
| --- | --- | --- |
| 1〜3 スポットの新規追加・微調整 | **リモート Linux VM**（`generate-viewsheds.sh`） | 約 5 分（CPU / Mesa ソフトウェア OpenGL） |
| 全スポット（10 地点以上）の一括再生成 | **自宅 PC GPU**（`generate-viewsheds.ps1`） | 数秒〜十数秒 / スポット |

---

## 2. リモート Linux / Ubuntu 環境でのセットアップ & 実行

新しいリモート VM では、まずセットアップスクリプトで公式 Blender 5.3.0 と `ffmpeg`・Mesa/Xvfb ランタイムを導入します（約 40〜50 秒・冪等）：

```bash
./scripts/viewshed/setup-linux-env.sh
```

### 特定スポットだけ生成・更新する（推奨）

```bash
./scripts/viewshed/generate-viewsheds.sh --spot spot-kashii-gu
```

### 全スポットを再生成する

```bash
./scripts/viewshed/generate-viewsheds.sh
```

### ドライラン（ツール解決・起動コマンドの確認のみ）

```bash
./scripts/viewshed/generate-viewsheds.sh --spot spot-kashii-gu --dry-run
```

> GPU が無いヘッドレス Linux 環境では、`xvfb-run -a env LIBGL_ALWAYS_SOFTWARE=1` を自動適用します。GPU 付き Linux 環境では直接実行されます（強制切替したい場合は `RESOWORLD_HEADLESS_SOFTWARE_GL=1` または `0` を指定）。

---

## 3. 自宅 PC（Windows PowerShell）での前提環境 & 実行

- **Blender 5.3+**（`numpy` 同梱）
- **ffmpeg**（`libwebp` 有効ビルド）
- Windows の場合、環境変数またはリポジトリ直下の `.env.local` で実行パスを指定できます（`PATH` が通っていれば自動検出されます）：

```dotenv
RESOWORLD_BLENDER_EXE=A:\Blender\blender-5.3.0-windows-x64\blender.exe
RESOWORLD_FFMPEG_EXE=B:\ffmpeg-7.0.2-essentials_build\bin\ffmpeg.exe
```

### 全スポットを再生成する

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\viewshed\generate-viewsheds.ps1
```

### 特定スポットだけ生成・更新する

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\viewshed\generate-viewsheds.ps1 -SpotId spot-kashii-gu
```

---

## 4. 共通オプション

| Linux (`generate-viewsheds.sh`) | Windows (`generate-viewsheds.ps1`) | 説明 | 既定値 |
| --- | --- | --- | --- |
| `--spot <id>` | `-SpotId <id>` | 対象スポット ID のみ再生成（`viewshed-manifest.json` は他スポットとマージ維持） | すべて |
| `--cache-dir <dir>` | `-CacheDir <dir>` | GSI 標高タイル `.npy` の保存先 | `<RepoRoot>/.cache/viewshed-dem` |
| `--webp-quality <int>` | `-WebpQuality <int>` | `libwebp` エンコード品質 | `88` |
| `--keep-temp` | `-KeepTemp` | 中間 PNG（`.cache/viewshed-tmp`）を削除せず残す | 終了時削除 |
| `--dry-run` | — | ツールパスと実行コマンドのみ検証して終了 | 無効 |

> DEM キャッシュ（`.cache/`）と一時 PNG はリポジトリ直下の `.gitignore` で除外されています。

---

## 5. 出力物とコミット前チェックリスト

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
