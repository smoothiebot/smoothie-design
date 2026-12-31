# Data graphics

Write down the comparison the reader must make. Check the data definition, provenance, dates, units, denominator, aggregation, missing values and any filters first. Use clearly illustrative data for a mock. Avoid inventing a result to complete the composition.

- **Change over time** can use a line with actual time spacing. Leave missing periods visible. Annotate an event at the observation it affects without implying causation.
- **Magnitude** often benefits from a shared baseline and sorted bars. Start lengths at zero. If a tight difference matters, a labeled dot plot can show it honestly on a narrower scale.
- **Distribution** benefits from showing spread and outliers. Try raw points for small samples. Inspect bin boundaries before describing a cluster.
- **A working dashboard** may call for an aligned table with tabular numerals, sticky context and inline trends. Lead with exceptions when the operator needs to intervene. Put the corrective action beside the affected item.

Use real labels, direct annotations and redundant shape or text cues. Preserve units on narrow screens. Provide a summary and an accessible table or equivalent route to the underlying values. Make hover detail reachable with focus and touch. Clarify whether filters affect all views. Preserve selection across resize.

Recompute a representative value from source. Check zero, missing, extreme, negative, stale and filtered cases where possible. Compare tooltips, visible marks and exports. Test whether the intended comparison still works without color and at the final printed or projected size. See [information structure](principles/information.md) for alternatives.

## A worked comparison

The [seed exchange proof](../examples/seed-exchange.html) lets volunteers edit counts and print an A4 sheet. It sorts by need, gives the smallest count a headline, shows the total and turns each packet into one mark. Larger inventories switch to proportional bars. Try equal and zero values. Check labels after font substitution and compare the printed count with the accessible table. The illustration and lettering belong to this event.

## Show what the action would change

In an operational view the best next step can depend on what it would cost another person, place or item. Read across the alternatives before committing. Can the operator see which option puts something else at risk and by how much? A quiet consequence by the relevant action can prevent a mistake that a large alert reports too late. Keep an unresolved blocker separate from a computed conflict. Show assumptions or uncertainty when a forecast depends on them.

Try a reversible change under a filter. Verify the affected rows, selected item, availability and totals from a single source of truth. Repeat after reload. Undo should restore the facts and leave the operator oriented even when the row changes sections. In a read-only retrospective, historical outcomes may matter far more than speculative alternatives.

## A changing number

Keep one committed value. Derive the label, visual marks, accessible text and export from it. Format the whole number with the target locale. If animating individual digits helps track place value, use the formatter’s parts, anchor digits by their place relative to the decimal and let the sign, separators and unit keep their meaning. Expose the complete number once. Announce a meaningful change rather than every frame.

Try 999 → 1,000, −1 → 0, unknown → 0 and 00:59 → 01:00. Compare two locales and a second update before the first finishes. Keep the unit, baseline and neighboring controls steady. Prefer an immediate change where a passing value might be mistaken for a ruling, fare or destination. Check the still, reduced-motion and printed versions.
