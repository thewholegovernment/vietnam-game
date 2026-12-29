#include "Shift.h"
#include <cassert>
#include <cstring>
#include <iostream>
using namespace H47;
struct World
{
    int64_t money = 150000;
    int xp = 0, early = 0, late = 0, stage = 0;
    double time = 420, due = 0, wet = 0, pool = 0;
    bool act(Action a)
    {
        return Order(a, stage, time, due, money, xp, early, late);
    }
};
int main()
{
    constexpr int costs[] = {0, 5000000, 7000000, 10000000, 13000000, 14000000, 20000000, 30000000, 0};
    static_assert(std::size(costs) == std::size(Models));
    assert(!strcmp(Plate, "59-G3 96669") && !strcmp(Models[0].Id, "Dream"));
    assert(!Available(2, false, false) && !Available(1, true, false) && !Available(1, false, true) &&
           Available(1, false, false));
    for (int i = 0; i < 9; i++)
    {
        assert(Models[i].Price == costs[i]);
        int b = 0, p = 0;
        int64_t c = costs[i] - 1;
        assert(!Purchase(c, b, p, i, 1) && b == 0 && p == 0 && c == costs[i] - 1);
        c = 90000000;
        assert(!Purchase(c, b, p, i, Models[i].Colors));
        assert(Purchase(c, b, p, i, 1) == (costs[i] > 0));
        assert(!Purchase(c, b, p, i, 1) && c == 90000000 - costs[i]);
    }
    World a, b;
    for (auto w : {&a, &b})
    {
        assert(!w->act(Action::Deliver) && w->act(Action::Accept));
        assert(w->act(Action::Collect) && w->due == 431);
    }
    a.time = 431;
    assert(a.act(Action::Deliver) && !a.act(Action::Deliver));
    assert(a.money == 164000 && a.xp == 25 && a.early == 1 && b.money == 150000);
    b.time = 432;
    assert(b.act(Action::Deliver) && b.late == 1);
    b.time = 900;
    for (int n = 0; n < 600; n++)
        Advance(.05, b.time, b.wet, b.pool);
    assert(std::abs(b.time - 918) < .0001 && b.wet > .9 && b.pool > .8);
    b.time = 940;
    Advance(1, b.time, b.wet, b.pool);
    assert(b.pool > .7 && b.wet < 1);
    for (int n = 0; n < 800; n++)
        Advance(1, b.time, b.wet, b.pool);
    assert(b.pool == 0 && b.wet == 0);
    assert(Fuel(0, 1, .1, 1, 2) == 0 && Tip(true, true, false, true, 2, false) == 5000);
    std::cout << "Hem47 portable rules OK\n";
}
