param(
  [string]$OutputPath = ""
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($OutputPath)) {
  $OutputPath = Join-Path $root "RainseedStudio-playable.zip"
} elseif (-not [System.IO.Path]::IsPathRooted($OutputPath)) {
  $OutputPath = Join-Path $root $OutputPath
}

$files = @(
  "index.html",
  "story.js",
  "manifest.js",
  "css/player.css",
  "js/core.js",
  "js/player.js"
)

$stage = Join-Path $env:TEMP ("rainseed-playable-" + [Guid]::NewGuid().ToString("N"))

try {
  # Keep Android gallery scanners away from the extracted image / voice assets.
  New-Item -ItemType File -Path (Join-Path $stage ".nomedia") -Force | Out-Null

  foreach ($relative in $files) {
    $source = Join-Path $root $relative
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
      throw "Missing required runtime file: $relative"
    }
    $destination = Join-Path $stage $relative
    $parent = Split-Path -Parent $destination
    if (-not (Test-Path -LiteralPath $parent)) {
      New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    Copy-Item -LiteralPath $source -Destination $destination -Force
  }

  $assets = Join-Path $root "replaceables"
  if (-not (Test-Path -LiteralPath $assets -PathType Container)) {
    throw "Missing replaceables folder."
  }
  Copy-Item -LiteralPath $assets -Destination (Join-Path $stage "replaceables") -Recurse -Force

  # Warn (not fail) when the manifest or story mentions assets that are not present.
  $referenced = New-Object System.Collections.Generic.HashSet[string]
  foreach ($manifestName in @("manifest.js", "story.js")) {
    $raw = Get-Content -LiteralPath (Join-Path $root $manifestName) -Raw -Encoding UTF8
    $matches = [regex]::Matches($raw, "replaceables/[A-Za-z0-9_./\-]+")
    foreach ($match in $matches) {
      [void]$referenced.Add($match.Value.TrimEnd("."))
    }
  }
  foreach ($asset in ($referenced | Sort-Object)) {
    if (-not (Test-Path -LiteralPath (Join-Path $stage $asset) -PathType Leaf)) {
      Write-Host ("[note] Asset referenced but missing (runtime will fall back): " + $asset)
    }
  }

  if (Test-Path -LiteralPath $OutputPath -PathType Leaf) {
    Remove-Item -LiteralPath $OutputPath -Force
  }
  $outputDir = Split-Path -Parent $OutputPath
  if (-not (Test-Path -LiteralPath $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
  }

  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::CreateFromDirectory($stage, $OutputPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)

  $zip = [System.IO.Compression.ZipFile]::OpenRead($OutputPath)
  try {
    $count = $zip.Entries.Count
    $forbidden = @($zip.Entries | Where-Object {
      $_.FullName -match "(^|/)(editor\.html|editor\.js|editor\.css|tools/|\.build/)" -or
      $_.FullName -match "rainseed\.studio\.draft"
    })
    if ($forbidden.Count -gt 0) {
      throw "Playable package unexpectedly contains editor or draft files."
    }
  } finally {
    $zip.Dispose()
  }

  $size = [Math]::Round((Get-Item -LiteralPath $OutputPath).Length / 1MB, 2)
  Write-Host ("[ok] " + $count + " files packed (" + $size + " MB).")
  Write-Host ("[ok] " + $OutputPath)
  Write-Host "[ok] Contains index.html, story.js, manifest.js, player runtime, replaceables and .nomedia only."
  exit 0
}
catch {
  Write-Host ("[error] " + $_.Exception.Message)
  exit 1
}
finally {
  if (Test-Path -LiteralPath $stage) {
    Remove-Item -LiteralPath $stage -Recurse -Force
  }
}
