# How do people predict, confirm and recover from actions?

[Other design questions](index.md)

## [12 · Doherty Threshold](https://rpdc.xiaohongshu.com/52-design-principles/doherty-threshold)

A prompt response helps people stay engaged with the action they just took.

- **Useful when** a tap appears to do nothing during a slow operation.
- **Try** showing a pending state immediately, preventing duplicate submissions and displaying success only after the server confirms it.
- **Watch for** fake progress and premature success. Measure actual latency on representative devices instead of imposing a universal threshold.

## [14 · Garbage in, garbage out](https://rpdc.xiaohongshu.com/52-design-principles/garbage-in-garbage-out)

The quality of the output depends on the quality and interpretation of the inputs.

- **Useful when** imports combine different units, locales or missing values.
- **Try** previewing source columns with sample rows and asking for a date interpretation only when the values are ambiguous.
- **Watch for** overzealous rejection. Preserve unusual valid entries and let people correct errors without retyping the rest.

## [23 · Confirmation](https://rpdc.xiaohongshu.com/52-design-principles/confirmation)

A deliberate second step can catch an expensive mistake before commitment.

- **Useful when** an action has serious, hard-to-reverse consequences.
- **Try** showing the actual recipients and attachment names in the product’s final send review with a specific action label.
- **Watch for** habituation. A reversible edit often benefits more from undo. This interface pattern grants no authority to act on a user's behalf.

## [27 · Mapping](https://rpdc.xiaohongshu.com/52-design-principles/mapping)

A control feels predictable when its position or movement corresponds to the thing it affects.

- **Useful when** a person adjusts several similar zones, channels or objects.
- **Try** arranging lighting controls in the same orientation as the stage plan and highlighting the affected zone on focus.
- **Watch for** different viewpoints. A performer facing the audience sees stage left differently from a technician in the house.

## [39 · Constraint](https://rpdc.xiaohongshu.com/52-design-principles/constraint)

Useful boundaries prevent invalid actions before they produce a failure.

- **Useful when** a selection depends on another value or available capacity.
- **Try** marking unavailable pickup dates on the calendar and explaining the next available window in text.
- **Watch for** legitimate exceptions and inaccessible disabled controls. Keep a discoverable explanation and an authorized exception route.

## [40 · Forgiveness](https://rpdc.xiaohongshu.com/52-design-principles/forgiveness)

A forgiving system makes mistakes recoverable and preserves effort.

- **Useful when** people work quickly or experiment with changes.
- **Try** retaining a deleted row's position, values and focus target so undo restores the working context.
- **Watch for** promises the system cannot keep. Verify that external effects can really be reversed before offering undo.

## [45 · Feedback Loop](https://rpdc.xiaohongshu.com/52-design-principles/feedback-loop)

A result that influences the next action can reinforce a behavior or stabilize it.

- **Useful when** someone needs to tune a setting over repeated attempts.
- **Try** showing measured audio levels beside input gain so each adjustment produces an intelligible response.
- **Watch for** delays and runaway reinforcement. A slow reading can provoke overcorrection, so show sampling time and settling behavior.
