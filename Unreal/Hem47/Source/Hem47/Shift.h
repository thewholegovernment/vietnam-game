#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <limits>

// No engine types here. Keep save data in the caller and commit only validated transitions.
namespace H47
{
struct Model
{
    const char *Id;
    int Price;
    double Pivot;
    bool SteerLamp;
    int Colors;
    unsigned RGB[3];
    double Consumption, Acceleration, Brakes, MaxSpeed;
};
inline constexpr Model Models[] = {
#include "Catalog.inl"
};
inline constexpr char Plate[] = "59-G3 96669";
inline bool Available(int id, bool owner, bool display)
{
    return id != 2 && !owner && !display;
}
inline bool Valid(int id, int color)
{
    return id >= 0 && id < 9 && color >= 0 && color < Models[id].Colors;
}
template <class Money> bool Purchase(Money &cash, int &active, int &paint, int id, int color)
{
    if (!Valid(id, color) || !Models[id].Price || cash < Models[id].Price || (id == active && paint == color))
        return false;
    cash -= Models[id].Price;
    active = id;
    paint = color;
    return true;
}
enum class Sky
{
    Clear,
    Cloud,
    Shower,
    Downpour,
    After
};
inline Sky Weather(double minutes)
{
    const double t = std::fmod(minutes, 1440.);
    return t < 780    ? Sky::Clear
           : t < 850  ? Sky::Cloud
           : t < 900  ? Sky::Shower
           : t < 940  ? Sky::Downpour
           : t < 1030 ? Sky::After
                      : Sky::Clear;
}
inline void Advance(double dt, double &time, double &film, double &pool)
{
    time += dt * .6;
    const auto sky = Weather(time);
    const double rain = sky == Sky::Downpour ? 1 : sky == Sky::Shower ? .46 : 0;
    const double cloud = sky == Sky::Downpour ? 1
                         : sky == Sky::Cloud  ? .86
                         : sky == Sky::Shower ? .69
                         : sky == Sky::After  ? .36
                                              : 0;
    const double sun = std::max(0., std::sin((std::fmod(time, 1440.) / 60 - 6) * 3.141592653589793 / 12)) * (1 - cloud);
    const double dry = (.003 + .012 * sun) * (1 - .5 * cloud);
    film = std::clamp(film + dt * (rain * .14 - dry), 0., 1.);
    pool = std::clamp(pool + dt * (rain * .065 * film - dry * 1.45), 0., film);
}
inline int Price(int serial, int meters, bool peak, bool upstairs)
{
    return (meters > 32 ? 24000 : 14000) + serial % 3 * 2000 + (peak && (meters > 32 || upstairs) ? 3000 : 0) +
           (upstairs ? 4000 : 0);
}
inline int Tip(bool prompt, bool regular, bool upstairs, bool trusted, int serial, bool shady)
{
    return prompt && (regular || upstairs || (trusted && serial % 3 == 1))
               ? (trusted && regular ? 5000 : 3000) * (shady ? 10 : 1)
               : 0;
}
enum class Action
{
    Accept,
    Collect,
    Deliver
};
template <class Money>
bool Order(Action action, int &stage, double now, double &due, Money &cash, int &xp, int &prompt, int &late)
{
    if (stage != static_cast<int>(action))
        return false;
    if (stage == 0 && (std::fmod(now, 1440.) < 330 || std::fmod(now, 1440.) >= 1320))
        return false;
    if (stage == 1)
        due = now + std::ceil(9 + 9 * .18);
    if (stage == 2)
    {
        const int fee = Price(0, 9, false, false);
        if (cash > std::numeric_limits<Money>::max() - fee)
            return false;
        cash += fee;
        xp += 25;
        if (now <= due)
            ++prompt;
        else
            ++late;
    }
    ++stage;
    return true;
}
inline double Fuel(double fuel, double meters, double dt, double throttle, double usage)
{
    return std::max(0., fuel - usage * std::abs(meters) / 100000 * (1 + throttle * .42) - dt * .000075);
}
} // namespace H47
