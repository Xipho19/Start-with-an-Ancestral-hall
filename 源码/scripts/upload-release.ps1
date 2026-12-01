[CmdletBinding()]
param(
  [string]$AuthKey = $env:LAMPS_AUTH_KEY,
  [string]$WorksSessionId = $env:LAMPS_WORKS_SESSION_ID,
  [string]$PackagePath = ''
)

$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if ([string]::IsNullOrWhiteSpace($PackagePath)) {
  $PackagePath = Join-Path $root 'package-dist\zu-zong-lamps-upload.zip'
} elseif (-not [System.IO.Path]::IsPathRooted($PackagePath)) {
  $PackagePath = Join-Path $root $PackagePath
}
$PackagePath = [System.IO.Path]::GetFullPath($PackagePath)

if ([string]::IsNullOrWhiteSpace($AuthKey)) {
  throw 'LAMPS_AUTH_KEY is required. Set it in the current shell; do not commit it.'
}
if ([string]::IsNullOrWhiteSpace($WorksSessionId)) {
  throw 'LAMPS_WORKS_SESSION_ID is required. This command only updates an existing work.'
}
if (-not (Test-Path -LiteralPath $PackagePath -PathType Leaf)) {
  throw "Release package not found: $PackagePath"
}

$packageDir = [System.IO.Path]::GetFullPath((Join-Path $root 'package-dist'))
$packagePrefix = $packageDir.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
if (-not $PackagePath.StartsWith($packagePrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Release package must be inside package-dist: $PackagePath"
}

# Windows PowerShell 5.1 does not always load System.Net.Http until it is
# requested explicitly; the same script must work in both Windows PowerShell
# and PowerShell 7.
Add-Type -AssemblyName System.Net.Http -ErrorAction Stop
$client = New-Object System.Net.Http.HttpClient
$form = New-Object System.Net.Http.MultipartFormDataContent
$fileContent = $null
$response = $null
try {
  $client.DefaultRequestHeaders.Add('auth_key', $AuthKey)
  $bytes = [System.IO.File]::ReadAllBytes($PackagePath)
  $fileContent = New-Object System.Net.Http.ByteArrayContent(,$bytes)
  $fileContent.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::Parse('application/zip')
  $form.Add($fileContent, 'file', [System.IO.Path]::GetFileName($PackagePath))
  $form.Add((New-Object System.Net.Http.StringContent($WorksSessionId)), 'worksSessionId')

  $response = $client.PostAsync(
    'https://lamps-api.hoorahgo.com/creator/openapi/upload',
    $form
  ).GetAwaiter().GetResult()
  $body = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()

  if (-not $response.IsSuccessStatusCode) {
    throw "Upload failed with HTTP $([int]$response.StatusCode)."
  }

  try {
    $payload = $body | ConvertFrom-Json
  } catch {
    throw 'Upload returned a non-JSON response.'
  }
  $responseCode = if ($null -ne $payload -and $null -ne $payload.code) {
    [string]$payload.code
  } else {
    ''
  }
  $hasUpdatedWork = $false
  if ($null -ne $payload -and $null -ne $payload.data) {
    $hasUpdatedWork = $null -ne $payload.data.workSessionId
  }
  if (
    $responseCode -notin @('0', '200') -or
    ($responseCode -eq '200' -and -not $hasUpdatedWork)
  ) {
    $message = if ($payload -and $payload.msg) { [string]$payload.msg } else { 'unknown platform error' }
    throw "Platform rejected the update: $message"
  }

  Write-Output "[upload] updated existing work: $WorksSessionId (code $responseCode)"
  Write-Output '[upload] platform accepted the package for review'
} finally {
  if ($response) { $response.Dispose() }
  if ($fileContent) { $fileContent.Dispose() }
  if ($form) { $form.Dispose() }
  if ($client) { $client.Dispose() }
}
