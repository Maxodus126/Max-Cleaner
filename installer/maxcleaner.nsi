; ============================================================
; Max Clean — Installer NSIS (profesional)
; Output: maxcleaner setup.exe
; ============================================================

!include "MUI2.nsh"

!include "nsDialogs.nsh"

; ---------- Metadata ----------
!define NAME "Max Clean"
!define APP_NAME "Max Clean"
!define COMPANY "Max Clean"
!define VERSION "1.1.0"
!define SETUP_NAME "maxcleaner setup.exe"

!define INSTALLER_ICON "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\src-tauri\icons\icon.ico"
!define UNINSTALLER_ICON "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\src-tauri\icons\icon.ico"

!define LOGO_IMAGE "C:\Users\aflin\Music\1_PROJECT_\max_clean\logo_max cleaner.jpg"

; ---------- Admin rights ----------
RequestExecutionLevel admin

; ---------- Variables ---------

; ---------- Program Files ----------
!ifndef PROGRAMFILES
  !define PROGRAMFILES "C:\Program Files"
!endif

; ============================================================
; License file
; ============================================================

LicenseData "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\LICENSE.md"

!define MUI_LICENSEPAGE_TEXT_TOP "Silakan baca dan setujui lisensi sebelum melanjutkan."
!define MUI_LICENSEPAGE_TEXT_BOTTOM ""
!define MUI_LICENSEPAGE_CHECKBOX "Saya setuju dengan lisensi di atas"
!define MUI_LICENSEPAGE_CHECKBOX_LEFT

; ============================================================
; Sections
; ============================================================

Section -MainSection
  SetShellVarContext all
  SetOutPath "$INSTDIR"

  File "/oname=Max Clean.exe" "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\src-tauri\target\release\max-clean.exe"
  File "/oname=WebView2Loader.dll" "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\src-tauri\target\release\WebView2Loader.dll"
  File "/oname=LICENSE.txt" "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\LICENSE.md"

  CreateShortCut "$SMPROGRAMS\Max Clean.lnk" "$INSTDIR\Max Clean.exe"
  CreateShortCut "$DESKTOP\Max Clean.lnk" "$INSTDIR\Max Clean.exe"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean" "DisplayName" "Max Clean"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean" "DisplayVersion" "1.1.0"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean" "Publisher" "Max Clean"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean" "InstallLocation" "$INSTDIR"
SectionEnd

Section Uninstall
  SetShellVarContext all

  Delete "$SMPROGRAMS\Max Clean.lnk"
  Delete "$DESKTOP\Max Clean.lnk"
  Delete "$INSTDIR\Max Clean.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\Uninstall.exe"

  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Max Clean"
  RMDir "$INSTDIR"
SectionEnd

; ============================================================
; Functions
; ============================================================

Function .onInit
  StrCpy $INSTDIR "$PROGRAMFILES\Max Clean"
FunctionEnd

Function un.onInit
FunctionEnd

; ============================================================
; Installer Pages
; ============================================================

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "C:\Users\aflin\Music\1_PROJECT_\max_clean\djie-clean-win\LICENSE.md"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "English"
