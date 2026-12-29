using UnrealBuildTool;
public class Hem47Target : TargetRules
{
    public Hem47Target(TargetInfo target) : base(target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("Hem47");
    }
}
