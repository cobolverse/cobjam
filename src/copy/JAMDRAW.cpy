      *================================================================*
      * SPDX-License-Identifier: MIT                                   *
      * JAMDRAW -- paragraphs for drawing. COPY it at the very end of  *
      * a SCENE. What you don't PERFORM costs nothing.                 *
      * Component: copybooks. Spec: specs/implemented/jam-contract     *
      *================================================================*
      * Always first: where is this pixel?
       FIND-SPOT.
           COMPUTE AT-X = PIXEL-X * 320 / SCREEN-W
           COMPUTE AT-Y = 240 - PIXEL-Y * 240 / SCREEN-H
           COMPUTE SOFT = 320 / SCREEN-W.

      * A disc: SHAPE-X, SHAPE-Y is the middle, SHAPE-R the radius.
       DRAW-DISC.
           PERFORM MEASURE-DISC
           PERFORM PAINT-SHAPE.

      * A ring SHAPE-W wide, centred on the radius SHAPE-R.
       DRAW-RING.
           PERFORM MEASURE-DISC
           COMPUTE SHAPE-D = FUNCTION ABS(SHAPE-D) - SHAPE-W / 2
           PERFORM PAINT-SHAPE.

      * A box around the middle SHAPE-X, SHAPE-Y, SHAPE-W wide and
      * SHAPE-H high. SHAPE-R rounds its corners.
       DRAW-BOX.
           PERFORM MEASURE-BOX
           PERFORM PAINT-SHAPE.

      * Light around whatever was measured last, SHAPE-R units wide.
       ADD-GLOW.
           COMPUTE COVER = FUNCTION EXP(0 -
               FUNCTION MAX(SHAPE-D, 0) / SHAPE-R)
           COMPUTE OUT-R = OUT-R + INK-R * COVER
           COMPUTE OUT-G = OUT-G + INK-G * COVER
           COMPUTE OUT-B = OUT-B + INK-B * COVER.

      * DIGITS-IN as DIGITS-WIDE seven-segment digits. SHAPE-X and
      * SHAPE-Y are the top left corner and SHAPE-H is the height.
       DRAW-NUMBER.
           MOVE 999 TO DRAW-NEAR
           COMPUTE DRAW-A = SHAPE-H * 0.72
           COMPUTE DRAW-I = FUNCTION INTEGER(
               (AT-X - SHAPE-X) / DRAW-A)
           IF DRAW-I >= 0 AND DRAW-I < DIGITS-WIDE
               PERFORM PICK-DIGIT
               PERFORM MEASURE-DIGIT
           END-IF
           MOVE DRAW-NEAR TO SHAPE-D
           PERFORM PAINT-SHAPE.

       MEASURE-DISC.
           COMPUTE SHAPE-D = FUNCTION SQRT((AT-X - SHAPE-X) ** 2
               + (AT-Y - SHAPE-Y) ** 2) - SHAPE-R.

       MEASURE-BOX.
           COMPUTE DRAW-A = FUNCTION ABS(AT-X - SHAPE-X)
               - SHAPE-W / 2 + SHAPE-R
           COMPUTE DRAW-B = FUNCTION ABS(AT-Y - SHAPE-Y)
               - SHAPE-H / 2 + SHAPE-R
           COMPUTE SHAPE-D = FUNCTION SQRT(
                 FUNCTION MAX(DRAW-A, 0) ** 2
               + FUNCTION MAX(DRAW-B, 0) ** 2)
               + FUNCTION MIN(FUNCTION MAX(DRAW-A, DRAW-B), 0)
               - SHAPE-R.

      * Mix INK into the answer, by how much of the pixel is inside.
       PAINT-SHAPE.
           COMPUTE COVER = FUNCTION MAX(0, FUNCTION MIN(1,
               0.5 - SHAPE-D / SOFT))
           COMPUTE OUT-R = OUT-R + (INK-R - OUT-R) * COVER
           COMPUTE OUT-G = OUT-G + (INK-G - OUT-G) * COVER
           COMPUTE OUT-B = OUT-B + (INK-B - OUT-B) * COVER.

      * The digit in cell DRAW-I, then which segments it lights: top
      * is 1, then 2 4 8 16 32 clockwise, and 64 is the middle.
       PICK-DIGIT.
           MOVE DIGITS-IN TO DRAW-J
           PERFORM VARYING DRAW-MASK FROM DIGITS-WIDE BY -1
                   UNTIL DRAW-MASK <= DRAW-I + 1
               COMPUTE DRAW-J = DRAW-J / 10
           END-PERFORM
           COMPUTE DRAW-J = FUNCTION MOD(DRAW-J, 10)
           EVALUATE DRAW-J
               WHEN 0 MOVE 63 TO DRAW-MASK
               WHEN 1 MOVE 6 TO DRAW-MASK
               WHEN 2 MOVE 91 TO DRAW-MASK
               WHEN 3 MOVE 79 TO DRAW-MASK
               WHEN 4 MOVE 102 TO DRAW-MASK
               WHEN 5 MOVE 109 TO DRAW-MASK
               WHEN 6 MOVE 125 TO DRAW-MASK
               WHEN 7 MOVE 7 TO DRAW-MASK
               WHEN 8 MOVE 127 TO DRAW-MASK
               WHEN OTHER MOVE 111 TO DRAW-MASK
           END-EVALUATE.

      * Distance to the nearest lit segment. DRAW-A and DRAW-B are the
      * place inside the digit, with its half width 0.25, height 1.
       MEASURE-DIGIT.
           COMPUTE DRAW-A = (AT-X - SHAPE-X) / SHAPE-H
               - DRAW-I * 0.72 - 0.32
           COMPUTE DRAW-B = (AT-Y - SHAPE-Y) / SHAPE-H - 0.5
           PERFORM VARYING DRAW-I FROM 1 BY 1 UNTIL DRAW-I > 7
               COMPUTE DRAW-BIT = FUNCTION MOD(DRAW-MASK, 2)
               COMPUTE DRAW-MASK = DRAW-MASK / 2
               IF DRAW-BIT = 1
                   PERFORM MEASURE-SEGMENT
                   COMPUTE DRAW-LEFT = (DRAW-LEFT - 0.055) * SHAPE-H
                   COMPUTE DRAW-NEAR = FUNCTION MIN(DRAW-NEAR,
                       DRAW-LEFT)
               END-IF
           END-PERFORM.

       MEASURE-SEGMENT.
           EVALUATE DRAW-I
               WHEN 1
                   MOVE DRAW-A TO DRAW-LEFT
                   COMPUTE COVER = DRAW-B + 0.44
               WHEN 4
                   MOVE DRAW-A TO DRAW-LEFT
                   COMPUTE COVER = DRAW-B - 0.44
               WHEN 7
                   MOVE DRAW-A TO DRAW-LEFT
                   MOVE DRAW-B TO COVER
               WHEN 2
                   COMPUTE DRAW-LEFT = DRAW-B + 0.22
                   COMPUTE COVER = DRAW-A - 0.24
               WHEN 3
                   COMPUTE DRAW-LEFT = DRAW-B - 0.22
                   COMPUTE COVER = DRAW-A - 0.24
               WHEN 5
                   COMPUTE DRAW-LEFT = DRAW-B - 0.22
                   COMPUTE COVER = DRAW-A + 0.24
               WHEN OTHER
                   COMPUTE DRAW-LEFT = DRAW-B + 0.22
                   COMPUTE COVER = DRAW-A + 0.24
           END-EVALUATE
           COMPUTE DRAW-LEFT = FUNCTION SQRT(COVER ** 2
               + FUNCTION MAX(FUNCTION ABS(DRAW-LEFT) - 0.15,
                              0.0) ** 2).
