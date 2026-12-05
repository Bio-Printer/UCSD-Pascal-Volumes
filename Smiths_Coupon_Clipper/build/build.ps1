# Windows build (PowerShell 5.1+ or 7). Same output as build.mjs and the
# Visual Studio project:
#   powershell -ExecutionPolicy Bypass -File build\build.ps1
# Creates dist\Smiths_Coupon_Clipper.zip (entries under Tmp/Smiths_Coupon_Clipper/,
# so extracting to C:\ gives C:\Tmp\Smiths_Coupon_Clipper\) and dist\version.json.
$ErrorActionPreference = 'Stop'
$root    = Split-Path -Parent $PSScriptRoot
$dist    = Join-Path $root 'dist'
$zipRoot = 'Tmp/Smiths_Coupon_Clipper/'
$zipName = 'Smiths_Coupon_Clipper.zip'
$skipDirs = @('dist', '.vs', 'bin', 'obj', 'node_modules', '.git')

$version = (Get-Content (Join-Path $root 'extension\manifest.json') -Raw | ConvertFrom-Json).version

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
New-Item -ItemType Directory -Path $dist -Force | Out-Null
$zipPath = Join-Path $dist $zipName
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

$files = Get-ChildItem -Path $root -Recurse -File | Where-Object {
    $rel = $_.FullName.Substring($root.Length + 1)
    $top = $rel.Split('\')[0]
    -not ($skipDirs -contains $top) -and
    -not ($rel.Split('\') | Where-Object { $skipDirs -contains $_ }) -and
    $_.Name -notmatch '(\.user|\.log|\.pem|~)$'
}

$zip = [IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
    foreach ($f in $files) {
        $rel = $f.FullName.Substring($root.Length + 1) -replace '\\', '/'
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $zipRoot + $rel, 'Optimal') | Out-Null
    }
} finally { $zip.Dispose() }

[ordered]@{
    version = $version
    zip     = $zipName
    built   = (Get-Date).ToUniversalTime().ToString('o')
    notes   = "Smith's Coupon Clipper $version"
} | ConvertTo-Json | Set-Content -Path (Join-Path $dist 'version.json') -Encoding ASCII

Write-Host "Built dist\$zipName (v$version, $($files.Count) files)"
