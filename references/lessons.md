# Project lessons

Keep transferable observations here. Use a short heading with the situation, what changed, evidence and the limits of the finding. Omit private names, data and client material.

## A valid video can still lose a layer

In the orbital drawing sample, both encodings matched duration and frame counts. The moving pen was visible, but its trail disappeared. The SVG strokes were children of a path, which cannot display nested strokes. Moving them into a group restored the curve. Inspecting decoded frames around the cycle revealed the problem and confirmed the repair. This check covers visible strokes in this scene. Other animations need checks for their own important states.

## Verify the consequence of a control

In a local save-and-reload trial, an early return broke the save action while leaving the controls and labels intact. Checking the saved count caught it immediately. Checking after reload distinguished durable storage from a cosmetic toggle. Text in a hidden child once satisfied a substring check, so test rendered text in the relevant region. Use a value or attribute assertion when the actual state lives there. Use disposable data for mutations.

## A shared idea can make sense

Two independent designs for the same physical inventory both put the objects in a horizontal row. The hierarchy differed. One led with the material, the other with the location code. Choose the primary label by watching how someone finds an item. When an unrelated task repeats the row, test a change to the reading order or decision first. Changing the accent color alone will leave the layout intact.

## Evidence needs room to finish an argument

In a short presentation comparison an illustration was memorable but competed with the terms of the final decision. A shared scale made a related comparison easier to see when the page was small. Inspect the smallest consequential label and ask what the reader can decide from that page alone. Keep the illustration if it is the evidence, as in a folding instruction.

## Check an outcome from the other side

In a two-party interaction, a large identical confirmation appeared for either recipient. The smaller label was correct, yet the two resulting states were easy to confuse. Compare them with sound off and before reading the fine print. Put the recipient next to the change. If a single person owns every result, there may be no ambiguity to resolve.

## Check the neighbors of changing copy

In a three-option dispatch trial, a more informative preview displaced Cancel in every tested layout. On a phone the explanation wrapped. At a desk the newly enabled primary action became wider. The assignment, reload and undo tests still passed. Keep the action row stable across states, allow for the longest plausible explanation and check the neighboring button before and after a selection. Look for DOM replacement as well as movement. A deliberate navigation or a transition into a full editor may legitimately move the controls.
