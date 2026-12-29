#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/SaveGame.h"
#include "H47Mode.generated.h"

class UCameraComponent;
class UProceduralMeshComponent;
class UInputMappingContext;
class UInputAction;
class ADirectionalLight;

UCLASS(BlueprintType)
class UH47Save : public USaveGame
{
    GENERATED_BODY()
  public:
    UPROPERTY(BlueprintReadOnly) int32 Version = 1;
    UPROPERTY(BlueprintReadOnly) FGuid Id;
    UPROPERTY(BlueprintReadOnly) FString WorldName;
    UPROPERTY(BlueprintReadOnly) FDateTime Created;
    UPROPERTY(BlueprintReadOnly) FDateTime Updated;
    UPROPERTY(BlueprintReadOnly) double Played = 0;
    UPROPERTY(BlueprintReadOnly) double Minutes = 420;
    UPROPERTY(BlueprintReadOnly) double Film = 0;
    UPROPERTY(BlueprintReadOnly) double Pool = 0;
    UPROPERTY(BlueprintReadOnly) int64 Cash = 150000;
    UPROPERTY(BlueprintReadOnly) int32 Model = 0;
    UPROPERTY(BlueprintReadOnly) int32 Paint = 0;
    UPROPERTY(BlueprintReadOnly) FString Registration = TEXT("59-G3 96669");
    UPROPERTY(BlueprintReadOnly) int32 Stage = 0;
    UPROPERTY(BlueprintReadOnly) double Deadline = 0;
    UPROPERTY(BlueprintReadOnly) int32 XP = 0;
    UPROPERTY(BlueprintReadOnly) int32 Prompt = 0;
    UPROPERTY(BlueprintReadOnly) int32 Late = 0;
    UPROPERTY(BlueprintReadOnly) bool DoorOpen = false;
    UPROPERTY(BlueprintReadOnly) FVector Position = FVector(-737, 1093, 412);
    UPROPERTY(BlueprintReadOnly) FRotator Facing = FRotator(0, -90, 0);
    UPROPERTY(BlueprintReadOnly) FVector Bike = FVector(-753.872, -172.589, 0);
    UPROPERTY(BlueprintReadOnly) float Heading = 14.76f;
    UPROPERTY(BlueprintReadOnly) double Litres = 1.596;
};

UCLASS()
class AH47Mode : public AGameModeBase
{
    GENERATED_BODY()
  public:
    AH47Mode();
    virtual void RestartPlayer(AController *Player) override;
};

UCLASS()
class AH47Character : public ACharacter
{
    GENERATED_BODY()
  public:
    AH47Character();
    virtual void BeginPlay() override;
    virtual void SetupPlayerInputComponent(UInputComponent *Input) override;
    virtual void Tick(float Seconds) override;
    UFUNCTION(BlueprintPure) UH47Save *CurrentWorld() const
    {
        return Data;
    }
    UFUNCTION(BlueprintCallable) bool SaveWorld();
    UFUNCTION(BlueprintCallable) bool LoadWorld(int32 Index);
    UFUNCTION(BlueprintCallable) bool NewWorld(int32 Index, const FString &Name);
    UFUNCTION(BlueprintCallable) bool Buy(int32 ModelIndex, int32 ColorIndex);
    UFUNCTION(BlueprintImplementableEvent) void WeatherChanged(float Rain, float Wet, float Pools);
    UFUNCTION(BlueprintImplementableEvent) void ShowOrder(int32 Stage, int64 Balance);

  private:
    UPROPERTY() TObjectPtr<UH47Save> Data;
    UPROPERTY() TObjectPtr<UCameraComponent> Eyes;
    UPROPERTY() TObjectPtr<UInputMappingContext> Mapping;
    UPROPERTY() TArray<TObjectPtr<UInputAction>> Actions;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Door;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Body;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Fork;
    UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> Road;
    UPROPERTY() TObjectPtr<ADirectionalLight> Sun;
    UPROPERTY() TObjectPtr<AActor> Motor;
    int32 Slot = 0;
    bool Riding = false;
    float Speed = 0;
    float Throttle = 0;
    float Turn = 0;
    void Interact();
    void Phone();
    void Restore();
    void PlaceBike();
    void DriveStep(float Dt);
    void QuickSave();
    void QuickLoad();
    void MoveForward();
    void MoveBack();
    void Left();
    void Right();
    void Sprint();
    void Walk();
    void PauseShift();
    void Duck();
    void Stand();
    void Hop();
    void ReleaseHop();
    void LookX(const struct FInputActionValue &Value);
    void LookY(const struct FInputActionValue &Value);
};
