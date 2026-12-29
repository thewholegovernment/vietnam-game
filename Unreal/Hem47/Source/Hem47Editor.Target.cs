using UnrealBuildTool;
public class Hem47EditorTarget : TargetRules
{
    public Hem47EditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("Hem47");
    }
}
