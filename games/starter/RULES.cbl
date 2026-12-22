      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * RULES -- the starter game. The cabinet CALLs it 60 times a     *
      * second. Hit A when the punch head is over the lit column.      *
      * Component: games. Spec: specs/implemented/starter-game         *
      *================================================================*
       IDENTIFICATION DIVISION.
       PROGRAM-ID. RULES.
       DATA DIVISION.
       LOCAL-STORAGE SECTION.
       01  SPOT                        PIC S9(5).
       LINKAGE SECTION.
       COPY JAMCTL.
       COPY STATE.
       PROCEDURE DIVISION USING JAM-KEYS JAM-PANEL PUNCH CARD.
       MAIN-LINE.
           MOVE 0 TO PANEL-PITCH PANEL-BEEP
           IF PHASE-PLAY
               PERFORM PLAY-ONE-TICK
           ELSE
               PERFORM WAIT-FOR-START
           END-IF
           GOBACK.

      * Waiting stirs the dice, so no two games are the same.
       WAIT-FOR-START.
           PERFORM ROLL-DICE
           IF A-HIT
               SET PHASE-PLAY TO TRUE
               MOVE 0 TO PANEL-SCORE MISSES HEAD-AT
               MOVE 0 TO HIT-FLASH MISS-FLASH
               MOVE 3 TO HEAD-STEP
               PERFORM FEED-NEW-CARD
           END-IF.

       PLAY-ONE-TICK.
           PERFORM MOVE-HEAD
           PERFORM FADE-FLASHES
           IF A-HIT
               PERFORM PUNCH-CARD
           END-IF.

      * Back and forth: turn round at each end of the card.
       MOVE-HEAD.
           ADD HEAD-STEP TO HEAD-AT
           IF HEAD-AT > 399
               MOVE 399 TO HEAD-AT
               COMPUTE HEAD-STEP = 0 - HEAD-STEP
           END-IF
           IF HEAD-AT < 0
               MOVE 0 TO HEAD-AT
               COMPUTE HEAD-STEP = 0 - HEAD-STEP
           END-IF.

       FADE-FLASHES.
           IF HIT-FLASH > 0
               SUBTRACT 1 FROM HIT-FLASH
           END-IF
           IF MISS-FLASH > 0
               SUBTRACT 1 FROM MISS-FLASH
           END-IF.

       PUNCH-CARD.
           COMPUTE SPOT = HEAD-AT / 10 + 1
           IF SPOT = TARGET-COL
               PERFORM SCORE-A-HOLE
           ELSE
               PERFORM COUNT-A-MISS
           END-IF.

       SCORE-A-HOLE.
           MOVE 1 TO HOLE(SPOT)
           ADD 1 TO PANEL-SCORE
           MOVE 15 TO HIT-FLASH
           MOVE 880 TO PANEL-PITCH
           MOVE 60 TO PANEL-BEEP
           PERFORM SPEED-UP
           IF FUNCTION MOD(PANEL-SCORE, 40) = 0
               PERFORM FEED-NEW-CARD
           ELSE
               PERFORM PICK-TARGET
           END-IF.

      * One tenth of a column a tick faster, every fifth hole.
       SPEED-UP.
           IF FUNCTION MOD(PANEL-SCORE, 5) = 0
               AND HEAD-STEP > -9 AND < 9
               IF HEAD-STEP > 0
                   ADD 1 TO HEAD-STEP
               ELSE
                   SUBTRACT 1 FROM HEAD-STEP
               END-IF
           END-IF.

       COUNT-A-MISS.
           ADD 1 TO MISSES
           MOVE 30 TO MISS-FLASH
           MOVE 110 TO PANEL-PITCH
           MOVE 200 TO PANEL-BEEP
           IF MISSES = 3
               SET PHASE-OVER TO TRUE
           END-IF.

       FEED-NEW-CARD.
           PERFORM VARYING SPOT FROM 1 BY 1 UNTIL SPOT > 40
               MOVE 0 TO HOLE(SPOT)
           END-PERFORM
           PERFORM PICK-TARGET.

      * A random column, or the next one after it with no hole yet.
       PICK-TARGET.
           PERFORM ROLL-DICE
           COMPUTE TARGET-COL = FUNCTION MOD(DICE, 40) + 1
           PERFORM UNTIL HOLE(TARGET-COL) = 0
               COMPUTE TARGET-COL =
                   FUNCTION MOD(TARGET-COL, 40) + 1
           END-PERFORM.

       ROLL-DICE.
           COMPUTE DICE = FUNCTION MOD(DICE * 171 + 11213, 53125).
