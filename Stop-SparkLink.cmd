@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$file = (Resolve-Path -LiteralPath '.\server.mjs').Path; $list = Get-CimInstance Win32_Process -Filter \"Name='node.exe'\"; foreach ($proc in $list) { if ($proc.CommandLine -and ($proc.CommandLine.EndsWith(([char]34 + $file + [char]34)) -or $proc.CommandLine.EndsWith((' ' + $file)))) { Stop-Process -Id $proc.ProcessId } }"
