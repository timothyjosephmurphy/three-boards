# Design

Rules for the current build. Each one is tagged:

- **[TEXT]** — a reported fact about the novel's game. Not a quotation, and not checked against a full copy of the book.
- **[INSPIRED]** — a mechanic taken loosely from that fact.
- **[INVENTED]** — a rule made for this game.

Numbers are starting values.

## The match

- This build is one board, played in real time by one person and one rival. [INVENTED]
- Descriptions of the novel's game put minor games first, then three large boards in order. Only the existence of that sequence is used here. This build plays a single board called Ground and does not play the later boards. [TEXT]
- The clock runs at ten steps a second. Orders given during a step take effect together on the next step, in player order and then sequence number. [INVENTED]
- A full skirmish lasts three minutes. A short one lasts forty-five seconds. [INVENTED]
- There is no random roll in movement or combat. Chance is reserved for later card draws. [INSPIRED]

## The board

- The board is a graph of 35 irregular territories. Pieces move along shared edges, not freely across the plane. [INSPIRED]
- Each territory has a terrace height from 0 to 3. Higher ground costs more time to enter, reduces damage taken by the side that already holds it, and adds sight. [INSPIRED]
- Fixed Ground has two terrace ranges. Their peaks are height 3 and height 2. Seats are on height 0. [INVENTED]
- A seeded land keeps the same seats and the same starting Works, and deals other heights and neutral sites from the seed. [INVENTED]
- Sites are Seat, Works, Archive, Shrine, and Veil. [INVENTED]
- Each player starts holding a Seat, the neighboring Works, and two neighboring territories. The other Works, both Shrines, both Archives, and both Veils begin neutral on the fixed board. [INVENTED]
- A territory's holder changes only when pieces of exactly one player are standing in it. Empty territory keeps its holder. [INVENTED]

## Pieces

- The novel's pieces are described as military, material, and philosophical, with some living pieces that change as they are used. This build fields only the military family. [TEXT]
- The four pieces are Levy, Lancer, Warden, and Observer. [INVENTED]
- Costs in Matter are Levy 2, Lancer 4, Warden 5, Observer 3. [INVENTED]
- A player may have at most 12 pieces on the board. [INVENTED]
- Each player begins with two Levies, one Observer, and one Lancer on their Seat, and with 6 Matter. [INVENTED]
- Levy: 400 strength, 8 attack, 30 ticks to cross level ground, sight 2, 50 ticks to field. [INVENTED]
- Lancer: 280 strength, 14 attack, 18 ticks, sight 2, 70 ticks to field. [INVENTED]
- Warden: 900 strength, 7 attack, armour 80, 44 ticks, sight 1, 90 ticks to field. [INVENTED]
- Observer: 200 strength, 4 attack, 22 ticks, sight 4, 55 ticks to field. [INVENTED]

## Orders

- Move sends a piece along a shortest path. If several shortest paths exist, the search prefers the lower territory id. [INVENTED]
- A new move replaces the old path. Progress along an edge is not kept. [INVENTED]
- Hold clears the path. The piece stays where it is. [INVENTED]
- Build pays the cost at once, if the Seat is still held, the player can afford it, and the cap allows it. The piece appears on the Seat when the timer ends. If the Seat is lost or the cap is full at that moment, the Matter is returned. [INVENTED]
- Only one piece is fielded at a time. [INVENTED]
- A routed piece ignores orders. [INVENTED]

## Movement and fighting

- Climbing costs half the piece's base time again for each terrace climbed. Downhill uses the base time. [INVENTED]
- Pieces do not block one another. [INVENTED]
- After movement, every piece that is not routed and shares a territory with an enemy strikes the enemy piece with the lowest id. [INVENTED]
- Damage is the attack, divided in integers by the height factor and the armour factor. The height factor is 100, plus 15 for each terrace, and applies only when the target's side already holds the territory. Armour adds its value to a factor of 100. Warden armour is 80. There is no miss roll. [INVENTED]
- Pieces of the same player do not harm each other. [INVENTED]
- A piece under one quarter of its strength routs. It walks back to its own Seat and does not strike. [INVENTED]
- On its own Seat, with no enemy there, a routed piece recovers to at least half strength and can take orders again. [INVENTED]
- A routed piece that finishes a step by entering a territory where the only other pieces are enemies is captured. The capturing side gains 2 Standing. [INVENTED]
- A piece at 0 strength is removed. [INVENTED]

## Matter, Standing, and sight

- Once a second, each held Works pays 1 Matter. [INVENTED]
- Once a second, each held territory pays Standing: 1 plus its height, plus 2 for a Works, 3 for a Shrine, 1 for an Archive, and 1 for a Seat. [INVENTED]
- Standing is the score. Descriptions of the novel's game mention a score and give no figures. [INSPIRED]
- Sight is a distance along the graph: the piece's sight, plus one if it stands on height 2 or more. [INVENTED]
- A territory you can see shows its holder, its site, its height, and the pieces there. You do not see enemy paths. [INVENTED]
- A territory you have seen and then lost shows the holder and the piece count from the last time you saw it. Terrain you have seen stays known. [INSPIRED]
- A territory you have never seen shows no name, holder, site, or pieces. The cell's outline is still drawn. [INVENTED]
- The rival in this build chooses orders from that same limited view. It does not read hidden pieces. [INVENTED]

## How a match ends

- When the clock ends, the higher Standing wins. Equal Standing is a draw. [INVENTED]
- If an enemy piece is in your Seat and none of yours is, you are out. Your Standing freezes, your pieces leave the board, and the other player wins at once. [INVENTED]

## The rival

- The rival scouts unseen ground, marches on pieces it can see, and fields a small mix of the four pieces. It is a placeholder, not a styled opponent. [INVENTED]
- You may pause, and you may run the clock at twice or four times the normal speed. Those controls exist only in the local match. [INVENTED]

## Not in this build

- Element suits, cards, philosophical pieces, living pieces that mature, hidden placements, wagers, and pacts are later rules. [INVENTED]
- A closing fire that eats the board, and play across three boards, are later rules. [INSPIRED]
- More than two players, and a match hosted for several browsers, are later. [INVENTED]
