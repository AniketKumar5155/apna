param(
  [string]$OutputPath = (Join-Path (Split-Path $PSScriptRoot -Parent | Split-Path -Parent) "FirstJobPortal_Source.zip")
)

$backendRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$workspaceRoot = (Split-Path $backendRoot -Parent)
$frontendRoot = Join-Path $workspaceRoot "Naukri_Frontend"
if (-not (Test-Path -LiteralPath (Join-Path $frontendRoot ".git"))) {
  throw "Frontend Git repository was not found at $frontendRoot"
}

foreach ($repo in @($backendRoot, $frontendRoot)) {
  $tracked = & git -C $repo ls-files
  if ($LASTEXITCODE -ne 0) { throw "Could not inspect tracked files in $repo" }
  $unsafe = $tracked | Where-Object {
    ($_ -match '(^|/)\.env(?:\..+)?$' -and (Split-Path $_ -Leaf) -ne ".env.example") -or
    $_ -match '(^|/)(node_modules|uploads|dist)(/|$)' -or $_ -match '\.tsbuildinfo$'
  }
  if ($unsafe) { throw "Refusing to package ignored secret or generated file(s): $($unsafe -join ', ')" }
}

$tempRoot = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath())
$stage = Join-Path $tempRoot ("first-job-portal-source-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $stage | Out-Null
try {
  $backendArchive = Join-Path $stage "backend.zip"
  $frontendArchive = Join-Path $stage "frontend.zip"
  & git -C $backendRoot archive --format=zip --output=$backendArchive HEAD
  if ($LASTEXITCODE -ne 0) { throw "Could not archive the backend Git tree" }
  & git -C $frontendRoot archive --format=zip --output=$frontendArchive HEAD
  if ($LASTEXITCODE -ne 0) { throw "Could not archive the frontend Git tree" }

  $backendStage = Join-Path $stage "Naukri_Backend"
  $frontendStage = Join-Path $stage "Naukri_Frontend"
  New-Item -ItemType Directory -Path $backendStage, $frontendStage | Out-Null
  Expand-Archive -LiteralPath $backendArchive -DestinationPath $backendStage
  Expand-Archive -LiteralPath $frontendArchive -DestinationPath $frontendStage
  Remove-Item -LiteralPath $backendArchive, $frontendArchive
  $resolvedOutput = [System.IO.Path]::GetFullPath($OutputPath)
  New-Item -ItemType Directory -Force -Path (Split-Path $resolvedOutput -Parent) | Out-Null
  Compress-Archive -Path (Join-Path $stage "Naukri_Backend"), (Join-Path $stage "Naukri_Frontend") -DestinationPath $resolvedOutput -Force
  Write-Output "Created source archive from tracked Git files: $resolvedOutput"
} finally {
  $resolvedStage = [System.IO.Path]::GetFullPath($stage)
  $tempPrefix = $tempRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
  if ($resolvedStage.StartsWith($tempPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    Remove-Item -LiteralPath $resolvedStage -Recurse -Force -ErrorAction SilentlyContinue
  }
}
