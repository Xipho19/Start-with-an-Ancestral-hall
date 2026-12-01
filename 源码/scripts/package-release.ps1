[CmdletBinding()]
param(
  [string]$OutputPath = ''
)

$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$dist = [System.IO.Path]::GetFullPath((Join-Path $root 'dist'))
$packageDir = [System.IO.Path]::GetFullPath((Join-Path $root 'package-dist'))

if (-not (Test-Path -LiteralPath (Join-Path $dist 'index.html') -PathType Leaf)) {
  throw "dist/index.html is missing. Run pnpm build first."
}

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
  $target = Join-Path $packageDir 'zu-zong-lamps-upload.zip'
} elseif ([System.IO.Path]::IsPathRooted($OutputPath)) {
  $target = $OutputPath
} else {
  $target = Join-Path $root $OutputPath
}
$target = [System.IO.Path]::GetFullPath($target)
$packagePrefix = $packageDir.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

# Only allow output inside package-dist so unrelated workspace files are never touched.
if (-not $target.StartsWith($packagePrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Release package must be inside package-dist: $target"
}

New-Item -ItemType Directory -Path $packageDir -Force | Out-Null
if (Test-Path -LiteralPath $target -PathType Leaf) {
  Remove-Item -LiteralPath $target -Force
}

Compress-Archive `
  -Path (Join-Path $dist '*') `
  -DestinationPath $target `
  -CompressionLevel Optimal `
  -Force

$zip = Get-Item -LiteralPath $target
Write-Output "[release] package: $($zip.FullName)"
Write-Output "[release] bytes: $($zip.Length)"
