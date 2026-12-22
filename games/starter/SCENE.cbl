      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * SCENE -- the starter game's screen. Your GPU CALLs it once     *
      * for every pixel of every frame.                                *
      * Component: games. Spec: specs/implemented/starter-game         *
      *================================================================*
       IDENTIFICATION DIVISION.
       PROGRAM-ID. SCENE.
       DATA DIVISION.
       LOCAL-STORAGE SECTION.
       COPY JAMINK.
       01  SPOT                        PIC S9(9) COMP-5.
       01  LAMP                        PIC S9(9) COMP-5.
       LINKAGE SECTION.
       COPY JAMSCR.
       COPY JAMCTL.
       COPY STATE.
       PROCEDURE DIVISION USING JAM-SCREEN PIXEL COLOR-OUT
           JAM-KEYS JAM-PANEL PUNCH CARD.
       MAIN-LINE.
           PERFORM FIND-SPOT
           PERFORM DRAW-ROOM
           PERFORM DRAW-CARD
           PERFORM DRAW-HOLES
           PERFORM DRAW-HEAD
           PERFORM DRAW-LAMPS
           GOBACK.

      * Dark green, lighter in the middle, redder after a miss.
       DRAW-ROOM.
           COMPUTE DRAW-A = 1 - ((AT-X - 160) / 260) ** 2
               - ((AT-Y - 120) / 220) ** 2
           COMPUTE OUT-R = 0.03 + 0.05 * DRAW-A + MISS-FLASH * 0.008
           COMPUTE OUT-G = 0.08 + 0.12 * DRAW-A
           COMPUTE OUT-B = 0.09 + 0.10 * DRAW-A.

       DRAW-CARD.
           MOVE 160 TO SHAPE-X
           MOVE 136 TO SHAPE-Y
           MOVE 296 TO SHAPE-W
           MOVE 96 TO SHAPE-H
           MOVE 5 TO SHAPE-R
           MOVE 0.93 TO INK-R
           MOVE 0.85 TO INK-G
           MOVE 0.66 TO INK-B
           PERFORM DRAW-BOX.

      * 40 columns, 7 units apart. This pixel only has to think about
      * the one it is in.
       DRAW-HOLES.
           COMPUTE SPOT = FUNCTION INTEGER((AT-X - 20) / 7) + 1
           IF SPOT >= 1 AND <= 40
               COMPUTE SHAPE-X = SPOT * 7 + 16.5
               MOVE 4 TO SHAPE-W
               MOVE 1 TO SHAPE-R
               MOVE 60 TO SHAPE-H
               MOVE 0.80 TO INK-R
               MOVE 0.71 TO INK-G
               MOVE 0.52 TO INK-B
               IF SPOT = TARGET-COL AND PHASE-PLAY
                   MOVE 0.95 TO INK-R
                   MOVE 0.33 TO INK-G
                   MOVE 0.16 TO INK-B
               END-IF
               PERFORM DRAW-BOX
               IF HOLE(SPOT) = 1
                   MOVE 12 TO SHAPE-H
                   MOVE 0.03 TO INK-R
                   MOVE 0.08 TO INK-G
                   MOVE 0.09 TO INK-B
                   PERFORM DRAW-BOX
               END-IF
           END-IF.

      * It drops a little for the length of HIT-FLASH.
       DRAW-HEAD.
           COMPUTE SHAPE-X = HEAD-AT * 0.7 + 20
           COMPUTE SHAPE-Y = 64 + HIT-FLASH * 0.6
           MOVE 9 TO SHAPE-W
           MOVE 34 TO SHAPE-H
           MOVE 2 TO SHAPE-R
           MOVE 0.78 TO INK-R
           MOVE 0.84 TO INK-G
           MOVE 0.86 TO INK-B
           PERFORM DRAW-BOX.

      * One lamp for each miss you have left.
       DRAW-LAMPS.
           MOVE 214 TO SHAPE-Y
           MOVE 5 TO SHAPE-R
           PERFORM VARYING LAMP FROM 1 BY 1 UNTIL LAMP > 3
               COMPUTE SHAPE-X = 124 + LAMP * 18
               MOVE 0.22 TO INK-R
               MOVE 0.24 TO INK-G
               MOVE 0.22 TO INK-B
               IF LAMP <= 3 - MISSES
                   MOVE 1.0 TO INK-R
                   MOVE 0.72 TO INK-G
               END-IF
               PERFORM DRAW-DISC
           END-PERFORM.

       COPY JAMDRAW.
