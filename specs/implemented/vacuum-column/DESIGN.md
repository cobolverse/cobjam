# Design: vacuum-column

`games/vacuum-column/`. RULES keeps lengths in hundredths of a unit and speeds
in the same per tick, all whole numbers. STATE has DRIVE, and TAPE-AHEAD, the 40
frames that are visible: the head is over the 11th.

SCENE folds the screen down the middle and draws one side, because each shape it
measures costs every pixel.
