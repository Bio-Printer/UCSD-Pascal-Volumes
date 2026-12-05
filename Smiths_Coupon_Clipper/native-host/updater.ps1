# Smith's Coupon Clipper - native messaging updater.
# Chrome/Edge start this through updater.bat. It reads one JSON message
# from stdin, downloads the new release zip, copies it over
# C:\Tmp\Smiths_Coupon_Clipper\ and answers with one JSON message.
# Nothing else may be written to stdout (it would break the protocol).

$ErrorActionPreference = 'Stop'
$ProgressPreference    = 'SilentlyContinue'

$InstallRoot = Split-Path -Parent $PSScriptRoot           # C:\Tmp\Smiths_Coupon_Clipper
$LogFile     = Join-Path $PSScriptRoot 'updater.log'
$ZipRoot     = 'Tmp/Smiths_Coupon_Clipper'                # folder inside the release zip

function Write-Log([string]$msg) {
    try { Add-Content -Path $LogFile -Value ("{0:u}  {1}" -f (Get-Date), $msg) } catch { }
}

function Read-Message {
    $stdin = [Console]::OpenStandardInput()
    $hdr = New-Object byte[] 4
    $got = 0
    while ($got -lt 4) {
        $n = $stdin.Read($hdr, $got, 4 - $got)
        if ($n -le 0) { return $null }
        $got += $n
    }
    $len = [BitConverter]::ToInt32($hdr, 0)
    $buf = New-Object byte[] $len
    $got = 0
    while ($got -lt $len) {
        $n = $stdin.Read($buf, $got, $len - $got)
        if ($n -le 0) { break }
        $got += $n
    }
    return ([Text.Encoding]::UTF8.GetString($buf, 0, $got) | ConvertFrom-Json)
}

function Send-Message($obj) {
    $json  = $obj | ConvertTo-Json -Compress -Depth 5
    $bytes = [Text.Encoding]::UTF8.GetBytes($json)
    $out   = [Console]::OpenStandardOutput()
    $out.Write([BitConverter]::GetBytes([int]$bytes.Length), 0, 4)
    $out.Write($bytes, 0, $bytes.Length)
    $out.Flush()
}

$tmp = $null
try {
    $msg = Read-Message
    if ($null -eq $msg) { exit 0 }
    Write-Log ("request: " + ($msg | ConvertTo-Json -Compress))

    if ($msg.action -eq 'ping') {
        Send-Message @{ ok = $true; root = $InstallRoot }
        exit 0
    }
    if ($msg.action -ne 'update') { throw "Unknown action '$($msg.action)'" }

    $url = [string]$msg.url
    if ($url -notmatch '^https://(raw\.githubusercontent\.com|github\.com|objects\.githubusercontent\.com)/') {
        throw "Refusing to download from '$url' (only GitHub https URLs are allowed)."
    }

    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $tmp = Join-Path ([IO.Path]::GetTempPath()) ("scc_update_" + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $zip = Join-Path $tmp 'update.zip'
    Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing | Out-Null

    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $x = Join-Path $tmp 'x'
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $x)

    $src = Join-Path $x ($ZipRoot -replace '/', '\')
    $manifest = Join-Path $src 'extension\manifest.json'
    if (-not (Test-Path $manifest)) { throw "Downloaded zip does not contain $ZipRoot/extension/manifest.json" }
    $newVersion = (Get-Content $manifest -Raw | ConvertFrom-Json).version

    Copy-Item -Path (Join-Path $src '*') -Destination $InstallRoot -Recurse -Force
    Write-Log "updated to $newVersion"
    Send-Message @{ ok = $true; version = $newVersion }
}
catch {
    Write-Log ("error: " + $_.Exception.Message)
    Send-Message @{ ok = $false; error = $_.Exception.Message }
}
finally {
    if ($tmp -and (Test-Path $tmp)) { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
