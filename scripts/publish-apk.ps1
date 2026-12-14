$ErrorActionPreference = 'Stop'
Set-Location 'E:\A1STUDIRILIS\studio-rilis'
if (Test-Path .git\index.lock) { Remove-Item .git\index.lock -Force }

function Get-ApkFromGhRelease {
  param(
    [Parameter(Mandatory)][string]$Tag,
    [Parameter(Mandatory)][string]$Repo,
    [Parameter(Mandatory)][string]$DestDir
  )
  New-Item -ItemType Directory -Force -Path $DestDir | Out-Null
  $releaseJson = gh api "repos/$Repo/releases/tags/$Tag" 2>$null
  if (-not $releaseJson) { throw "Release tag tidak ditemukan: $Tag" }
  $release = $releaseJson | ConvertFrom-Json
  $asset = $release.assets | Where-Object { $_.name -like '*.apk' } | Select-Object -First 1
  if (-not $asset) { throw "Tidak ada file .apk pada release $Tag" }
  $out = Join-Path $DestDir $asset.name
  if (Test-Path $out) { Remove-Item $out -Force }
  $token = (gh auth token).Trim()
  $uri = "https://api.github.com/repos/$Repo/releases/assets/$($asset.id)"
  $headers = @{
    Authorization = "Bearer $token"
    Accept        = "application/octet-stream"
    "X-GitHub-Api-Version" = "2022-11-28"
  }
  Invoke-WebRequest -Uri $uri -Headers $headers -OutFile $out -UseBasicParsing
  return (Get-Item $out)
}

$ahead = (git rev-list --count origin/main..HEAD 2>$null)
if ($ahead -and [int]$ahead -gt 0) {
  Write-Host "Push $ahead commit ke origin/main..."
  git push origin main
}

$headSha = (git rev-parse HEAD).Trim().ToLower()
Write-Host "Commit target: $headSha"

function Get-ApkWorkflowRunForCommit {
  param([string]$Commit)
  $runs = gh run list --workflow apk.yml --commit $Commit -L 5 --json databaseId,status,conclusion,number,headSha,createdAt 2>$null | ConvertFrom-Json
  if (-not $runs) { return $null }
  if ($runs -isnot [System.Array]) { $runs = @($runs) }
  return ($runs | Select-Object -First 1)
}

$runMeta = $null
for ($w = 1; $w -le 40; $w++) {
  $runMeta = Get-ApkWorkflowRunForCommit -Commit $headSha
  if (-not $runMeta) {
    $all = gh run list --workflow apk.yml -L 12 --json databaseId,status,conclusion,number,headSha,createdAt | ConvertFrom-Json
    if ($all -isnot [System.Array]) { $all = @($all) }
    $runMeta = $all | Where-Object { $_.headSha -and ($_.headSha.ToLower() -eq $headSha) } | Select-Object -First 1
  }
  if ($runMeta) { break }
  if ($w -eq 1) { Write-Host "Menunggu workflow apk.yml untuk commit ini..." }
  Start-Sleep -Seconds 3
}
if (-not $runMeta) {
  throw "Workflow APK tidak ditemukan untuk commit $headSha. Cek tab Actions (build apk.yml)."
}

$runId = [string]$runMeta.databaseId
$runNum = [string]$runMeta.number
Write-Host "Run ID: $runId (run_number $runNum, $($runMeta.status)/$($runMeta.conclusion))"

if ($runMeta.status -ne 'completed') {
  gh run watch $runId --exit-status
  Start-Sleep -Seconds 2
}
for ($r = 1; $r -le 5; $r++) {
  $runMeta = gh run view $runId --json status,conclusion,number,headSha | ConvertFrom-Json
  if ($runMeta.status -eq 'completed' -and $runMeta.conclusion) { break }
  Start-Sleep -Seconds 2
}

$ver = (node -p "require('./apk/package.json').version").Trim()
$number = $runMeta.number
$tag = "apk-v$ver.$number"
Write-Host "Tag release: $tag"

$repo = 'raufashari/studio-rilis'

function Test-GhReleaseApkAsset {
  param([Parameter(Mandatory)][string]$Tag, [Parameter(Mandatory)][string]$Repo)
  try {
    $release = gh api "repos/$Repo/releases/tags/$Tag" 2>$null | ConvertFrom-Json
    if (-not $release) { return $null }
    return ($release.assets | Where-Object { $_.name -like '*.apk' } | Select-Object -First 1)
  } catch { return $null }
}

if ($runMeta.conclusion -ne 'success') {
  $releaseApk = Test-GhReleaseApkAsset -Tag $tag -Repo $repo
  if ($releaseApk) {
    Write-Warning "Run $runNum berstatus $($runMeta.conclusion), tetapi GitHub Release $tag sudah berisi $($releaseApk.name). Lanjut unduh APK (sering karena unggah FTP gagal)."
  } else {
    throw "Build APK gagal (run $runNum, status=$($runMeta.status), conclusion=$($runMeta.conclusion)). Buka Actions untuk log."
  }
}
$dest = 'E:\A1STUDIRILIS\APK'

$maxTry = 12
$apk = $null
for ($i = 1; $i -le $maxTry; $i++) {
  try {
    gh release download $tag -R $repo -D $dest --pattern '*.apk' --clobber 2>$null | Out-Null
    $apk = Get-ChildItem -Path $dest -Filter "Vortex-v$ver.$number.apk" | Select-Object -First 1
    if (-not $apk) { $apk = Get-ChildItem -Path $dest -Filter '*.apk' | Sort-Object LastWriteTime -Descending | Select-Object -First 1 }
    if ($apk) { break }
    $apk = Get-ApkFromGhRelease -Tag $tag -Repo $repo -DestDir $dest
    break
  } catch {
    if ($i -eq $maxTry) { throw $_ }
    Write-Host "Release/APK belum siap, tunggu 10 detik ($i/$maxTry)..."
    Start-Sleep -Seconds 10
  }
}

Write-Host "APK: $($apk.FullName)"
Write-Host "UKURAN_BYTES: $($apk.Length)"
