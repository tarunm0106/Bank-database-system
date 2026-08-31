# install-node-portable.ps1 - Local Portable Node.js Installer
$Url = "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip"
$ZipFile = "$PSScriptRoot\node-portable.zip"
$DestDir = "$PSScriptRoot\node-portable-temp"
$FinalDir = "$PSScriptRoot\node-portable"

if (-not (Test-Path $FinalDir)) {
    Write-Host "Downloading Node.js portable (v20.11.1)..." -ForegroundColor Cyan
    Invoke-WebRequest -Uri $Url -OutFile $ZipFile -UseBasicParsing
    
    Write-Host "Extracting zip file..." -ForegroundColor Cyan
    Expand-Archive -Path $ZipFile -DestinationPath $DestDir -Force
    
    Write-Host "Moving to final destination..." -ForegroundColor Cyan
    $ExtractedFolder = Get-ChildItem -Path $DestDir -Directory | Select-Object -First 1
    Move-Item -Path $ExtractedFolder.FullName -Destination $FinalDir
    
    Write-Host "Cleaning up temporary files..." -ForegroundColor Cyan
    Remove-Item -Path $ZipFile -Force
    Remove-Item -Path $DestDir -Recurse -Force
    
    Write-Host "Node.js successfully installed locally at $FinalDir!" -ForegroundColor Green
} else {
    Write-Host "Node.js is already installed locally." -ForegroundColor Green
}
