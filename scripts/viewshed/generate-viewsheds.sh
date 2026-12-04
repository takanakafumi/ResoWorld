#!/usr/bin/env bash
set -euo pipefail

# ResoWorld 3D Paleo Viewshed Asset Generator (Linux / Remote VM / macOS runner)
# Mirrors scripts/viewshed/generate-viewsheds.ps1 with identical manifest schema and WebP quality.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
CONFIG_PATH="${SCRIPT_DIR}/viewshed-config.json"
PY_SCRIPT="${SCRIPT_DIR}/render_viewshed.py"
OUT_DIR="${REPO_ROOT}/apps/web/public/maps/viewshed"
MANIFEST_OUT="${OUT_DIR}/viewshed-manifest.json"
CACHE_DIR="${REPO_ROOT}/.cache/viewshed-dem"
TEMP_DIR="${REPO_ROOT}/.cache/viewshed-tmp"

SPOT_ID=""
WEBP_QUALITY=88
KEEP_TEMP=0
DRY_RUN=0

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Options:
  --spot <spotId>        Render and encode only the specified spotId (merges into viewshed-manifest.json)
  --cache-dir <dir>      Directory for cached GSI DEM .npy tiles (default: <RepoRoot>/.cache/viewshed-dem)
  --webp-quality <int>   libwebp quality 0-100 (default: 88)
  --keep-temp            Keep intermediate PNG files in .cache/viewshed-tmp
  --dry-run              Resolve tools/paths and print command without rendering
  -h, --help             Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --spot|-SpotId)
      SPOT_ID="${2:?Missing value for $1}"
      shift 2
      ;;
    --cache-dir|-CacheDir)
      CACHE_DIR="${2:?Missing value for $1}"
      shift 2
      ;;
    --webp-quality|-WebpQuality)
      WEBP_QUALITY="${2:?Missing value for $1}"
      shift 2
      ;;
    --keep-temp|-KeepTemp)
      KEEP_TEMP=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

