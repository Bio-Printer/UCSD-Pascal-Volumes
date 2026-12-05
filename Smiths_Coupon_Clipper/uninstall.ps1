# Removes the updater registration. Remove the extension itself from chrome://extensions.
$hostName = 'com.smiths_coupon_clipper.updater'
foreach ($browser in 'Google\Chrome', 'Microsoft\Edge', 'Chromium', 'BraveSoftware\Brave-Browser') {
    Remove-Item -Path "HKCU:\Software\$browser\NativeMessagingHosts\$hostName" -Force -ErrorAction SilentlyContinue
}
Write-Host "Updater registration removed."
