      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * JAMSCR -- what a SCENE is told, and what it answers.           *
      * Component: copybooks. Spec: specs/implemented/jam-contract     *
      *================================================================*
      * SCREEN-W and SCREEN-H are real pixels, always 4 to 3. CLOCK is
      * seconds since the game was switched on.
       01  JAM-SCREEN.
           05  SCREEN-W                COMP-1.
           05  SCREEN-H                COMP-1.
           05  CLOCK                   COMP-1.
      * Which pixel this CALL is for. JAMDRAW turns it into AT-X, AT-Y.
       01  PIXEL.
           05  PIXEL-X                 COMP-1.
           05  PIXEL-Y                 COMP-1.
      * The answer: red, green and blue, each from 0 to 1.
       01  COLOR-OUT.
           05  OUT-R                   COMP-1.
           05  OUT-G                   COMP-1.
           05  OUT-B                   COMP-1.
