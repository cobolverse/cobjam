      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * SCENE -- Vacuum Column's tape drive. The two sides are drawn   *
      * once, folded down the middle.                                  *
      * Component: games. Spec: specs/implemented/vacuum-column        *
      *================================================================*
       IDENTIFICATION DIVISION.
       PROGRAM-ID. SCENE.
       DATA DIVISION.
       LOCAL-STORAGE SECTION.
       COPY JAMINK.
      * This pixel's side of the drive. SIDE-X is how far it is from
      * the middle line, whichever side that is.
       01  SIDE-X                      COMP-1.
       01  REAL-X                      COMP-1.
       01  SIDE-LOOP                   COMP-1.
       01  SIDE-PACK                   COMP-1.
       01  SIDE-TURN                   COMP-1.
       01  SIDE-FAULT                  PIC S9(9) COMP-5.
       01  ALARM                       COMP-1.
       01  LIGHT                       COMP-1.
       01  LOOP-END                    COMP-1.
       01  TAPE-GAP                    COMP-1.
       01  N                           PIC S9(9) COMP-5.
       01  FRAME-NO                    PIC S9(9) COMP-5.
       01  TRACK                       PIC S9(9) COMP-5.
       01  ALONG                       COMP-1.
       01  BIT-DICE                    COMP-1.
      * A straight piece of tape, from one end to the other.
       01  FROM-X                      COMP-1.
       01  FROM-Y                      COMP-1.
       01  GO-X                        COMP-1.
       01  GO-Y                        COMP-1.
       LINKAGE SECTION.
       COPY JAMSCR.
       COPY JAMCTL.
       COPY STATE.
       PROCEDURE DIVISION USING JAM-SCREEN PIXEL COLOR-OUT
           JAM-KEYS JAM-PANEL DRIVE TAPE-AHEAD.
       MAIN-LINE.
           PERFORM FIND-SPOT
           PERFORM PICK-SIDE
           PERFORM DRAW-CABINET
           IF AT-Y < 210
               PERFORM DRAW-COLUMN
               PERFORM DRAW-TAPE-OFF-REEL
               PERFORM DRAW-REEL
               PERFORM DRAW-LOOP
               PERFORM DRAW-HEAD
               PERFORM DRAW-COUNTERS
           ELSE
               PERFORM DRAW-TAPE-AHEAD
           END-IF
           PERFORM DIM-WHEN-IDLE
           GOBACK.

       PICK-SIDE.
           IF AT-X < 160
               COMPUTE SIDE-X = 160 - AT-X
               COMPUTE REAL-X = AT-X - 78
               COMPUTE SIDE-LOOP = LOOP-L / 10000
               COMPUTE SIDE-PACK = 38 - 22 * FRAMES-DONE / 160
               COMPUTE SIDE-TURN = TURN-L * FUNCTION PI / 1800
               MOVE FAULT TO SIDE-FAULT
           ELSE
               COMPUTE SIDE-X = AT-X - 160
               COMPUTE REAL-X = AT-X - 242
               COMPUTE SIDE-LOOP = LOOP-R / 10000
               COMPUTE SIDE-PACK = 16 + 22 * FRAMES-DONE / 160
               COMPUTE SIDE-TURN = TURN-R * FUNCTION PI / 1800
               COMPUTE SIDE-FAULT = FAULT - 2
           END-IF
      *    0 in the green, 1 at either end of the column.
           COMPUTE ALARM = FUNCTION MAX(0, FUNCTION MIN(1,
               FUNCTION ABS(SIDE-LOOP - 0.5) * 3.4 - 0.7))
           IF SIDE-FAULT = 1 OR = 2
               COMPUTE ALARM = 0.6 + 0.4 * FUNCTION SIN(CLOCK * 18)
           END-IF.

      * Blue enamel, lit from the top left, with a seam round it.
       DRAW-CABINET.
           COMPUTE LIGHT = 1.12 - AT-Y / 420 - AT-X / 1500
           COMPUTE OUT-R = 0.075 * LIGHT
           COMPUTE OUT-G = 0.215 * LIGHT
           COMPUTE OUT-B = 0.42 * LIGHT
           MOVE 160 TO SHAPE-X
           MOVE 105 TO SHAPE-Y
           MOVE 306 TO SHAPE-W
           MOVE 200 TO SHAPE-H
           MOVE 9 TO SHAPE-R
           PERFORM MEASURE-BOX
           COMPUTE SHAPE-D = FUNCTION ABS(SHAPE-D) - 0.5
           MOVE 0.03 TO INK-R
           MOVE 0.09 TO INK-G
           MOVE 0.20 TO INK-B
           PERFORM PAINT-SHAPE.

      *----------------------------------------------------------------
      * The vacuum column, with its green band
      *----------------------------------------------------------------
       DRAW-COLUMN.
           COMPUTE SHAPE-X = 0 - 108
           MOVE 158 TO SHAPE-Y
           MOVE 40 TO SHAPE-W
           MOVE 98 TO SHAPE-H
           MOVE 4 TO SHAPE-R
           PERFORM MEASURE-FOLDED-BOX
           MOVE 0.74 TO INK-R
           MOVE 0.78 TO INK-G
           MOVE 0.80 TO INK-B
           PERFORM PAINT-SHAPE
           MOVE 35 TO SHAPE-W
           MOVE 93 TO SHAPE-H
           MOVE 2 TO SHAPE-R
           PERFORM MEASURE-FOLDED-BOX
      *    Down the glass: 0 at the top, 1 on the floor.
           COMPUTE ALONG = (AT-Y - 112) / 90
           COMPUTE LIGHT = FUNCTION MAX(0, FUNCTION MIN(1,
               (0.2 - FUNCTION ABS(ALONG - 0.5)) * 60))
           COMPUTE INK-R = 0.02 + 0.55 * ALARM * (1 - LIGHT)
           COMPUTE INK-G = 0.05 + 0.27 * LIGHT * (1 - ALARM * 0.6)
           COMPUTE INK-B = 0.08 + 0.10 * LIGHT
           PERFORM PAINT-SHAPE
      *    Vacuum ports, every tenth of the way down.
           IF ALONG > 0.03 AND < 0.97
               COMPUTE N = FUNCTION INTEGER(ALONG * 10)
               COMPUTE SHAPE-D = FUNCTION SQRT((SIDE-X - 108) ** 2
                   + (AT-Y - 116.5 - N * 9) ** 2) - 1.1
               MOVE 0.0 TO INK-R INK-G INK-B
               PERFORM PAINT-SHAPE
           END-IF.

      * MEASURE-BOX for a shape on both sides: SHAPE-X is minus its
      * distance from the middle line.
       MEASURE-FOLDED-BOX.
           COMPUTE DRAW-A = FUNCTION ABS(SIDE-X + SHAPE-X)
               - SHAPE-W / 2 + SHAPE-R
           COMPUTE DRAW-B = FUNCTION ABS(AT-Y - SHAPE-Y)
               - SHAPE-H / 2 + SHAPE-R
           COMPUTE SHAPE-D = FUNCTION SQRT(
                 FUNCTION MAX(DRAW-A, 0) ** 2
               + FUNCTION MAX(DRAW-B, 0) ** 2)
               + FUNCTION MIN(FUNCTION MAX(DRAW-A, DRAW-B), 0)
               - SHAPE-R.

      *----------------------------------------------------------------
      * A reel: the tape wound on it, then a flange with three windows
      *----------------------------------------------------------------
       DRAW-REEL.
           COMPUTE ALONG = FUNCTION SQRT(REAL-X ** 2
               + (AT-Y - 54) ** 2)
           IF ALONG < 46
      *        Shadow, then the flange.
               COMPUTE SHAPE-D = ALONG - 43.5
               MOVE 0.03 TO INK-R
               MOVE 0.08 TO INK-G
               MOVE 0.17 TO INK-B
               PERFORM PAINT-SHAPE
               COMPUTE SHAPE-D = ALONG - 42
               COMPUTE LIGHT = 0.80 - (REAL-X + AT-Y - 54) / 300
               MOVE LIGHT TO INK-R
               COMPUTE INK-G = LIGHT * 1.02
               COMPUTE INK-B = LIGHT * 1.02
               PERFORM PAINT-SHAPE
               PERFORM CUT-WINDOWS
               PERFORM DRAW-HUB
           END-IF.

      * Through a window you see the wound tape, or nothing.
       CUT-WINDOWS.
           MOVE 999 TO DRAW-NEAR
           PERFORM VARYING N FROM 0 BY 1 UNTIL N > 2
               COMPUTE DRAW-A = SIDE-TURN + N * 2.0943951
               COMPUTE DRAW-B = FUNCTION SQRT(
                   (REAL-X - 27 * FUNCTION COS(DRAW-A)) ** 2
                 + (AT-Y - 54 - 27 * FUNCTION SIN(DRAW-A)) ** 2)
                 - 11.5
               COMPUTE DRAW-NEAR = FUNCTION MIN(DRAW-NEAR, DRAW-B)
           END-PERFORM
           MOVE DRAW-NEAR TO SHAPE-D
           IF ALONG < SIDE-PACK
      *        Windings catch the light as rings.
               COMPUTE LIGHT = 0.9 + 0.12 * FUNCTION SIN(ALONG * 4)
               COMPUTE INK-R = 0.36 * LIGHT
               COMPUTE INK-G = 0.19 * LIGHT
               COMPUTE INK-B = 0.10 * LIGHT
           ELSE
               MOVE 0.04 TO INK-R
               MOVE 0.10 TO INK-G
               MOVE 0.20 TO INK-B
           END-IF
           PERFORM PAINT-SHAPE.

       DRAW-HUB.
           COMPUTE SHAPE-D = ALONG - 11
           MOVE 0.16 TO INK-R
           MOVE 0.19 TO INK-G
           MOVE 0.24 TO INK-B
           PERFORM PAINT-SHAPE
      *    A mark on the hub, so you can see it turn.
           COMPUTE SHAPE-D = FUNCTION SQRT(
               (REAL-X - 7 * FUNCTION COS(SIDE-TURN + 1.047)) ** 2
             + (AT-Y - 54 - 7 * FUNCTION SIN(SIDE-TURN + 1.047)) ** 2)
             - 1.8
           MOVE 1.0 TO INK-R
           MOVE 0.62 TO INK-G
           MOVE 0.16 TO INK-B
           PERFORM PAINT-SHAPE.

      *----------------------------------------------------------------
      * The tape: reel, down the column and up again, across the head
      *----------------------------------------------------------------
       DRAW-TAPE-OFF-REEL.
           COMPUTE FROM-X = 82 + SIDE-PACK
           MOVE 54 TO FROM-Y
           COMPUTE GO-X = 122 - FROM-X
           MOVE 58 TO GO-Y
           PERFORM MEASURE-STRAIGHT
           SUBTRACT 1.3 FROM SHAPE-D
           PERFORM PAINT-TAPE.

       DRAW-LOOP.
           MOVE 99 TO TAPE-GAP
           IF SIDE-X < 94
               COMPUTE TAPE-GAP = FUNCTION ABS(AT-Y - 112)
           END-IF
           COMPUTE LOOP-END = 112 + FUNCTION MAX(0,
               SIDE-LOOP * 90 - 14)
           EVALUATE TRUE
               WHEN AT-Y > LOOP-END
                   COMPUTE SHAPE-D = FUNCTION ABS(14 - FUNCTION SQRT(
                       (SIDE-X - 108) ** 2 + (AT-Y - LOOP-END) ** 2))
               WHEN AT-Y > 112
                   COMPUTE SHAPE-D = FUNCTION ABS(14
                       - FUNCTION ABS(SIDE-X - 108))
               WHEN OTHER
                   MOVE 99 TO SHAPE-D
           END-EVALUATE
           COMPUTE SHAPE-D = FUNCTION MIN(TAPE-GAP, SHAPE-D) - 1.3
           PERFORM PAINT-TAPE
      *    Rollers where the tape turns into and out of the column.
           COMPUTE SHAPE-D = FUNCTION SQRT((FUNCTION ABS(SIDE-X - 108)
               - 18) ** 2 + (AT-Y - 109) ** 2) - 4
           MOVE 0.90 TO INK-R INK-G INK-B
           PERFORM PAINT-SHAPE.

       PAINT-TAPE.
           COMPUTE INK-R = 0.80 + 0.2 * ALARM
           COMPUTE INK-G = 0.50 - 0.2 * ALARM
           COMPUTE INK-B = 0.26 - 0.1 * ALARM
           PERFORM PAINT-SHAPE.

       MEASURE-STRAIGHT.
           COMPUTE ALONG = FUNCTION MAX(0, FUNCTION MIN(1,
               ((SIDE-X - FROM-X) * GO-X + (AT-Y - FROM-Y) * GO-Y)
               / (GO-X ** 2 + GO-Y ** 2)))
           COMPUTE SHAPE-D = FUNCTION SQRT(
               (SIDE-X - FROM-X - GO-X * ALONG) ** 2
             + (AT-Y - FROM-Y - GO-Y * ALONG) ** 2).

      * The read head, with a lamp that is lit while data goes by.
       DRAW-HEAD.
           MOVE 160 TO SHAPE-X
           MOVE 104 TO SHAPE-Y
           MOVE 40 TO SHAPE-W
           MOVE 15 TO SHAPE-H
           MOVE 3 TO SHAPE-R
           MOVE 0.82 TO INK-R
           MOVE 0.85 TO INK-G
           MOVE 0.87 TO INK-B
           PERFORM DRAW-BOX
           MOVE 102 TO SHAPE-Y
           MOVE 3 TO SHAPE-R
           MOVE 0.25 TO INK-R
           MOVE 0.10 TO INK-G
           MOVE 0.08 TO INK-B
           IF HEAD-NOW > 0 AND FRAME-KIND(11) > 0
               PERFORM CHOOSE-DATA-INK
           END-IF
           PERFORM DRAW-DISC
           IF HEAD-NOW > 0 AND FRAME-KIND(11) > 0
               COMPUTE INK-R = INK-R * 0.4
               COMPUTE INK-G = INK-G * 0.4
               COMPUTE INK-B = INK-B * 0.4
               MOVE 7 TO SHAPE-R
               PERFORM ADD-GLOW
           END-IF.

       CHOOSE-DATA-INK.
           IF FRAME-KIND(11) = 2
               MOVE 1.0 TO INK-R
               MOVE 0.42 TO INK-G
               MOVE 0.16 TO INK-B
           ELSE
               MOVE 0.45 TO INK-R
               MOVE 0.90 TO INK-G
               MOVE 1.0 TO INK-B
           END-IF.

      *----------------------------------------------------------------
      * Score, multiplier lamps, tapes left
      *----------------------------------------------------------------
       DRAW-COUNTERS.
           IF AT-X > 100 AND < 220 AND AT-Y > 122
               MOVE 160 TO SHAPE-X
               MOVE 163 TO SHAPE-Y
               MOVE 96 TO SHAPE-W
               MOVE 78 TO SHAPE-H
               MOVE 4 TO SHAPE-R
               MOVE 0.03 TO INK-R
               MOVE 0.07 TO INK-G
               MOVE 0.13 TO INK-B
               PERFORM DRAW-BOX
               MOVE 1.0 TO INK-R
               MOVE 0.80 TO INK-G
               MOVE 0.42 TO INK-B
               MOVE PANEL-SCORE TO DIGITS-IN
               MOVE 5 TO DIGITS-WIDE
               MOVE 123 TO SHAPE-X
               MOVE 131 TO SHAPE-Y
               MOVE 21 TO SHAPE-H
               PERFORM DRAW-NUMBER
               PERFORM DRAW-MULTIPLIER
               PERFORM DRAW-SPARES
           END-IF.

       DRAW-MULTIPLIER.
           PERFORM VARYING N FROM 1 BY 1 UNTIL N > 5
               COMPUTE SHAPE-X = 124 + N * 12
               MOVE 165 TO SHAPE-Y
               MOVE 9 TO SHAPE-W
               MOVE 6 TO SHAPE-H
               MOVE 1 TO SHAPE-R
               MOVE 0.08 TO INK-R
               MOVE 0.19 TO INK-G
               MOVE 0.18 TO INK-B
               IF N <= TIMES-UP
                   MOVE 0.30 TO INK-R
                   MOVE 0.95 TO INK-G
                   MOVE 0.55 TO INK-B
               END-IF
               PERFORM DRAW-BOX
           END-PERFORM.

       DRAW-SPARES.
           PERFORM VARYING N FROM 1 BY 1 UNTIL N > 3
               COMPUTE SHAPE-X = 120 + N * 20
               MOVE 186 TO SHAPE-Y
               MOVE 5 TO SHAPE-R
               MOVE 3.4 TO SHAPE-W
               MOVE 0.13 TO INK-R
               MOVE 0.17 TO INK-G
               MOVE 0.24 TO INK-B
               IF N <= TAPES-LEFT
                   MOVE 0.86 TO INK-R
                   MOVE 0.88 TO INK-G
                   MOVE 0.90 TO INK-B
               END-IF
               PERFORM DRAW-RING
           END-PERFORM.

      *----------------------------------------------------------------
      * The tape that is coming, moving left under the pointer
      *----------------------------------------------------------------
       DRAW-TAPE-AHEAD.
           COMPUTE ALONG = (AT-X + FRAME-PART / 100) / 8
           COMPUTE N = FUNCTION INTEGER(ALONG) + 1
           IF N > 40
               MOVE 40 TO N
           END-IF
           MOVE 160 TO SHAPE-X
           MOVE 224 TO SHAPE-Y
           MOVE 330 TO SHAPE-W
           MOVE 21 TO SHAPE-H
           MOVE 0 TO SHAPE-R
           MOVE 0.24 TO INK-R
           MOVE 0.13 TO INK-G
           MOVE 0.08 TO INK-B
           PERFORM DRAW-BOX
           IF FRAME-KIND(N) > 0 AND AT-Y > 215 AND < 233
               PERFORM DRAW-BITS
           END-IF
      *    The pointer: a frame round what the head is reading.
           MOVE 84 TO SHAPE-X
           MOVE 10 TO SHAPE-W
           MOVE 25 TO SHAPE-H
           MOVE 2 TO SHAPE-R
           PERFORM MEASURE-BOX
           COMPUTE SHAPE-D = FUNCTION ABS(SHAPE-D) - 0.9
           MOVE 0.96 TO INK-R INK-G INK-B
           PERFORM PAINT-SHAPE.

      * Nine tracks, two bits to a frame. Which are ones comes from
      * the frame's number, so a bit doesn't change as it goes by.
       DRAW-BITS.
           COMPUTE TRACK = FUNCTION INTEGER((AT-Y - 215) / 2)
           COMPUTE FRAME-NO = FUNCTION INTEGER(ALONG * 2)
               + (FRAMES-DONE + REEL-NO * 160) * 2
           COMPUTE BIT-DICE = FUNCTION SIN(
               FUNCTION MOD(FRAME-NO, 997) * 12.9898
               + TRACK * 78.233) * 437.585
           COMPUTE BIT-DICE = BIT-DICE - FUNCTION INTEGER(BIT-DICE)
           COMPUTE LIGHT = 0.42
           IF BIT-DICE > 0.45
               MOVE 1.0 TO LIGHT
           END-IF
           IF FRAME-KIND(N) = 2
               MOVE LIGHT TO INK-R
               COMPUTE INK-G = 0.42 * LIGHT
               COMPUTE INK-B = 0.16 * LIGHT
           ELSE
               COMPUTE INK-R = 0.45 * LIGHT
               COMPUTE INK-G = 0.90 * LIGHT
               MOVE LIGHT TO INK-B
           END-IF
           COMPUTE SHAPE-D = FUNCTION MAX(
               FUNCTION ABS(AT-Y - 216 - TRACK * 2) - 0.72,
               FUNCTION ABS((ALONG * 2 - FUNCTION INTEGER(ALONG * 2)
               - 0.5) * 4) - 1.5)
           PERFORM PAINT-SHAPE.

       DIM-WHEN-IDLE.
           IF NOT PHASE-PLAY
               COMPUTE OUT-R = OUT-R * 0.62
               COMPUTE OUT-G = OUT-G * 0.62
               COMPUTE OUT-B = OUT-B * 0.62
           END-IF.

       COPY JAMDRAW.
