#include "H47Mode.h"
#include "Kismet/GameplayStatics.h"
#include "Shift.h"
#if WITH_DEV_AUTOMATION_TESTS
#include "Misc/AutomationTest.h"
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FH47Rules, "Hem47.Rules.Shift",
                                 EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FH47Rules::RunTest(const FString &Parameters)
{
    int64 Cash = 5000000;
    int Bike = 0, Paint = 0;
    TestTrue(TEXT("Wave"), H47::Purchase(Cash, Bike, Paint, 1, 1));
    TestEqual(TEXT("Debit once"), Cash, int64(0));
    TestFalse(TEXT("Reject duplicate"), H47::Purchase(Cash, Bike, Paint, 1, 1));
    TestFalse(TEXT("No NPC rider"), H47::Available(2, false, false));
    TestEqual(TEXT("Plate"), FString(UTF8_TO_TCHAR(H47::Plate)), FString(TEXT("59-G3 96669")));
    TestTrue(TEXT("Storm"), H47::Weather(905) == H47::Sky::Downpour);
    return true;
}
#endif
#if WITH_DEV_AUTOMATION_TESTS
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FH47SaveTest, "Hem47.Save.IndependentWorlds",
                                 EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FH47SaveTest::RunTest(const FString &Parameters)
{
    auto *World = NewObject<UH47Save>();
    World->Id = FGuid::NewGuid();
    World->WorldName = TEXT("Cà phê của Khải");
    World->Stage = 3;
    World->Cash += 14000;
    TArray<uint8> Serialized;
    if (!UGameplayStatics::SaveGameToMemory(World, Serialized))
        return false;
    auto *Copy = Cast<UH47Save>(UGameplayStatics::LoadGameFromMemory(Serialized));
    if (!TestNotNull(TEXT("Restore"), Copy))
        return false;
    TestTrue(TEXT("Identity"), Copy->Id == World->Id);
    TestEqual(TEXT("Vietnamese"), Copy->WorldName, World->WorldName);
    TestEqual(TEXT("Registration"), Copy->Registration, FString(TEXT("59-G3 96669")));
    TestEqual(TEXT("Completed"), Copy->Stage, 3);
    TestEqual(TEXT("Cash"), Copy->Cash, int64(164000));
    Copy->Cash = 0;
    TestEqual(TEXT("Independent"), World->Cash, int64(164000));
    return true;
}
#endif
