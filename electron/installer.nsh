; Extra steps for the installer. Uninstalling also removes "open when Windows
; starts", but an update (which uninstalls the old version first) keeps it.
; "Life XP" is the loginItem name in main.js.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Life XP"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "Life XP"
  ${endIf}
!macroend
