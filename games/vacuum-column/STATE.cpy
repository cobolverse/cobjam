      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * STATE -- the tape drive, as RULES leaves it and SCENE sees     *
      * it.                                                            *
      * Component: games. Spec: specs/implemented/vacuum-column        *
      *================================================================*
      * Lengths of tape are in hundredths of a unit, speeds are that
      * per tick, and L is the supply side, R the take-up side.
       01  DRIVE.
      *    How far each loop hangs down its column: 0 is taut and
      *    10000 is the bottom.
           05  LOOP-L                  PIC S9(6).
           05  LOOP-R                  PIC S9(6).
           05  REEL-L                  PIC S9(4).
           05  REEL-R                  PIC S9(4).
      *    Reel angles, in tenths of a degree.
           05  TURN-L                  PIC 9(4).
           05  TURN-R                  PIC 9(4).
           05  HEAD-NOW                PIC S9(4).
           05  HEAD-GOAL               PIC S9(4).
      *    Frames of this reel read so far, and how far into the next.
           05  FRAMES-DONE             PIC 9(4).
           05  FRAME-PART              PIC 9(4).
      *    What the tape writer was doing: frames left of a KIND.
           05  RUN-LEFT                PIC 9(3).
           05  RUN-KIND                PIC 9.
           05  REST-LEFT               PIC 9(3).
           05  TAPES-LEFT              PIC 9.
           05  REEL-NO                 PIC 9(3).
      *    Ticks both loops have been in the green, and what it earns.
           05  GREEN-TICKS             PIC 9(4).
           05  TIMES-UP                PIC 9.
      *    1 snapped and 2 spilled; add 2 for the right-hand column.
           05  FAULT                   PIC 9.
           05  FAULT-TICKS             PIC 9(3).
           05  DICE                    PIC 9(5).
      * The next 40 frames: 0 is a gap, 1 slow data, 2 fast data.
       01  TAPE-AHEAD.
           05  FRAME-KIND              PIC 9 OCCURS 40.
