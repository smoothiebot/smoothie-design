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
