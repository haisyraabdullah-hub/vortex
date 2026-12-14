# Push commit lokal lalu unduh APK terbaru (setelah build hijau).
$ErrorActionPreference = 'Stop'
Set-Location 'E:\A1STUDIRILIS\studio-rilis'
git push origin main
& "$PSScriptRoot\publish-apk.ps1"
