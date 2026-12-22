      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * STATE -- everything the starter game remembers.                *
      * Component: games. Spec: specs/implemented/jam-contract         *
      *================================================================*
      * RULES writes it 60 times a second and SCENE reads it, by the
      * same names. Whole numbers only: PIC 9 or PIC S9.
       01  PUNCH.
      *    The punch head, in tenths of a column: 0 to 399.
           05  HEAD-AT                 PIC S9(5).
           05  HEAD-STEP               PIC S9(3).
      *    The column to hit, 1 to 40.
           05  TARGET-COL              PIC 9(3).
           05  MISSES                  PIC 9.
      *    Ticks left of the flash after a hit, and after a miss.
           05  HIT-FLASH               PIC 9(3).
           05  MISS-FLASH              PIC 9(3).
           05  DICE                    PIC 9(5).
      * A table is a texture to SCENE. Give each table its own 01.
       01  CARD.
           05  HOLE                    PIC 9 OCCURS 40.
