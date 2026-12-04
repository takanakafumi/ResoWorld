param(
    [string]$SpotId = '',
    [string]$CacheDir = '',
    [int]$WebpQuality = 88,
    [switch]$KeepTemp
)

$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$ConfigPath = Join-Path $PSScriptRoot 'viewshed-config.json'
$PyScript = Join-Path $PSScriptRoot 'render_viewshed.py'
$OutDir = Join-Path $RepoRoot 'apps\web\public\maps\viewshed'
$ManifestOut = Join-Path $OutDir 'viewshed-manifest.json'

if (-not $CacheDir) {
    $CacheDir = Join-Path $RepoRoot '.cache\viewshed-dem'
}
$TempDir = Join-Path $RepoRoot '.cache\viewshed-tmp'

function Read-DotEnvLocal {
    param([string]$Path)
    $map = @{}
    if (-not (Test-Path $Path)) { return $map }
    foreach ($line in (Get-Content -Path $Path -Encoding UTF8)) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith('#')) { continue }
        $idx = $trimmed.IndexOf('=')
        if ($idx -le 0) { continue }
        $key = $trimmed.Substring(0, $idx).Trim()
        $val = $trimmed.Substring($idx + 1).Trim()
        if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
            $val = $val.Substring(1, $val.Length - 2)
        }
        $map[$key] = $val
    }
    return $map
}

function Resolve-ToolPath {
    param(
        [string]$EnvName,
        [string]$CmdName,
        [string[]]$Fallbacks,
        [hashtable]$DotEnv
    )
    $envVal = [Environment]::GetEnvironmentVariable($EnvName)
    if ($envVal -and (Test-Path $envVal)) { return $envVal }
    if ($DotEnv.ContainsKey($EnvName) -and $DotEnv[$EnvName] -and (Test-Path $DotEnv[$EnvName])) {
        return $DotEnv[$EnvName]
    }
    $cmd = Get-Command $CmdName -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) { return $cmd.Source }
    foreach ($fb in $Fallbacks) {
        if (Test-Path $fb) { return $fb }
    }
    throw "Required tool '$CmdName' was not found. Set $EnvName in environment or $RepoRoot\.env.local, or add '$CmdName' to PATH."
}

$dotEnv = Read-DotEnvLocal -Path (Join-Path $RepoRoot '.env.local')
$BlenderExe = Resolve-ToolPath -EnvName 'RESOWORLD_BLENDER_EXE' -CmdName 'blender' -Fallbacks @(
    'A:\Blender\blender-5.3.0-windows-x64\blender.exe',
    'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
) -DotEnv $dotEnv
$FfmpegExe = Resolve-ToolPath -EnvName 'RESOWORLD_FFMPEG_EXE' -CmdName 'ffmpeg' -Fallbacks @(
    'B:\ffmpeg-7.0.2-essentials_build\bin\ffmpeg.exe'
) -DotEnv $dotEnv

New-Item -ItemType Directory -Force -Path $CacheDir | Out-Null
New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$blArgs = @(
    '--background',
    '--python-exit-code', '1',
    '--python', $PyScript,
    '--',
    '--config', $ConfigPath,
    '--cache-dir', $CacheDir,
    '--temp-dir', $TempDir,
    '--manifest-out', $ManifestOut
)
if ($SpotId) {
    $blArgs += @('--spot', $SpotId)
}

Write-Output "Running Blender renderer: $BlenderExe"
& $BlenderExe @blArgs
if ($LASTEXITCODE -ne 0) {
    throw "render_viewshed.py failed with exit code $LASTEXITCODE"
}

$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$manifest = [System.IO.File]::ReadAllText($ManifestOut, $utf8NoBom) | ConvertFrom-Json

$convertedCount = 0
$totalWebpBytes = 0

foreach ($prop in $manifest.spotsById.PSObject.Properties) {
    $sid = $prop.Name
    if ($SpotId -and $sid -ne $SpotId) {
        foreach ($sc in $prop.Value.scenarios) {
            if ($sc.PSObject.Properties['eyeBytes']) { $totalWebpBytes += [int64]$sc.eyeBytes }
            if ($sc.PSObject.Properties['dioramaBytes']) { $totalWebpBytes += [int64]$sc.dioramaBytes }
        }
        continue
    }

    $spotOutDir = Join-Path $OutDir $sid
    New-Item -ItemType Directory -Force -Path $spotOutDir | Out-Null

    foreach ($sc in $prop.Value.scenarios) {
        $tag = $sc.tag
        $eyePng = Join-Path $TempDir (Join-Path $sid "eye-$tag.png")
        $dioPng = Join-Path $TempDir (Join-Path $sid "diorama-$tag.png")
        $eyeWebp = Join-Path $spotOutDir "eye-$tag.webp"
        $dioWebp = Join-Path $spotOutDir "diorama-$tag.webp"

        if (-not (Test-Path $eyePng)) { throw "Missing rendered PNG: $eyePng" }
        if (-not (Test-Path $dioPng)) { throw "Missing rendered PNG: $dioPng" }

        & $FfmpegExe -loglevel error -y -i $eyePng -c:v libwebp -quality $WebpQuality $eyeWebp
        if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed encoding $eyeWebp" }

        & $FfmpegExe -loglevel error -y -i $dioPng -c:v libwebp -quality $WebpQuality $dioWebp
        if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed encoding $dioWebp" }

        $eyeLen = (Get-Item $eyeWebp).Length
        $dioLen = (Get-Item $dioWebp).Length
        $sc | Add-Member -NotePropertyName 'eyeBytes' -NotePropertyValue $eyeLen -Force
        $sc | Add-Member -NotePropertyName 'dioramaBytes' -NotePropertyValue $dioLen -Force

        $convertedCount += 2
        $totalWebpBytes += ($eyeLen + $dioLen)
    }
}

$jsonText = $manifest | ConvertTo-Json -Depth 16
[System.IO.File]::WriteAllText($ManifestOut, $jsonText, $utf8NoBom)

if (-not $KeepTemp -and (Test-Path $TempDir)) {
    Remove-Item -Path $TempDir -Recurse -Force
}

$totalKB = [Math]::Round($totalWebpBytes / 1024.0, 1)
Write-Output "Encoded $convertedCount WebP images (total bundle: $totalKB KB) -> $OutDir"
Write-Output "Manifest updated -> $ManifestOut"
