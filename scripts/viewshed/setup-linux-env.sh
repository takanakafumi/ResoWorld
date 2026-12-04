#!/usr/bin/env bash
set -euo pipefail

# Idempotent Linux / Remote VM setup for ResoWorld 3D Paleo Viewshed generator.
# Installs official Blender 5.3.0 (matching local Windows PC version for pixel-identical
# EEVEE output), ffmpeg (libwebp), and Mesa/X11/Xvfb headless OpenGL runtime.

BLENDER_VERSION="${RESOWORLD_BLENDER_VERSION:-5.3.0}"
BLENDER_MAJOR_MINOR="${BLENDER_VERSION%.*}"
TOOLS_DIR="${RESOWORLD_TOOLS_DIR:-${HOME}/tools}"
BLENDER_DIR="${TOOLS_DIR}/blender-${BLENDER_VERSION}-linux-x64"
BLENDER_BIN="${BLENDER_DIR}/blender"
TARBALL_NAME="blender-${BLENDER_VERSION}-linux-x64.tar.xz"
DOWNLOAD_URL="https://download.blender.org/release/Blender${BLENDER_MAJOR_MINOR}/${TARBALL_NAME}"

echo "[setup-viewshed-linux] Target Blender: ${BLENDER_VERSION} -> ${BLENDER_BIN}"

if command -v apt-get >/dev/null 2>&1; then
  SUDO=""
  if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then
    SUDO="sudo"
  fi
  echo "[setup-viewshed-linux] Installing ffmpeg, xvfb, and Mesa/X11 headless libraries..."
  ${SUDO} apt-get update -qq
  ${SUDO} apt-get install -y -qq \
    curl \
    xz-utils \
    ffmpeg \
    xvfb \
    libgl1 \
    libgl1-mesa-dri \
    libegl1 \
    libxi6 \
    libxxf86vm1 \
    libxfixes3 \
    libxrender1 \
    libxkbcommon0 \
    libsm6 \
    libice6 \
    mesa-utils
else
  echo "[setup-viewshed-linux] Warning: apt-get not found; assuming ffmpeg, xvfb-run, and Mesa/X11 libraries are already installed." >&2
fi

mkdir -p "${TOOLS_DIR}"

if [ -x "${BLENDER_BIN}" ]; then
  echo "[setup-viewshed-linux] Blender already installed: ${BLENDER_BIN}"
else
  TMP_TAR="/tmp/${TARBALL_NAME}"
  echo "[setup-viewshed-linux] Downloading ${DOWNLOAD_URL} ..."
  curl -fL --progress-bar -o "${TMP_TAR}" "${DOWNLOAD_URL}"
  echo "[setup-viewshed-linux] Extracting to ${TOOLS_DIR} ..."
  tar -xf "${TMP_TAR}" -C "${TOOLS_DIR}"
  rm -f "${TMP_TAR}"
fi

echo "[setup-viewshed-linux] Verifying toolchain..."
"${BLENDER_BIN}" --version | head -n 4
ffmpeg -version | head -n 2
command -v xvfb-run >/dev/null 2>&1 && echo "xvfb-run: $(command -v xvfb-run)"
echo "[setup-viewshed-linux] Ready! Run ./scripts/viewshed/generate-viewsheds.sh --spot <spotId>"
