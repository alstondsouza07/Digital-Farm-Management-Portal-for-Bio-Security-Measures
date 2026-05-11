$project = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = "C:\Program Files\nodejs\node.exe"
$logDir = Join-Path $project "logs"
$logFile = Join-Path $logDir "farmsecure-server.log"

New-Item -ItemType Directory -Force -Path $logDir | Out-Null

Write-Host "FarmSecure keep-alive runner"
Write-Host "Open http://localhost:3000"
Write-Host "Logs: $logFile"
Write-Host "Press Ctrl+C to stop."

while ($true) {
  Add-Content $logFile "`n[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Starting FarmSecure"
  Push-Location $project
  & $node "server/server.js" *>> $logFile
  $code = $LASTEXITCODE
  Pop-Location
  Add-Content $logFile "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] FarmSecure stopped with code $code. Restarting in 3 seconds."
  Start-Sleep -Seconds 3
}
