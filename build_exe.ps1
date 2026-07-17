# Build OpS DNA.exe
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "==> OpS DNA build" -ForegroundColor Cyan
python -m pip install -r requirements.txt --quiet

$icon = Join-Path $PSScriptRoot "app\assets\icon.ico"
if (-not (Test-Path $icon)) {
  python -c "from PIL import Image; Image.open(r'app\assets\icon.png').save(r'app\assets\icon.ico', format='ICO', sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])"
}

python -m PyInstaller `
  --noconfirm `
  --clean `
  --windowed `
  --onefile `
  --name "OpS DNA" `
  --icon "app\assets\icon.ico" `
  --add-data "app;app" `
  --add-data "docs;docs" `
  --add-data "website;website" `
  main.py

if (Test-Path "dist\OpS DNA.exe") {
  Copy-Item "dist\OpS DNA.exe" "$env:USERPROFILE\Desktop\OpS DNA.exe" -Force
  Write-Host "OK: dist\OpS DNA.exe e Desktop\OpS DNA.exe" -ForegroundColor Green
} else {
  Write-Host "Falha no build" -ForegroundColor Red
  exit 1
}
