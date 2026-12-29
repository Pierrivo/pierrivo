Unicode true
!include "MUI2.nsh"
Name "Pierrivo"
BrandingText "Pierrivo"
OutFile "Pierrivo-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Pierrivo"
InstallDirRegKey HKCU "Software\Pierrivo" ""
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icone.ico"
!define MUI_UNICON "icone.ico"
!define MUI_WELCOMEPAGE_TITLE "Installation de Pierrivo 0.10.1"
!define MUI_WELCOMEPAGE_TEXT "Pierrivo gère vos biens locatifs : loyers, quittances, documents, SCI et fiscalité.$\r$\n$\r$\nVos données restent dans Documents\Pierrivo : une mise à jour ne les touche pas."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Pierrivo.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Lancer Pierrivo"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"
!define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pierrivo"
Section
 nsExec::Exec 'taskkill /IM Pierrivo.exe /F'
 Sleep 800
 SetOutPath "$INSTDIR"
 File /r "win/*"
 WriteUninstaller "$INSTDIR\Desinstaller Pierrivo.exe"
 CreateDirectory "$SMPROGRAMS\Pierrivo"
 CreateShortcut "$SMPROGRAMS\Pierrivo\Pierrivo.lnk" "$INSTDIR\Pierrivo.exe" "" "$INSTDIR\pierrivo.ico"
 CreateShortcut "$SMPROGRAMS\Pierrivo\Désinstaller Pierrivo.lnk" "$INSTDIR\Desinstaller Pierrivo.exe"
 CreateShortcut "$DESKTOP\Pierrivo.lnk" "$INSTDIR\Pierrivo.exe" "" "$INSTDIR\pierrivo.ico"
 WriteRegStr HKCU "Software\Pierrivo" "" "$INSTDIR"
 WriteRegStr HKCU "${U}" "DisplayName" "Pierrivo"
 WriteRegStr HKCU "${U}" "DisplayVersion" "0.10.1"
 WriteRegStr HKCU "${U}" "Publisher" "Pierrivo"
 WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\pierrivo.ico"
 WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Desinstaller Pierrivo.exe"'
SectionEnd
Section "Uninstall"
 nsExec::Exec 'taskkill /IM Pierrivo.exe /F'
 Sleep 800
 Delete "$DESKTOP\Pierrivo.lnk"
 RMDir /r "$SMPROGRAMS\Pierrivo"
 RMDir /r "$INSTDIR"
 DeleteRegKey HKCU "${U}"
 DeleteRegKey HKCU "Software\Pierrivo"
SectionEnd
