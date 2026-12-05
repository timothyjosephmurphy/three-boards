# Balance

Starting values for the one-board skirmish. They live in `packages/content` and are covered by the simulation tests. Change them there, then refresh the golden replay if a hash moves.

## Clock

- 10 ticks a second.
- Income and Standing pay on every 10th tick.
- Full match: 1800 ticks (3 minutes). Short match: 450 ticks.

## Economy

- Starting Matter: 6.
- Each held Works: +1 Matter per second.
- Standing per second for a held territory: `1 + height`, then +2 Works, +3 Shrine, +1 Archive, +1 Seat.
- Capture of a routed piece: +2 Standing to the capturer.
- Field cap: 12. The placeholder rival stops itself at 8.

## Pieces

| Piece    | Cost | Strength | Attack / tick | Armour | Ticks per level edge | Sight | Build ticks |
| -------- | ---: | -------: | ------------: | -----: | -------------------: | ----: | ----------: |
| Levy     |    2 |      400 |             8 |      0 |                   30 |     2 |          50 |
| Lancer   |    4 |      280 |            14 |      0 |                   18 |     2 |          70 |
| Warden   |    5 |      900 |             7 |     80 |                   44 |     1 |          90 |
| Observer |    3 |      200 |             4 |      0 |                   22 |     4 |          55 |

Uphill adds half the base edge time for each terrace climbed.

Damage each strike:

```
floor(attack * 10000 / (heightMod * armorMod))
heightMod = 100 + 15 * height    when the target's side already holds the territory, else 100
armorMod = 100 + armour
```

A flat Levy strike is 8. Against a holder on height 3 it is 5. Against armour 80 it is 4.

Rout begins strictly below one quarter strength. Recovery at a friendly Seat restores at least half strength.

## Map

Fixed Ground is 7 by 5 territories. Seats are the west and east edges, on height 0. Each side also starts with one Works. A neutral Works sits in the centre.

These numbers are for this small board, not a claim about a larger one.
