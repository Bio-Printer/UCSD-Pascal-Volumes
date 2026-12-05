# Registers the "Update now" helper for Chrome and Edge (current user only,
# no admin rights needed). Run once after extracting to C:\Tmp\Smiths_Coupon_Clipper.
$ErrorActionPreference = 'Stop'
$root     = $PSScriptRoot
$hostName = 'com.smiths_coupon_clipper.updater'
$extId    = 'bnjpdnpiaiiihajkfjdiobomhiciagcb'
$manifest = Join-Path $root "native-host\$hostName.json"

if ($root -ne 'C:\Tmp\Smiths_Coupon_Clipper') {
    Write-Warning "Expected to be in C:\Tmp\Smiths_Coupon_Clipper but running from $root. Using $root."
}

# (Re)write the host manifest with this folder's absolute path.
$hostDef = [ordered]@{
    name            = $hostName
    description     = "Smith's Coupon Clipper self-updater"
    path            = (Join-Path $root 'native-host\updater.bat')
    type            = 'stdio'
    allowed_origins = @("chrome-extension://$extId/")
}
$hostDef | ConvertTo-Json | Set-Content -Path $manifest -Encoding ASCII

foreach ($browser in 'Google\Chrome', 'Microsoft\Edge', 'Chromium', 'BraveSoftware\Brave-Browser') {
    $key = "HKCU:\Software\$browser\NativeMessagingHosts\$hostName"
    New-Item -Path $key -Force | Out-Null
    Set-ItemProperty -Path $key -Name '(default)' -Value $manifest
    Write-Host "Registered updater for $browser"
}

Write-Host ""
Write-Host "Done. Now load the extension:"
Write-Host "  1. Open chrome://extensions (or edge://extensions)"
Write-Host "  2. Turn on Developer mode"
Write-Host "  3. Click 'Load unpacked' and choose $(Join-Path $root 'extension')"
Write-Host "Extension ID should be $extId"
