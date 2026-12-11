Option Explicit
' Startet den Sensfinder als eigenes App-Fenster (ohne Browserleiste, ohne Konsolenfenster).

Dim fso, sh, base, htmlFile, profile, browser, cmd, url

Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")

base = fso.GetParentFolderName(WScript.ScriptFullName)
htmlFile = base & "\desktop\Sensfinder.html"

If Not fso.FileExists(htmlFile) Then
  MsgBox "Die App-Datei fehlt:" & vbCrLf & htmlFile & vbCrLf & vbCrLf & _
         "Bitte die Desktop-Version einmal neu erstellen lassen.", 48, "Sensfinder"
  WScript.Quit 1
End If

browser = ""
If fso.FileExists(Env("ProgramFiles(x86)") & "\Microsoft\Edge\Application\msedge.exe") Then
  browser = Env("ProgramFiles(x86)") & "\Microsoft\Edge\Application\msedge.exe"
ElseIf fso.FileExists(Env("ProgramFiles") & "\Microsoft\Edge\Application\msedge.exe") Then
  browser = Env("ProgramFiles") & "\Microsoft\Edge\Application\msedge.exe"
ElseIf fso.FileExists(Env("ProgramFiles") & "\Google\Chrome\Application\chrome.exe") Then
  browser = Env("ProgramFiles") & "\Google\Chrome\Application\chrome.exe"
ElseIf fso.FileExists(Env("ProgramFiles(x86)") & "\Google\Chrome\Application\chrome.exe") Then
  browser = Env("ProgramFiles(x86)") & "\Google\Chrome\Application\chrome.exe"
End If

If browser = "" Then
  MsgBox "Microsoft Edge oder Google Chrome wurde nicht gefunden." & vbCrLf & _
         "Ohne einen dieser Browser kann die App nicht als Fenster starten.", 48, "Sensfinder"
  WScript.Quit 1
End If

url = Replace(htmlFile, "\", "/")
url = Replace(url, "%", "%25")
url = Replace(url, " ", "%20")
url = Replace(url, "#", "%23")
url = Replace(url, "?", "%3F")

profile = Env("LOCALAPPDATA") & "\SensfinderApp"
cmd = """" & browser & """ --app=""file:///" & url & """ --user-data-dir=""" & profile & """ --no-first-run --disable-features=Translate"
sh.Run cmd, 1, False

Function Env(name)
  Env = sh.ExpandEnvironmentStrings("%" & name & "%")
End Function
