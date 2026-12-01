$ErrorActionPreference = 'Stop'

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$assetRoot = (Resolve-Path (Join-Path $root 'public/assets')).Path
$ffmpeg = (Get-Command ffmpeg -ErrorAction Stop).Source
$ffprobe = (Get-Command ffprobe -ErrorAction Stop).Source
$assetRootPrefix = $assetRoot.TrimEnd('\') + '\'

function Assert-InAssetRoot([string] $path) {
  $fullPath = [IO.Path]::GetFullPath($path)
  if (-not $fullPath.StartsWith($assetRootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Asset path escaped the public/assets root: $fullPath"
  }
}

function Add-Plan([System.Collections.Generic.List[object]] $plans, [string] $relative, [int] $width) {
  $plans.Add([pscustomobject]@{
      Relative = $relative
      Width = $width
    })
}

if (-not (Test-Path -LiteralPath $assetRoot)) {
  throw "Asset directory does not exist: $assetRoot"
}

$plans = [System.Collections.Generic.List[object]]::new()

# Keep roughly 1.7 to 2x the 430 design width. This covers dense screens
# without shipping generated artwork at its original 1024/1400px width.
$backgroundPlan = @(
  'backgrounds/main-menu.webp',
  'backgrounds/family.webp',
  'backgrounds/events.webp',
  'backgrounds/genealogy.webp',
  'backgrounds/industry.webp',
  'backgrounds/opening-story.webp',
  'backgrounds/map-realm.webp',
  'backgrounds/imperial-city.webp',
  'backgrounds/mansion.webp',
  'backgrounds/court-dossier.webp'
)
$backgroundPlan | ForEach-Object { Add-Plan $plans $_ 768 }

Get-ChildItem -LiteralPath (Join-Path $assetRoot 'backgrounds/maps') -Filter '*.webp' -File |
  ForEach-Object {
    Add-Plan $plans $_.FullName.Substring($assetRootPrefix.Length) 768
  }

# Scene map illustrations render at about 340px wide; 512px keeps a useful
# sharpness margin without shipping the 768px source size.
Get-ChildItem -LiteralPath (Join-Path $assetRoot 'scenes') -Filter 'scene-map-*.webp' -File |
  ForEach-Object {
    Add-Plan $plans $_.FullName.Substring($assetRootPrefix.Length) 512
  }

# Court icons render at 20-40 design pixels; 128px keeps a useful texture margin.
Get-ChildItem -LiteralPath (Join-Path $assetRoot 'icons/court') -Filter '*.webp' -File |
  Where-Object { $_.BaseName -match '^(faction|office|status)-\d{2}$' } |
  ForEach-Object {
    Add-Plan $plans $_.FullName.Substring($assetRootPrefix.Length) 128
  }

$resourcePlan = @(
  'icons/resource-coin.webp',
  'icons/resource-jade.webp',
  'icons/resource-seal.webp'
)
$resourcePlan | ForEach-Object { Add-Plan $plans $_ 128 }
# 产业徽章：卡片上按 40-48 设计像素渲染，96px 恰好 2x，不再放大。
$industryPlan = @(
  'icons/industry-teahill.webp',
  'icons/industry-kiln.webp',
  'icons/industry-quarry.webp',
  'icons/industry-bookshop.webp',
  'icons/industry-ferry.webp',
  'icons/industry-pawnshop.webp',
  'icons/industry-troupe.webp',
  'icons/industry-stable.webp'
)
$industryPlan | ForEach-Object { Add-Plan $plans $_ 96 }

$anomalyPlan = @(
  'ui/anomaly-badge-1.webp',
  'ui/anomaly-badge-2.webp',
  'ui/anomaly-badge-3.webp',
  'ui/anomaly-badge-4.webp',
  'ui/anomaly-badge-5.webp',
  'ui/anomaly-badge-6.webp'
)
$anomalyPlan | ForEach-Object { Add-Plan $plans $_ 256 }

Add-Plan $plans 'ui/bottom-panel.webp' 800

$optimized = 0
$skipped = 0
$beforeBytes = [int64] 0
$afterBytes = [int64] 0

foreach ($plan in $plans) {
  $source = Join-Path $assetRoot $plan.Relative
  Assert-InAssetRoot $source
  if (-not (Test-Path -LiteralPath $source)) {
    throw "Planned WebP does not exist: $($plan.Relative)"
  }

  $probe = (& $ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $source 2>$null |
    Select-Object -First 1).Trim()
  if (-not $probe) {
    throw "Could not read image dimensions: $($plan.Relative)"
  }
  $dimensions = $probe -split ','
  $currentWidth = [int] $dimensions[0]
  $before = (Get-Item -LiteralPath $source).Length
  $beforeBytes += $before

  if ($currentWidth -eq $plan.Width) {
    $skipped += 1
    $afterBytes += $before
    continue
  }

  $temp = Join-Path ([IO.Path]::GetTempPath()) ("zu-zong-opt-" + [Guid]::NewGuid().ToString('N') + '.webp')
  try {
    $filter = "scale=$($plan.Width):-2:flags=lanczos"
    & $ffmpeg -y -hide_banner -loglevel error -i $source -vf $filter -frames:v 1 `
      -c:v libwebp -quality 84 -compression_level 6 $temp
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $temp)) {
      throw "Image optimization failed: $($plan.Relative)"
    }

    $optimizedProbe = (& $ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $temp 2>$null |
      Select-Object -First 1).Trim()
    if (-not $optimizedProbe) {
      throw "Could not read optimized image: $($plan.Relative)"
    }

    Move-Item -LiteralPath $temp -Destination $source -Force
    $after = (Get-Item -LiteralPath $source).Length
    $afterBytes += $after
    $optimized += 1
    Write-Output ("[asset-opt] {0}: {1} -> {2} bytes, {3}" -f $plan.Relative, $before, $after, $optimizedProbe)
  } finally {
    if (Test-Path -LiteralPath $temp) {
      Remove-Item -LiteralPath $temp -Force
    }
  }
}

$savedBytes = $beforeBytes - $afterBytes
Write-Output "[asset-opt] optimized $optimized files, skipped $skipped already-sized files"
Write-Output "[asset-opt] planned WebP bytes: $beforeBytes -> $afterBytes (saved $savedBytes bytes)"
