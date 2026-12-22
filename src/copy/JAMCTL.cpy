      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * JAMCTL -- what goes between the cabinet and your RULES.        *
      * Component: copybooks. Spec: specs/implemented/jam-contract     *
      *================================================================*
      * The cabinet fills JAM-KEYS before every CALL. 0 is up, 2 is
      * the tick a key goes down, 1 is every tick after that.
       01  JAM-KEYS.
           05  KEY-LEFT                PIC 9.
               88  LEFT-HELD               VALUE 1 THRU 2.
               88  LEFT-HIT                VALUE 2.
           05  KEY-RIGHT               PIC 9.
               88  RIGHT-HELD              VALUE 1 THRU 2.
               88  RIGHT-HIT               VALUE 2.
           05  KEY-UP                  PIC 9.
               88  UP-HELD                 VALUE 1 THRU 2.
               88  UP-HIT                  VALUE 2.
           05  KEY-DOWN                PIC 9.
               88  DOWN-HELD               VALUE 1 THRU 2.
               88  DOWN-HIT                VALUE 2.
           05  KEY-A                   PIC 9.
               88  A-HELD                  VALUE 1 THRU 2.
               88  A-HIT                   VALUE 2.
           05  KEY-B                   PIC 9.
               88  B-HELD                  VALUE 1 THRU 2.
               88  B-HIT                   VALUE 2.
      * You fill JAM-PANEL. The cabinet shows the phase and the score,
      * and plays PANEL-PITCH (hertz) for PANEL-BEEP milliseconds in
      * any tick where PANEL-BEEP is not zero.
       01  JAM-PANEL.
           05  PANEL-PHASE             PIC 9.
               88  PHASE-READY             VALUE 0.
               88  PHASE-PLAY              VALUE 1.
               88  PHASE-OVER              VALUE 2.
           05  PANEL-SCORE             PIC 9(7).
           05  PANEL-PITCH             PIC 9(5).
           05  PANEL-BEEP              PIC 9(5).
