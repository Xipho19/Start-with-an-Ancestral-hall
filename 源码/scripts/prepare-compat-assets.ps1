$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$assetRoot = Join-Path $root 'public/assets'
$ffmpeg = (Get-Command ffmpeg -ErrorAction Stop).Source
$assetRootPrefix = $assetRoot.TrimEnd('\') + '\'

if (-not (Test-Path -LiteralPath $assetRoot)) {
  throw "资源目录不存在: $assetRoot"
}

$converted = 0
$totalBytes = 0
$files = Get-ChildItem -LiteralPath $assetRoot -Recurse -Filter '*.webp' -File

# 回退图只在「不支持 WebP 的老设备」上加载，而这些设备屏幕普遍更小，
# 且这几类图的实际显示尺寸远小于源图，因此按用途降分辨率 + 调色板量化：
#   cutout 大立绘 415x720 → 320 宽（详情页 200x290、荣耀卡 152x216，2x 足够）
#   npc / avatar      → 原尺寸（本就只有 180 见方）
#   icons / ui        → 原尺寸（96~256，已经是 2x 边界）
# 量化到 256 色调色板（pal8 + tRNS 透明索引）后体积约为真彩色 PNG 的 1/4。
function Get-FallbackWidth([string] $relativeForPattern) {
  if ($relativeForPattern -like 'cutout\*' -or $relativeForPattern -like 'portraits\cutout\*') { return 320 }
  return 0
}

# CG 与场景插画都是整幅不透明画面（无 alpha），用 JPEG 回退即可，
# 体积从 28 MB 级降到 4 MB 级；带透明通道的头像/图标仍必须用 PNG。
# 旧版本生成过同名 PNG，这里先清掉，避免它们继续被打进上架包。
$jpegOnlyDirs = @('cg', 'scenes')
foreach ($dirName in $jpegOnlyDirs) {
  $dirPath = Join-Path $assetRoot $dirName
  if (-not (Test-Path -LiteralPath $dirPath)) { continue }
  $resolvedDir = [System.IO.Path]::GetFullPath($dirPath)
  if (-not $resolvedDir.StartsWith($assetRootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "回退图目录越出资源根目录: $resolvedDir"
  }
  Get-ChildItem -LiteralPath $resolvedDir -Filter '*.png' -File | ForEach-Object {
    Remove-Item -LiteralPath $_.FullName -Force
  }
}

foreach ($file in $files) {
  $relative = $file.FullName.Substring($assetRootPrefix.Length)
  $relativeForPattern = $relative -replace '/', '\'
  $useJpeg = $relativeForPattern -like 'backgrounds\*' `
    -or $relativeForPattern -like 'portraits\spouse-*.webp' `
    -or $relativeForPattern -like 'cg\*' `
    -or $relativeForPattern -like 'scenes\*'
  $extension = if ($useJpeg) { '.jpg' } else { '.png' }
  $targetRelative = [IO.Path]::ChangeExtension($relative, $extension)
  $target = Join-Path $assetRoot $targetRelative
  $targetDirectory = Split-Path -Parent $target

  New-Item -ItemType Directory -Force -Path $targetDirectory | Out-Null
  if ($useJpeg) {
    & $ffmpeg -y -hide_banner -loglevel error -i $file.FullName -frames:v 1 -q:v 6 $target
  } else {
    $width = Get-FallbackWidth $relativeForPattern
    # 先缩放，再生成 256 色调色板并套用；sierra2_4a 抖动保留渐变，
    # alpha_threshold=128 让调色板 PNG 能用单一透明索引表达镂空边缘。
    $filters = @()
    if ($width -gt 0) { $filters += "scale=${width}:-1:flags=lanczos" }
    $filters += 'split[a][b]'
    $filters += '[a]palettegen=max_colors=256:reserve_transparent=1:stats_mode=full[p]'
    $filters += '[b][p]paletteuse=dither=sierra2_4a:alpha_threshold=128'
    & $ffmpeg -y -hide_banner -loglevel error -i $file.FullName -vf ($filters -join ',') -frames:v 1 $target
  }
  if ($LASTEXITCODE -ne 0) {
    throw "图片回退生成失败: $relative"
  }

  $converted += 1
  $totalBytes += (Get-Item -LiteralPath $target).Length
}

Write-Output "[compat-assets] generated $converted fallback files, $totalBytes bytes"
