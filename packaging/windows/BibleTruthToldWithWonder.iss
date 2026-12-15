; Inno Setup script: produces BibleTruthToldWithWonder-Setup-<version>.exe (per-user install, no admin needed)
#define AppVer GetEnv("BTWW_VERSION")
#if AppVer == ""
  #define AppVer "1.0.0"
#endif

[Setup]
AppId={{7D3A9C1E-4B8F-4A2E-9F12-61B0E3D4C8A1}
AppName=Bible Truth Told With Wonder
AppVersion={#AppVer}
AppPublisher=XORAS Systems
DefaultDirName={localappdata}\Programs\Bible Truth Told With Wonder
DefaultGroupName=Bible Truth Told With Wonder
PrivilegesRequired=lowest
OutputDir=..\..\dist-desktop
OutputBaseFilename=BibleTruthToldWithWonder-Setup-{#AppVer}
SetupIconFile=icon.ico
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64compatible

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; Flags: unchecked

[Files]
Source: "..\..\dist\*"; DestDir: "{app}\app-dist"; Flags: recursesubdirs ignoreversion
Source: "..\..\functions\lib\*"; DestDir: "{app}\fellowship-server"; Flags: recursesubdirs ignoreversion
Source: "launch.cmd"; DestDir: "{app}"; Flags: ignoreversion
Source: "icon.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Bible Truth Told With Wonder"; Filename: "{app}\launch.cmd"; IconFilename: "{app}\icon.ico"
Name: "{group}\Uninstall Bible Truth Told With Wonder"; Filename: "{uninstallexe}"
Name: "{userdesktop}\Bible Truth Told With Wonder"; Filename: "{app}\launch.cmd"; IconFilename: "{app}\icon.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\launch.cmd"; Description: "Launch Bible Truth Told With Wonder"; Flags: nowait postinstall skipifsilent shellexec
