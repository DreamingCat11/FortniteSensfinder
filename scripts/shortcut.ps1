# Legt eine Verknuepfung auf dem Desktop an, die die App im eigenen Fenster startet.
$ErrorActionPreference = "Stop"
$project = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
$lnkPath = Join-Path $desktop "Sensfinder.lnk"

$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($lnkPath)
$lnk.TargetPath = Join-Path $env:WINDIR "System32\wscript.exe"
$lnk.Arguments = '"' + (Join-Path $project "Sensfinder.vbs") + '"'
$lnk.WorkingDirectory = $project
$lnk.IconLocation = (Join-Path $project "desktop\Sensfinder.ico") + ",0"
$lnk.Description = "Fortnite Sensfinder"
$lnk.WindowStyle = 1
$lnk.Save()

Write-Output "Verknuepfung erstellt: $lnkPath"
