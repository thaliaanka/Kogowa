@echo off
cd /d "%~dp0"
start "" /b node server.cjs
powershell -NoProfile -Command "$url='http://127.0.0.1:4714/'; $ready=$false; for ($i=0; $i -lt 60 -and -not $ready; $i++) { try { $ready=(Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 1).StatusCode -eq 200 } catch { Start-Sleep -Milliseconds 500 } }; if ($ready) { Start-Process $url } else { exit 1 }"
if errorlevel 1 echo Kogowa did not start. Check Node.js and the server output.
pause

