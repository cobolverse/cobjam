      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * JAMINK -- the fields JAMDRAW's paragraphs work with. COPY it   *
      * in LOCAL-STORAGE.                                              *
      * Component: copybooks. Spec: specs/implemented/jam-contract     *
      *================================================================*
      * Every picture is 320 units wide and 240 high, 0 0 at top left.
       01  AT-X                        COMP-1.
       01  AT-Y                        COMP-1.
      * One real pixel, in units: how soft an edge should be.
       01  SOFT                        COMP-1.
      * Set these, then PERFORM DRAW-something.
       01  SHAPE.
           05  SHAPE-X                 COMP-1.
           05  SHAPE-Y                 COMP-1.
           05  SHAPE-W                 COMP-1.
           05  SHAPE-H                 COMP-1.
           05  SHAPE-R                 COMP-1.
       01  INK.
           05  INK-R                   COMP-1.
           05  INK-G                   COMP-1.
           05  INK-B                   COMP-1.
      * DRAW-NUMBER's number, and how many digits of it to show.
       01  DIGITS-IN                   PIC S9(9) COMP-5.
       01  DIGITS-WIDE                 PIC S9(9) COMP-5.
      * JAMDRAW's own. SHAPE-D is how far this pixel is outside the
      * shape (negative inside), and COVER how much of it is covered.
       01  SHAPE-D                     COMP-1.
       01  COVER                       COMP-1.
       01  DRAW-A                      COMP-1.
       01  DRAW-B                      COMP-1.
       01  DRAW-I                      PIC S9(9) COMP-5.
       01  DRAW-J                      PIC S9(9) COMP-5.
       01  DRAW-MASK                   PIC S9(9) COMP-5.
       01  DRAW-BIT                    PIC S9(9) COMP-5.
       01  DRAW-LEFT                   COMP-1.
       01  DRAW-NEAR                   COMP-1.