read_dotenv_value() {
  local key="$1"
  local env_file="${REPO_ROOT}/.env.local"
  if [ ! -f "${env_file}" ]; then
    return 1
  fi
  local line
  line="$(grep -E "^[[:space:]]*${key}=" "${env_file}" | tail -n 1 || true)"
  if [ -z "${line}" ]; then
    return 1
  fi
  local val="${line#*=}"
  val="${val#"${val%%[![:space:]]*}"}"
  val="${val%"${val##*[![:space:]]}"}"
  val="${val%\"}"
  val="${val#\"}"
  val="${val%\'}"
  val="${val#\'}"
  printf '%s' "${val}"
}

resolve_tool() {
  local env_name="$1"
  local cmd_name="$2"
  shift 2

  local env_val="${!env_name:-}"
  if [ -n "${env_val}" ] && [ -x "${env_val}" ]; then
    printf '%s' "${env_val}"
    return 0
  fi

  local dotenv_val=""
  dotenv_val="$(read_dotenv_value "${env_name}" || true)"
  if [ -n "${dotenv_val}" ] && [ -x "${dotenv_val}" ]; then
    printf '%s' "${dotenv_val}"
    return 0
  fi

  local fallback
  for fallback in "$@"; do
    if [ -n "${fallback}" ] && [ -x "${fallback}" ]; then
      printf '%s' "${fallback}"
      return 0
    fi
  done

  if command -v "${cmd_name}" >/dev/null 2>&1; then
    command -v "${cmd_name}"
    return 0
  fi

  echo "Error: Required tool '${cmd_name}' was not found." >&2
  echo "Run ./scripts/viewshed/setup-linux-env.sh or set ${env_name} in environment / .env.local." >&2
  exit 1
}

BLENDER_VERSION="${RESOWORLD_BLENDER_VERSION:-5.3.0}"
BLENDER_EXE="$(resolve_tool RESOWORLD_BLENDER_EXE blender \
  "${HOME}/tools/blender-${BLENDER_VERSION}-linux-x64/blender" \
  "/opt/blender/blender" \
  "/usr/local/bin/blender")"
FFMPEG_EXE="$(resolve_tool RESOWORLD_FFMPEG_EXE ffmpeg \
  "/usr/bin/ffmpeg" \
  "/usr/local/bin/ffmpeg")"

# Auto-detect GPU-less Linux VM (even if DISPLAY is already set to an Xvfb session)
# -> use xvfb-run + Mesa software OpenGL so Blender EEVEE runs reliably headlessly.
USE_HEADLESS_SWGL="${RESOWORLD_HEADLESS_SOFTWARE_GL:-auto}"
RUNNER_PREFIX=()
if [ "${USE_HEADLESS_SWGL}" = "auto" ]; then
  if [ "$(uname -s)" = "Linux" ] && ! command -v nvidia-smi >/dev/null 2>&1; then
    if [ ! -d /dev/dri ] || [ -z "$(ls -A /dev/dri 2>/dev/null || true)" ]; then
      USE_HEADLESS_SWGL="1"
    else
      USE_HEADLESS_SWGL="0"
    fi
  else
    USE_HEADLESS_SWGL="0"
  fi
fi

if [ "${USE_HEADLESS_SWGL}" = "1" ]; then
  if ! command -v xvfb-run >/dev/null 2>&1; then
    echo "Error: Headless software GL requested but xvfb-run is missing. Run ./scripts/viewshed/setup-linux-env.sh." >&2
    exit 1
  fi
  RUNNER_PREFIX=(xvfb-run -a env LIBGL_ALWAYS_SOFTWARE=1)
fi

BL_ARGS=(
  --background
  --python-exit-code 1
  --python "${PY_SCRIPT}"
  --
  --config "${CONFIG_PATH}"
  --cache-dir "${CACHE_DIR}"
  --temp-dir "${TEMP_DIR}"
  --manifest-out "${MANIFEST_OUT}"
)
if [ -n "${SPOT_ID}" ]; then
  BL_ARGS+=(--spot "${SPOT_ID}")
fi

echo "Blender: ${BLENDER_EXE}"
echo "ffmpeg:  ${FFMPEG_EXE}"
echo "Mode:    $([ "${USE_HEADLESS_SWGL}" = "1" ] && echo "Headless Xvfb + Mesa software OpenGL" || echo "Direct GPU/Display")"
echo "Target:  ${SPOT_ID:-ALL spots in viewshed-config.json}"

if [ "${DRY_RUN}" = "1" ]; then
  echo "[dry-run] Command:"
  printf '  %q' "${RUNNER_PREFIX[@]}" "${BLENDER_EXE}" "${BL_ARGS[@]}"
  echo ""
  exit 0
fi

mkdir -p "${CACHE_DIR}" "${TEMP_DIR}" "${OUT_DIR}"

echo "Running Blender renderer..."
"${RUNNER_PREFIX[@]}" "${BLENDER_EXE}" "${BL_ARGS[@]}"

python3 - "${MANIFEST_OUT}" "${TEMP_DIR}" "${OUT_DIR}" "${FFMPEG_EXE}" "${WEBP_QUALITY}" "${SPOT_ID}" <<'PY'
import json
import subprocess
import sys
from pathlib import Path

manifest_path = Path(sys.argv[1])
temp_dir = Path(sys.argv[2])
out_dir = Path(sys.argv[3])
ffmpeg_exe = sys.argv[4]
webp_quality = str(int(sys.argv[5]))
spot_filter = sys.argv[6]

manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
spots_by_id = manifest.get("spotsById", {})

converted_count = 0
total_webp_bytes = 0

for sid, spot_data in spots_by_id.items():
    if spot_filter and sid != spot_filter:
        for sc in spot_data.get("scenarios", []):
            total_webp_bytes += int(sc.get("eyeBytes", 0))
            total_webp_bytes += int(sc.get("dioramaBytes", 0))
        continue

    spot_out_dir = out_dir / sid
    spot_out_dir.mkdir(parents=True, exist_ok=True)

    for sc in spot_data.get("scenarios", []):
        tag = sc["tag"]
        eye_png = temp_dir / sid / f"eye-{tag}.png"
        dio_png = temp_dir / sid / f"diorama-{tag}.png"
        eye_webp = spot_out_dir / f"eye-{tag}.webp"
        dio_webp = spot_out_dir / f"diorama-{tag}.webp"

        if not eye_png.exists():
            raise FileNotFoundError(f"Missing rendered PNG: {eye_png}")
        if not dio_png.exists():
            raise FileNotFoundError(f"Missing rendered PNG: {dio_png}")

        subprocess.run(
            [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(eye_png), "-c:v", "libwebp", "-quality", webp_quality, str(eye_webp)],
            check=True,
        )
        subprocess.run(
            [ffmpeg_exe, "-loglevel", "error", "-y", "-i", str(dio_png), "-c:v", "libwebp", "-quality", webp_quality, str(dio_webp)],
            check=True,
        )

        eye_len = eye_webp.stat().st_size
        dio_len = dio_webp.stat().st_size
        sc["eyeBytes"] = eye_len
        sc["dioramaBytes"] = dio_len

        converted_count += 2
        total_webp_bytes += eye_len + dio_len

manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Encoded {converted_count} WebP images (total bundle: {round(total_webp_bytes / 1024.0, 1)} KB) -> {out_dir}")
print(f"Manifest updated -> {manifest_path}")
PY

if [ "${KEEP_TEMP}" -eq 0 ] && [ -d "${TEMP_DIR}" ]; then
  rm -rf "${TEMP_DIR}"
fi
