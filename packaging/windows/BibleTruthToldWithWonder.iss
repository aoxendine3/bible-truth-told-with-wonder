; Inno Setup script: produces self-contained BibleTruthToldWithWonder-Setup-<version>.exe
; Per-user install (no admin needed), bundles portable node.exe + app-dist + fellowship-server.
#define AppVer GetEnv("BTWW_VERSION")
#if AppVer == ""
  #define AppVer "1.0.0"
#endif

[Setup]
AppId={{7D3A9C1E-4B8F-4A2E-9F12-61B0E3D4C8A1}
AppName=Bible Truth Told With Wonder
AppVersion={#AppVer}
AppPublisher=XORAS Systems
AppPublisherURL=https://aoxendine3.github.io/bible-truth-told-with-wonder/
DefaultDirName={localappdata}\Programs\Bible Truth Told With Wonder
DefaultGroupName=Bible Truth Told With Wonder
PrivilegesRequired=lowest
OutputDir=..\..\dist-desktop
OutputBaseFilename=BibleTruthToldWithWonder-Setup-{#AppVer}
SetupIconFile=icon.ico
UninstallDisplayIcon={app}\icon.ico
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64compatible

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; Flags: unchecked

[Files]
Source: "..\..\dist\*"; DestDir: "{app}\app-dist"; Flags: recursesubdirs ignoreversion
Source: "..\..\functions\lib\*"; DestDir: "{app}\fellowship-server"; Flags: recursesubdirs ignoreversion
Source: "..\..\dist-win-bin\node.exe"; DestDir: "{app}\bin"; Flags: ignoreversion
Source: "launch.cmd"; DestDir: "{app}"; Flags: ignoreversion
Source: "icon.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Bible Truth Told With Wonder"; Filename: "{app}\launch.cmd"; IconFilename: "{app}\icon.ico"
Name: "{group}\Uninstall Bible Truth Told With Wonder"; Filename: "{uninstallexe}"
Name: "{userdesktop}\Bible Truth Told With Wonder"; Filename: "{app}\launch.cmd"; IconFilename: "{app}\icon.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\launch.cmd"; Description: "Launch Bible Truth Told With Wonder"; Flags: nowait postinstall skipifsilent shellexec
