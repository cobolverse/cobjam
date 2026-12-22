      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * RULES -- Vacuum Column. The head pulls tape in fits and        *
      * starts; the reels are heavy and can't. Between them hang two   *
      * loops, and you run the motors that keep them hanging.          *
      * Component: games. Spec: specs/implemented/vacuum-column        *
      *================================================================*
       IDENTIFICATION DIVISION.
       PROGRAM-ID. RULES.
       DATA DIVISION.
       LOCAL-STORAGE SECTION.
       01  I                           PIC S9(5).
       01  PUSH                        PIC S9(5).
       LINKAGE SECTION.
       COPY JAMCTL.
       COPY STATE.
       PROCEDURE DIVISION USING JAM-KEYS JAM-PANEL DRIVE TAPE-AHEAD.
       MAIN-LINE.
           MOVE 0 TO PANEL-PITCH PANEL-BEEP
           EVALUATE TRUE
               WHEN NOT PHASE-PLAY
                   PERFORM WAIT-FOR-START
               WHEN FAULT-TICKS > 0
                   PERFORM THREAD-NEW-TAPE
               WHEN OTHER
                   PERFORM RUN-ONE-TICK
           END-EVALUATE
           GOBACK.

      *----------------------------------------------------------------
      * Starting, and starting again
      *----------------------------------------------------------------
       WAIT-FOR-START.
           PERFORM ROLL-DICE
           IF A-HIT
               SET PHASE-PLAY TO TRUE
               MOVE 0 TO PANEL-SCORE FAULT FAULT-TICKS
               MOVE 3 TO TAPES-LEFT
               MOVE 0 TO REEL-NO
               PERFORM MOUNT-REEL
           END-IF.

       MOUNT-REEL.
           ADD 1 TO REEL-NO
           MOVE 0 TO FRAMES-DONE FRAME-PART
           MOVE 0 TO RUN-KIND
           MOVE 14 TO RUN-LEFT
           PERFORM 40 TIMES
               PERFORM WIND-ONE-FRAME
           END-PERFORM
           PERFORM CENTRE-LOOPS
           MOVE 523 TO PANEL-PITCH
           MOVE 150 TO PANEL-BEEP.

       CENTRE-LOOPS.
           MOVE 5000 TO LOOP-L LOOP-R
           MOVE 0 TO REEL-L REEL-R HEAD-NOW HEAD-GOAL
           MOVE 0 TO GREEN-TICKS
           MOVE 1 TO TIMES-UP
           MOVE 60 TO REST-LEFT.

      * The picture shows what broke until this reaches zero.
       THREAD-NEW-TAPE.
           SUBTRACT 1 FROM FAULT-TICKS
           IF FAULT-TICKS = 0
               MOVE 0 TO FAULT
               PERFORM CENTRE-LOOPS
           END-IF.

      *----------------------------------------------------------------
      * The machine
      *----------------------------------------------------------------
       RUN-ONE-TICK.
           PERFORM DRIVE-REELS
           PERFORM DRIVE-HEAD
           PERFORM MOVE-TAPE
           PERFORM JUDGE-LOOPS
           PERFORM WARN-OPERATOR.

      * A motor pushes harder on a small reel than on a full one, so
      * the supply side gets livelier as the tape goes by, and the
      * take-up side gets lazier.
       DRIVE-REELS.
           COMPUTE PUSH = 3 + FRAMES-DONE / 40
           IF LEFT-HELD
               ADD PUSH TO REEL-L
           ELSE
               SUBTRACT 5 FROM REEL-L
           END-IF
           COMPUTE PUSH = 7 - FRAMES-DONE / 40
           IF RIGHT-HELD
               ADD PUSH TO REEL-R
           ELSE
               SUBTRACT 5 FROM REEL-R
           END-IF
           COMPUTE REEL-L = FUNCTION MAX(0, FUNCTION MIN(150, REEL-L))
           COMPUTE REEL-R = FUNCTION MAX(0, FUNCTION MIN(150, REEL-R))
           COMPUTE TURN-L = FUNCTION MOD(TURN-L + REEL-L / 2, 3600)
           COMPUTE TURN-R = FUNCTION MOD(TURN-R + REEL-R / 2, 3600).

      * The head has almost no weight, so it reaches any speed in a
      * few ticks. In a gap it stops and waits for the next request.
       DRIVE-HEAD.
           IF REST-LEFT > 0
               SUBTRACT 1 FROM REST-LEFT
               MOVE 0 TO HEAD-GOAL
           ELSE
               PERFORM CHOOSE-HEAD-SPEED
           END-IF
           IF HEAD-NOW < HEAD-GOAL
               COMPUTE HEAD-NOW =
                   FUNCTION MIN(HEAD-GOAL, HEAD-NOW + 9)
           ELSE
               COMPUTE HEAD-NOW =
                   FUNCTION MAX(HEAD-GOAL, HEAD-NOW - 9)
           END-IF.

      * Every reel is 4 faster than the one before, up to the tenth.
       CHOOSE-HEAD-SPEED.
           COMPUTE HEAD-GOAL = 34 + 4 * FUNCTION MIN(REEL-NO, 10)
           IF FRAME-KIND(11) = 2
               COMPUTE HEAD-GOAL = HEAD-GOAL * 2
           END-IF.

       MOVE-TAPE.
           COMPUTE LOOP-L = LOOP-L + REEL-L - HEAD-NOW
           COMPUTE LOOP-R = LOOP-R + HEAD-NOW - REEL-R
           ADD HEAD-NOW TO FRAME-PART
           IF FRAME-PART >= 800
               SUBTRACT 800 FROM FRAME-PART
               PERFORM READ-ONE-FRAME
           END-IF.

      * The head is over frame 11: the ten before it have been read.
       READ-ONE-FRAME.
           COMPUTE PANEL-SCORE = PANEL-SCORE
               + FRAME-KIND(11) * TIMES-UP
           IF FRAME-KIND(11) > 0 AND FRAME-KIND(12) = 0
               PERFORM STOP-IN-GAP
           END-IF
           ADD 1 TO FRAMES-DONE
           PERFORM WIND-ONE-FRAME
           IF FRAMES-DONE = 160
               ADD 50 TO PANEL-SCORE
               PERFORM MOUNT-REEL
           END-IF.

       STOP-IN-GAP.
           PERFORM ROLL-DICE
           COMPUTE REST-LEFT = 20 + FUNCTION MOD(DICE, 50).

      * Shift the tape along and write one more frame at its far end.
       WIND-ONE-FRAME.
           PERFORM VARYING I FROM 1 BY 1 UNTIL I > 39
               MOVE FRAME-KIND(I + 1) TO FRAME-KIND(I)
           END-PERFORM
           IF RUN-LEFT = 0
               PERFORM START-NEW-RUN
           END-IF
           MOVE RUN-KIND TO FRAME-KIND(40)
           SUBTRACT 1 FROM RUN-LEFT.

      * Gaps are 3 frames. Blocks are 5 to 16, one in three fast.
       START-NEW-RUN.
           PERFORM ROLL-DICE
           IF RUN-KIND > 0
               MOVE 0 TO RUN-KIND
               MOVE 3 TO RUN-LEFT
           ELSE
               COMPUTE RUN-LEFT = 5 + FUNCTION MOD(DICE, 12)
               PERFORM ROLL-DICE
               MOVE 1 TO RUN-KIND
               IF FUNCTION MOD(DICE, 3) = 0
                   MOVE 2 TO RUN-KIND
               END-IF
           END-IF.

      *----------------------------------------------------------------
      * What it means for you
      *----------------------------------------------------------------
      * Three seconds with both loops in the green, 3000 to 7000, is
      * worth another multiple of the score, up to 5.
       JUDGE-LOOPS.
           IF LOOP-L >= 3000 AND <= 7000
               AND LOOP-R >= 3000 AND <= 7000
               IF GREEN-TICKS < 720
                   ADD 1 TO GREEN-TICKS
               END-IF
           ELSE
               MOVE 0 TO GREEN-TICKS
           END-IF
           COMPUTE TIMES-UP = 1 + GREEN-TICKS / 180
           EVALUATE TRUE
               WHEN LOOP-L <= 0
                   MOVE 1 TO FAULT
               WHEN LOOP-L >= 10000
                   MOVE 2 TO FAULT
               WHEN LOOP-R <= 0
                   MOVE 3 TO FAULT
               WHEN LOOP-R >= 10000
                   MOVE 4 TO FAULT
           END-EVALUATE
           IF FAULT > 0
               PERFORM LOSE-A-TAPE
           END-IF.

       LOSE-A-TAPE.
           COMPUTE LOOP-L = FUNCTION MAX(0, FUNCTION MIN(10000,
               LOOP-L))
           COMPUTE LOOP-R = FUNCTION MAX(0, FUNCTION MIN(10000,
               LOOP-R))
           SUBTRACT 1 FROM TAPES-LEFT
           MOVE 90 TO FAULT-TICKS
           MOVE 98 TO PANEL-PITCH
           MOVE 500 TO PANEL-BEEP
           IF TAPES-LEFT = 0
               SET PHASE-OVER TO TRUE
           END-IF.

      * A high chirp when a loop is nearly taut, a low one when it is
      * nearly on the floor.
       WARN-OPERATOR.
           COMPUTE I = FUNCTION MOD(FRAME-PART, 400)
           IF FAULT = 0 AND I < HEAD-NOW
               EVALUATE TRUE
                   WHEN LOOP-L < 1800 OR LOOP-R < 1800
                       MOVE 988 TO PANEL-PITCH
                       MOVE 40 TO PANEL-BEEP
                   WHEN LOOP-L > 8200 OR LOOP-R > 8200
                       MOVE 247 TO PANEL-PITCH
                       MOVE 40 TO PANEL-BEEP
               END-EVALUATE
           END-IF.

       ROLL-DICE.
           COMPUTE DICE = FUNCTION MOD(DICE * 171 + 11213, 53125).
