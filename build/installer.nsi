; Aetheris VX 2.0.0 — Commercial Windows 11 Pro x64 NSIS Setup Installer
!include "MUI2.nsh"
!include "FileFunc.nsh"

!define APP_NAME "Aetheris VX"
!ifndef APP_VERSION
  !define APP_VERSION "2.5.0"
!endif
!define APP_PUBLISHER "Aetheris Labs"
!define APP_EXE "Aetheris VX.exe"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AetherisVX"

Name "${APP_NAME} ${APP_VERSION}"
OutFile "${OUT_FILE}"
Unicode True
RequestExecutionLevel user
SetCompressor lzma
InstallDir "$LOCALAPPDATA\Programs\Aetheris VX"
InstallDirRegKey HKCU "${UNINST_KEY}" "InstallLocation"

; Branding Icons
!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"
!define MUI_ABORTWARNING

; Modern Setup Wizard Pages
!define MUI_WELCOMEPAGE_TITLE "Welcome to ${APP_NAME} ${APP_VERSION} Setup"
!define MUI_WELCOMEPAGE_TEXT "This wizard will install ${APP_NAME} — Next-Gen 3D Media Engine for Windows 11 x64 — on your computer.$\r$\n$\r$\nFeatures included:$\r$\n• Desktop & Start Menu Shortcuts$\r$\n• Native Media File Associations (MP4, MKV, AVI, WebM, MOV, MP3, FLAC)$\r$\n• Incremental Delta Auto-Update Support$\r$\n$\r$\nClick Next to continue."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch ${APP_NAME} now"
!insertmacro MUI_PAGE_FINISH

; Uninstaller Pages
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "Install ${APP_NAME}" SecMain
  SetShellVarContext current
  SetOutPath "$INSTDIR"

  ; Close any running instance & Electron child processes cleanly and wait for Windows to release file locks
  nsExec::ExecToStack 'taskkill /F /T /IM "${APP_EXE}"'
  Pop $0
  Pop $1
  Sleep 1500

  ; Copy packaged x64 application payload & icon
  File /r "${UNPACKED_DIR}\*.*"
  File "/oname=$INSTDIR\app.ico" "${ICON_FILE}"

  ; Write Uninstaller
  WriteUninstaller "$INSTDIR\Uninstall ${APP_NAME}.exe"

  ; Create Desktop Shortcut (with custom 3D icon)
  CreateShortcut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\app.ico" 0

  ; Create Start Menu Shortcuts
  CreateDirectory "$SMPROGRAMS\${APP_NAME}"
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\app.ico" 0
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk" "$INSTDIR\Uninstall ${APP_NAME}.exe" "" "$INSTDIR\app.ico" 0

  ; Register in Windows Apps & Features (Add/Remove Programs)
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\app.ico"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall ${APP_NAME}.exe"'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" "$0"

  ; Register Open-With & Media File Associations (Per-User HKCU, zero admin friction)
  WriteRegStr HKCU "Software\Classes\AetherisVX.Media" "" "Aetheris VX Media File"
  WriteRegStr HKCU "Software\Classes\AetherisVX.Media\DefaultIcon" "" "$INSTDIR\app.ico,0"
  WriteRegStr HKCU "Software\Classes\AetherisVX.Media\shell\open\command" "" '"$INSTDIR\${APP_EXE}" "%1"'

  WriteRegStr HKCU "Software\Classes\.mp4\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.mkv\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.webm\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.avi\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.mov\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.m4v\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.wmv\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.flv\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.ts\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.3gp\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.mp3\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.flac\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.wav\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.aac\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.m4a\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.ogg\OpenWithProgids" "AetherisVX.Media" ""
  WriteRegStr HKCU "Software\Classes\.opus\OpenWithProgids" "AetherisVX.Media" ""

  ; Exclusive Aetheris VX Encrypted Vault Extension (.avxv)
  WriteRegStr HKCU "Software\Classes\.avxv" "" "AetherisVX.Vault"
  WriteRegStr HKCU "Software\Classes\AetherisVX.Vault" "" "Aetheris VX Protected Vault File"
  WriteRegStr HKCU "Software\Classes\AetherisVX.Vault\DefaultIcon" "" "$INSTDIR\app.ico,0"
  WriteRegStr HKCU "Software\Classes\AetherisVX.Vault\shell\open\command" "" '"$INSTDIR\${APP_EXE}" "%1"'
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  nsExec::ExecToStack 'taskkill /F /IM "${APP_EXE}"'
  Pop $0
  Pop $1

  Delete "$DESKTOP\${APP_NAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APP_NAME}"
  RMDir /r "$INSTDIR"

  DeleteRegKey HKCU "${UNINST_KEY}"
  DeleteRegKey HKCU "Software\Classes\AetherisVX.Media"
SectionEnd
