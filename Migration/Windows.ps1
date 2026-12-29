param(
    [ValidateSet("Build","Setup","Test","Play","Package")] [string]$Step="Build",
    [string]$UE="C:\Program Files\Epic Games\UE_5.5",
    [ValidateSet("Development","Shipping")] [string]$Config="Development"
)
$ErrorActionPreference="Stop"
$Game=(Resolve-Path "$PSScriptRoot\..\Unreal\Hem47").Path
$Project="$Game\Hem47.uproject"
$Editor="$UE\Engine\Binaries\Win64"
$Batch="$UE\Engine\Build\BatchFiles"
$Out="$Game\Saved\Archive\$Config"
$Report="$Game\Saved\Automation\$([guid]::NewGuid())"
function Invoke-Checked([string]$Tool,[string[]]$Arguments) {
    if (!(Test-Path -LiteralPath $Tool)) { throw "Missing $Tool" }
    & $Tool @Arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "$Tool returned $LASTEXITCODE" }
}
switch ($Step) {
    "Build" {
        Invoke-Checked "$Batch\Build.bat" @("Hem47Editor","Win64","Development","-Project=$Project","-WaitMutex")
    }
    "Setup" {
        Invoke-Checked "$Editor\UnrealEditor-Cmd.exe" @($Project,"-ExecutePythonScript=$PSScriptRoot\editor.py","-Unattended","-NoSplash","-stdout")
        if (!(Select-String -Path "$Game\Saved\Logs\Hem47.log" -SimpleMatch "HEM47_SETUP_OK")) { throw "Review editor log" }
    }
    "Test" {
        Invoke-Checked "$Editor\UnrealEditor-Cmd.exe" @($Project,"-ExecCmds=Automation RunTests Hem47","-TestExit=Automation Test Queue Empty","-ReportExportPath=$Report","-NullRHI","-Unattended","-stdout")
        $Result=Get-Content -Raw "$Report\index.json" | ConvertFrom-Json
        if (!$Result.succeeded -or $Result.failed -or $Result.notRun) { throw "Review $Report" }
    }
    "Play" {
        Invoke-Checked "$Editor\UnrealEditor.exe" @($Project,"/Game/Maps/Hem47Slice","-game","-log")
    }
    "Package" {
        foreach ($Asset in "Art\M_Street.uasset","Art\M_Asphalt.uasset","Maps\Hem47Slice.umap") {
            if (!(Test-Path "$Game\Content\$Asset")) { throw "Run Setup before Package" }
        }
        Invoke-Checked "$Batch\RunUAT.bat" @("BuildCookRun","-project=$Project","-platform=Win64","-clientconfig=$Config","-build","-cook","-stage","-pak","-prereqs","-archive","-archivedirectory=$Out","-unattended")
        if (!(Get-ChildItem $Out -Recurse -Filter 'Hem47.exe')) { throw "Missing Hem47.exe" }
    }
}
