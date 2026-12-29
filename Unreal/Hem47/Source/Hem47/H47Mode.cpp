#include "H47Mode.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/LightComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/Engine.h"
#include "Engine/Light.h"
#include "Engine/LocalPlayer.h"
#include "Engine/SkyLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "InputAction.h"
#include "InputMappingContext.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Modules/ModuleManager.h"
#include "ProceduralMeshComponent.h"
#include "Shift.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Hem47, "Hem47");

namespace
{
FString SlotName(int32 N)
{
    return FString::Printf(TEXT("Hem47_%02d"), N);
}
void Say(const FString &Msg)
{
    if (GEngine)
        GEngine->AddOnScreenDebugMessage(47, 5, FColor::Yellow, Msg);
}
template <class T> T *Attach(AActor *Owner, USceneComponent *Parent = nullptr)
{
    T *C = NewObject<T>(Owner);
    if (Parent)
        C->SetupAttachment(Parent);
    else
        Owner->SetRootComponent(C);
    Owner->AddInstanceComponent(C);
    C->RegisterComponent();
    return C;
}
AActor *Anchor(UWorld *W)
{
    AActor *A = W->SpawnActor<AActor>();
    Attach<USceneComponent>(A);
    return A;
}
void BuildSection(UProceduralMeshComponent *MeshComp, const FString &File, bool Solid,
                  FVector Origin = FVector::ZeroVector, FLinearColor Paint = FLinearColor::White)
{
    TArray<uint8> Bytes;
    const FString Path = FPaths::ProjectContentDir() / TEXT("Migration") / (File + TEXT(".h47"));
    if (!FFileHelper::LoadFileToArray(Bytes, *Path) || Bytes.IsEmpty() || Bytes.Num() % 108)
    {
        UE_LOG(LogTemp, Error, TEXT("Missing or invalid geometry %s"), *Path);
        return;
    }
    TArray<FVector> V, N;
    TArray<int32> I;
    TArray<FLinearColor> Colors;
    for (int32 Offset = 0; Offset < Bytes.Num(); Offset += 36)
    {
        float P[9];
        FMemory::Memcpy(P, Bytes.GetData() + Offset, sizeof(P));
        I.Add(V.Add(FVector(P[0], P[1], P[2]) - Origin));
        N.Add(FVector(P[3], P[4], P[5]));
        Colors.Add(P[6] < 0 ? Paint : FLinearColor(P[6], P[7], P[8], 1.f));
    }
    MeshComp->SetCollisionProfileName(Solid ? TEXT("BlockAll") : TEXT("NoCollision"));
    MeshComp->CreateMeshSection_LinearColor(0, V, I, N, TArray<FVector2D>(), Colors, TArray<FProcMeshTangent>(), Solid,
                                            false);
    if (auto *Mat = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Art/M_Street.M_Street")))
        MeshComp->SetMaterial(0, Mat);
}
void Label(AActor *A, FVector P, const TCHAR *Text, float Size, float Yaw)
{
    auto *T = Attach<UTextRenderComponent>(A, A->GetRootComponent());
    T->SetRelativeLocation(P);
    T->SetRelativeRotation(FRotator(0, Yaw, 0));
    T->SetHorizontalAlignment(EHTA_Center);
    T->SetWorldSize(Size);
    T->SetText(FText::FromString(Text));
}
} // namespace
AH47Mode::AH47Mode()
{
    DefaultPawnClass = AH47Character::StaticClass();
}
void AH47Mode::RestartPlayer(AController *Player)
{
    RestartPlayerAtTransform(Player, FTransform(FRotator(0, -90, 0), FVector(-737, 1093, 412)));
}
AH47Character::AH47Character()
{
    PrimaryActorTick.bCanEverTick = true;
    GetCapsuleComponent()->InitCapsuleSize(20.5f, 85);
    GetCharacterMovement()->GetNavAgentPropertiesRef().bCanCrouch = true;
    GetCharacterMovement()->MaxStepHeight = 19;
    GetCharacterMovement()->SetCrouchedHalfHeight(55);
    GetCharacterMovement()->MaxWalkSpeed = 188;
    GetCharacterMovement()->MaxWalkSpeedCrouched = 100;
    Eyes = CreateDefaultSubobject<UCameraComponent>(TEXT("Khai"));
    Eyes->SetupAttachment(GetCapsuleComponent());
    Eyes->bUsePawnControlRotation = true;
    Eyes->SetRelativeLocation(FVector(0, 0, 65));
    Eyes->FieldOfView = 85;
    bUseControllerRotationYaw = true;
}
void AH47Character::BeginPlay()
{
    Super::BeginPlay();
    UWorld *W = GetWorld();
    AActor *Block = Anchor(W);
    BuildSection(Attach<UProceduralMeshComponent>(Block, Block->GetRootComponent()), TEXT("Room"), true);
    BuildSection(Attach<UProceduralMeshComponent>(Block, Block->GetRootComponent()), TEXT("Street"), true);
    BuildSection(Attach<UProceduralMeshComponent>(Block, Block->GetRootComponent()), TEXT("Cafe"), false);
    BuildSection(Attach<UProceduralMeshComponent>(Block, Block->GetRootComponent()), TEXT("Thao"), false);
    auto *Customer = Attach<UCapsuleComponent>(Block, Block->GetRootComponent());
    Customer->SetCapsuleSize(20, 82);
    Customer->SetWorldLocation(FVector(400, 109, 82));
    Customer->SetCollisionProfileName(TEXT("BlockAllDynamic"));
    Door = Attach<UProceduralMeshComponent>(Block, Block->GetRootComponent());
    BuildSection(Door, TEXT("Door"), true);
    auto *Floor = Attach<UStaticMeshComponent>(Block, Block->GetRootComponent());
    Floor->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube")));
    Floor->SetWorldScale3D(FVector(28, 4.7, .1));
    Floor->SetWorldLocation(FVector(-800, 30, -5));
    Floor->SetCollisionProfileName(TEXT("BlockAll"));
    if (auto *Material = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Art/M_Asphalt.M_Asphalt")))
    {
        Road = UMaterialInstanceDynamic::Create(Material, this);
        Floor->SetMaterial(0, Road);
    }
    Label(Block, FVector(-400, 149, 208), TEXT("Cà phê • Hẻm 47"), 23, -90);
    Label(Block, FVector(400, 105, 174), TEXT("Thảo"), 20, -90);
    Sun = W->SpawnActor<ADirectionalLight>();
    Sun->GetLightComponent()->SetMobility(EComponentMobility::Movable);
    auto *Sky = W->SpawnActor<ASkyLight>()->GetLightComponent();
    Sky->SetMobility(EComponentMobility::Movable);
    Sky->SetIntensity(1.2f);
    Attach<USkyAtmosphereComponent>(Block, Block->GetRootComponent());
    auto *RoomLight = Attach<UPointLightComponent>(Block, Block->GetRootComponent());
    RoomLight->SetWorldLocation(FVector(-737, 1160, 578));
    RoomLight->SetIntensity(1800);
    RoomLight->SetAttenuationRadius(580);
    Motor = Anchor(W);
    for (int Offset : {-74, -40, 0, 40, 74})
    {
        auto *Part = Attach<UCapsuleComponent>(Motor, Motor->GetRootComponent());
        Part->SetCapsuleSize(18, 49);
        Part->SetRelativeLocation(FVector(Offset, 0, 56));
        Part->SetCollisionProfileName(TEXT("BlockAllDynamic"));
        Part->SetCollisionEnabled(ECollisionEnabled::QueryOnly);
    }
    Body = Attach<UProceduralMeshComponent>(Motor, Motor->GetRootComponent());
    Fork = Attach<UProceduralMeshComponent>(Motor, Motor->GetRootComponent());
    Label(Motor, FVector(-102, 0, 48), TEXT("59-G3\n966.69"), 5, 180);
    Data = NewObject<UH47Save>(this);
    Data->Id = FGuid::NewGuid();
    Data->Created = FDateTime::UtcNow();
    Data->WorldName = TEXT("Hẻm 47");
    Restore();
    Say(TEXT("HẺM 47 · P nhận đơn · E tương tác · F5 lưu · F9 tải"));
}
void AH47Character::PlaceBike()
{
    const auto &Spec = H47::Models[Data->Model];
    const FString Id = UTF8_TO_TCHAR(Spec.Id);
    const unsigned RGB = Spec.RGB[Data->Paint];
    const auto Paint = FLinearColor::FromSRGBColor(FColor((RGB >> 16) & 255, (RGB >> 8) & 255, RGB & 255));
    BuildSection(Body, Id + TEXT("Body"), false, FVector::ZeroVector, Paint);
    const FVector Pivot(Spec.Pivot, 0, 0);
    BuildSection(Fork, Id + TEXT("Front"), false, Pivot, Paint);
    Fork->SetRelativeLocation(Pivot);
    Fork->SetRelativeRotation(FRotator::ZeroRotator);
    auto *Lamp = Motor->FindComponentByClass<USpotLightComponent>();
    if (!Lamp)
        Lamp = Attach<USpotLightComponent>(Motor, Body);
    Lamp->AttachToComponent(Spec.SteerLamp ? Fork : Body, FAttachmentTransformRules::KeepRelativeTransform);
    Lamp->SetRelativeLocation(FVector(Spec.SteerLamp ? 9 : Spec.Pivot + 9, 0, 86));
    Lamp->SetRelativeRotation(FRotator(-9, 0, 0));
    Lamp->SetIntensity(4500);
    Lamp->SetAttenuationRadius(1450);
    Motor->SetActorLocationAndRotation(Data->Bike, FRotator(0, Data->Heading, 0));
}
void AH47Character::Restore()
{
    Riding = false;
    Speed = 0;
    Motor->SetActorEnableCollision(true);
    GetCharacterMovement()->StopMovementImmediately();
    Door->SetRelativeLocation(FVector(Data->DoorOpen ? -110 : 0, 0, 0));
    SetActorLocationAndRotation(Data->Position, FRotator(0, Data->Facing.Yaw, 0));
    if (Controller)
        Controller->SetControlRotation(Data->Facing);
    PlaceBike();
}
bool AH47Character::SaveWorld()
{
    if (Riding || bIsCrouched || !GetCharacterMovement()->IsMovingOnGround())
        return false;
    Data->Position = GetActorLocation();
    Data->Facing = GetControlRotation();
    Data->Updated = FDateTime::UtcNow();
    const FString Name = SlotName(Slot);
    if (UGameplayStatics::DoesSaveGameExist(Name, 0))
    {
        auto *Old = Cast<UH47Save>(UGameplayStatics::LoadGameFromSlot(Name, 0));
        if (!Old || Old->Id != Data->Id || !UGameplayStatics::SaveGameToSlot(Old, Name + TEXT("_bak"), 0))
            return false;
    }
    return UGameplayStatics::SaveGameToSlot(Data, Name, 0);
}
bool AH47Character::LoadWorld(int32 Index)
{
    if (Index < 0 || Index > 99 || Riding || bIsCrouched)
        return false;
    auto *S = Cast<UH47Save>(UGameplayStatics::LoadGameFromSlot(SlotName(Index), 0));
    if (!S || S->Version != 1 || !S->Id.IsValid() || !H47::Valid(S->Model, S->Paint) || S->Stage < 0 || S->Stage > 3 ||
        S->Cash < 0 || !FMath::IsFinite(S->Minutes) || S->Minutes < 0 || !FMath::IsFinite(S->Heading) ||
        !FMath::IsFinite(S->Litres) || S->Litres < 0 || S->Facing.ContainsNaN() || !FMath::IsFinite(S->Deadline) ||
        !(S->Film >= 0 && S->Film <= 1 && S->Pool >= 0 && S->Pool <= S->Film) || S->Position.ContainsNaN() ||
        S->Bike.ContainsNaN() || S->Registration != TEXT("59-G3 96669"))
        return false;
    Slot = Index;
    Data = S;
    Restore();
    return true;
}
bool AH47Character::NewWorld(int32 Index, const FString &Name)
{
    if (Index < 0 || Index > 99 || Riding || bIsCrouched || Name.TrimStartAndEnd().IsEmpty() ||
        UGameplayStatics::DoesSaveGameExist(SlotName(Index), 0))
        return false;
    Data = NewObject<UH47Save>(this);
    Data->Id = FGuid::NewGuid();
    Data->WorldName = Name;
    Data->Created = FDateTime::UtcNow();
    Slot = Index;
    Restore();
    return true;
}
bool AH47Character::Buy(int32 ModelIndex, int32 ColorIndex)
{
    if (Riding || !H47::Valid(ModelIndex, ColorIndex))
        return false;
    auto *Old = Data.Get();
    Data = DuplicateObject<UH47Save>(Old, this);
    if (!H47::Purchase(Data->Cash, Data->Model, Data->Paint, ModelIndex, ColorIndex) || !SaveWorld())
    {
        Data = Old;
        return false;
    }
    PlaceBike();
    return true;
}
void AH47Character::QuickSave()
{
    Say(SaveWorld() ? TEXT("Đã lưu") : TEXT("Chưa thể lưu. Xuống xe và đứng trên sàn."));
}
void AH47Character::QuickLoad()
{
    Say(LoadWorld(Slot) ? TEXT("Đã tải") : TEXT("Không tải được thế giới"));
}
void AH47Character::Phone()
{
    if (Data->Stage == 0)
        H47::Order(H47::Action::Accept, Data->Stage, Data->Minutes, Data->Deadline, Data->Cash, Data->XP, Data->Prompt,
                   Data->Late);
    ShowOrder(Data->Stage, Data->Cash);
    Say(Data->Stage == 1   ? TEXT("Giao Hẻm · Lấy cà phê ở quán cô Liên")
        : Data->Stage == 2 ? TEXT("Giao cho Thảo · Hẻm 47")
        : Data->Stage == 3 ? TEXT("Đã giao xong")
                           : TEXT("Quán đóng cửa"));
}
void AH47Character::Interact()
{
    const FVector P = GetActorLocation();
    const auto Near = [&](FVector Goal, float Radius) {
        return FVector::Dist2D(P, Goal) <= Radius && FMath::Abs(P.Z - Goal.Z) < 130;
    };
    if (Riding)
    {
        if (FMath::Abs(Speed) > 8)
            return;
        for (int Side : {1, -1})
        {
            FVector Exit = P + Motor->GetActorRightVector() * Side * 76;
            FHitResult Hit;
            if (!GetWorld()->SweepSingleByChannel(Hit, P, Exit, FQuat::Identity, ECC_Pawn,
                                                  FCollisionShape::MakeCapsule(20.5, 85),
                                                  FCollisionQueryParams(NAME_None, false, this)) &&
                GetWorld()->LineTraceSingleByChannel(Hit, Exit, Exit - FVector(0, 0, 115), ECC_Visibility,
                                                     FCollisionQueryParams(NAME_None, false, this)) &&
                Hit.ImpactNormal.Z > 0.7 && FMath::Abs(Exit.Z - 87 - Hit.ImpactPoint.Z) <= 19)
            {
                Riding = false;
                Speed = 0;
                Motor->SetActorEnableCollision(true);
                SetActorLocation(Exit);
                GetCharacterMovement()->SetMovementMode(MOVE_Walking);
                return;
            }
        }
        Say(TEXT("Không đủ chỗ xuống xe"));
        return;
    }
    if (Near(FVector(-737, 947, 410), 175))
    {
        if (Data->DoorOpen && FMath::Abs(P.Y - 947) < 28)
            return;
        Data->DoorOpen = !Data->DoorOpen;
        Door->SetRelativeLocation(FVector(Data->DoorOpen ? -110 : 0, 0, 0));
        return;
    }
    if (Data->Stage == 1 && Near(FVector(-400, 50, 87), 240))
    {
        H47::Order(H47::Action::Collect, Data->Stage, Data->Minutes, Data->Deadline, Data->Cash, Data->XP, Data->Prompt,
                   Data->Late);
        Phone();
        return;
    }
    if (Data->Stage == 2 && Near(FVector(400, 0, 87), 240))
    {
        if (H47::Order(H47::Action::Deliver, Data->Stage, Data->Minutes, Data->Deadline, Data->Cash, Data->XP,
                       Data->Prompt, Data->Late))
            Say(TEXT("Đã giao cho Thảo · +14.000 đ · +25 XP"));
        return;
    }
    if (!bIsCrouched && Near(Data->Bike + FVector(0, 0, 87), 150))
    {
        const FVector Seat = Data->Bike + FVector(0, 0, 87);
        FHitResult Hit;
        FCollisionQueryParams Path(NAME_None, false, this);
        Path.AddIgnoredActor(Motor);
        if (GetWorld()->SweepSingleByChannel(Hit, P, Seat, FQuat::Identity, ECC_Pawn,
                                             FCollisionShape::MakeCapsule(20.5, 85), Path))
            return;
        Motor->SetActorEnableCollision(false);
        GetCharacterMovement()->StopMovementImmediately();
        SetActorLocation(Seat);
        GetCharacterMovement()->DisableMovement();
        Riding = true;
        Controller->SetControlRotation(FRotator(0, Data->Heading, 0));
    }
}
void AH47Character::DriveStep(float Dt)
{
    const auto &Spec = H47::Models[Data->Model];
    const float V = FMath::Abs(Speed);
    const float Angle = Turn * FMath::Lerp(34.f, 6.f, FMath::Clamp(V / 1100.f, 0.f, 1.f));
    const float Target = Data->Litres <= 0 ? 0.f : Throttle * (Throttle > 0 ? float(Spec.MaxSpeed * 100) : 160.f);
    Speed = FMath::FInterpConstantTo(Speed, Target, Dt,
                                     Throttle * Speed < 0 ? float(Spec.Brakes * 100) : float(Spec.Acceleration * 100));
    const float Yaw = Data->Heading + Dt * Speed * FMath::RadiansToDegrees(FMath::Tan(FMath::DegreesToRadians(Angle))) /
                                          (2 * H47::Models[Data->Model].Pivot);
    const FRotator R(0, Yaw, 0);
    const FVector Next = Data->Bike + R.Vector() * Speed * Dt;
    const FVector Old = Motor->GetActorForwardVector();
    FCollisionQueryParams Q(NAME_None, false, this);
    FHitResult Hit;
    for (int Offset : {-74, -40, 0, 40, 74})
    {
        const FVector A = Data->Bike + Old * Offset + FVector(0, 0, 56);
        const FVector B = Next + R.Vector() * Offset + FVector(0, 0, 56);
        if (GetWorld()->SweepSingleByChannel(Hit, A, B, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeCapsule(18, 49),
                                             Q))
        {
            if (!Hit.bStartPenetrating || FVector::DotProduct(B - A, Hit.Normal) <= 0)
            {
                Speed = 0;
                return;
            }
        }
    }
    if (!GetWorld()->LineTraceSingleByChannel(Hit, Next + FVector(0, 0, 14), Next - FVector(0, 0, 20), ECC_Visibility,
                                              Q))
    {
        Speed = 0;
        return;
    }
    Data->Heading = Yaw;
    Data->Bike = Hit.ImpactPoint;
    Data->Litres = H47::Fuel(Data->Litres, Speed * Dt / 100., Dt, FMath::Max(0.f, Throttle), Spec.Consumption);
    Motor->SetActorLocationAndRotation(Data->Bike, FRotator(0, Yaw, -Angle * FMath::Min(V / 1200.f, .5f)));
    Fork->SetRelativeRotation(FRotator(0, Angle, 0));
    SetActorLocation(Data->Bike + FVector(0, 0, 87));
    Controller->SetControlRotation(FRotator(Controller->GetControlRotation().Pitch, Yaw, 0));
}
void AH47Character::Tick(float Dt)
{
    Super::Tick(Dt);
    if (!Data)
        return;
    // The extracted lane is finite. Recover a fall off the edge without reloading progress.
    if (!Riding && GetActorLocation().Z < -250)
    {
        GetCharacterMovement()->StopMovementImmediately();
        SetActorLocation(FVector(-737, 1093, 412));
    }
    H47::Advance(Dt, Data->Minutes, Data->Film, Data->Pool);
    const auto Sky = H47::Weather(Data->Minutes);
    const float Rain = Sky == H47::Sky::Downpour ? 1.f : Sky == H47::Sky::Shower ? .46f : 0.f;
    WeatherChanged(Rain, Data->Film, Data->Pool);
    if (Road)
        Road->SetScalarParameterValue(TEXT("Wet"), Data->Film);
    const float Elevation = FMath::Sin((FMath::Fmod(Data->Minutes, 1440.) - 360.) * PI / 720.);
    Sun->SetActorRotation(FRotator(-Elevation * 75, Data->Minutes / 4, 0));
    Sun->GetLightComponent()->SetIntensity(.1f + FMath::Max(0.f, Elevation) * 7 * (1 - .85f * Rain));
    Data->Played += Dt;
    if (Riding)
    {
        for (float LeftTime = FMath::Min(Dt, .1f); LeftTime > 0; LeftTime -= 1.f / 120)
            DriveStep(FMath::Min(LeftTime, 1.f / 120));
    }
    Turn = Throttle = 0;
}
void AH47Character::MoveForward()
{
    if (Riding)
        Throttle = 1;
    else
        AddMovementInput(GetActorForwardVector());
}
void AH47Character::MoveBack()
{
    if (Riding)
        Throttle = -1;
    else
        AddMovementInput(-GetActorForwardVector());
}
void AH47Character::Left()
{
    if (Riding)
        Turn = -1;
    else
        AddMovementInput(-GetActorRightVector());
}
void AH47Character::Right()
{
    if (Riding)
        Turn = 1;
    else
        AddMovementInput(GetActorRightVector());
}
void AH47Character::Duck()
{
    if (!Riding)
        Crouch();
}
void AH47Character::Stand()
{
    UnCrouch();
}
void AH47Character::ReleaseHop()
{
    StopJumping();
}
void AH47Character::Hop()
{
    if (!Riding)
        Jump();
    else
        Speed = 0;
}
void AH47Character::Sprint()
{
    GetCharacterMovement()->MaxWalkSpeed = 400;
}
void AH47Character::LookX(const FInputActionValue &V)
{
    if (!Riding)
        AddControllerYawInput(V.Get<float>());
}
void AH47Character::LookY(const FInputActionValue &V)
{
    AddControllerPitchInput(-V.Get<float>());
}
void AH47Character::SetupPlayerInputComponent(UInputComponent *Input)
{
    Super::SetupPlayerInputComponent(Input);
    auto *C = CastChecked<UEnhancedInputComponent>(Input);
    auto *PC = CastChecked<APlayerController>(Controller);
    auto *Sub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer());
    if (!Sub)
        return;
    if (Mapping)
        Sub->RemoveMappingContext(Mapping);
    Mapping = NewObject<UInputMappingContext>(this);
    Actions.Reset();
    auto Bind = [&](FKey Key, auto Function, bool Hold = false, bool Axis = false) {
        auto *A = NewObject<UInputAction>(this);
        Actions.Add(A);
        A->ValueType = Axis ? EInputActionValueType::Axis1D : EInputActionValueType::Boolean;
        Mapping->MapKey(A, Key);
        C->BindAction(A, Hold ? ETriggerEvent::Triggered : ETriggerEvent::Started, this, Function);
        return A;
    };
    Bind(EKeys::W, &AH47Character::MoveForward, true);
    Bind(EKeys::S, &AH47Character::MoveBack, true);
    Bind(EKeys::A, &AH47Character::Left, true);
    Bind(EKeys::D, &AH47Character::Right, true);
    Bind(EKeys::E, &AH47Character::Interact);
    Bind(EKeys::P, &AH47Character::Phone);
    Bind(EKeys::F5, &AH47Character::QuickSave);
    Bind(EKeys::F9, &AH47Character::QuickLoad);
    Bind(EKeys::MouseX, &AH47Character::LookX, true, true);
    Bind(EKeys::MouseY, &AH47Character::LookY, true, true);
    auto *JumpAction = Bind(EKeys::SpaceBar, &AH47Character::Hop);
    C->BindAction(JumpAction, ETriggerEvent::Completed, this, &AH47Character::ReleaseHop);
    auto *Run = Bind(EKeys::LeftShift, &AH47Character::Sprint);
    C->BindAction(Run, ETriggerEvent::Completed, this, &AH47Character::Walk);
    auto *Down = Bind(EKeys::C, &AH47Character::Duck);
    Mapping->MapKey(Down, EKeys::LeftControl);
    C->BindAction(Down, ETriggerEvent::Completed, this, &AH47Character::Stand);
    auto *Menu = Bind(EKeys::Escape, &AH47Character::PauseShift);
    Menu->bTriggerWhenPaused = true;
    Sub->AddMappingContext(Mapping, 0);
}
void AH47Character::Walk()
{
    GetCharacterMovement()->MaxWalkSpeed = 188;
}
void AH47Character::PauseShift()
{
    UGameplayStatics::SetGamePaused(this, !UGameplayStatics::IsGamePaused(this));
}
