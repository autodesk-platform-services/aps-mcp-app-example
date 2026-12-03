---
name: inspect-design-elements
description: Answer questions about the elements in a design (counts, quantities, property values, outliers) and show the answer visually by selecting, isolating, or coloring the matching elements in the interactive viewer. Use for requests such as "how many doors are on level 2", "which walls are fire-rated", or "highlight all ducts larger than 300 mm".
---

# Inspect and highlight design elements

This skill combines the data tools (`get-design-hierarchy`, `get-design-properties`) with the viewer tools (`select`, `isolate`, `color`) that become available once `preview-design` is open. Element IDs are the same across all of them: the `objectid` values returned by the data tools are the `dbIds` the viewer tools expect.

If you don't have the design's `projectId`, `designId`, and `region` yet, use the `find-designs` skill first.

## Workflow

1. **Understand the structure** (optional) with `get-design-hierarchy`. Use it to find the categories (for example, _Doors_, _Walls_, _Ducts_) and their element IDs, especially for large designs where loading all properties would be slow.
2. **Get properties** with `get-design-properties`.
   - For a single element, or a branch of the hierarchy, pass its `objectId` to keep the response small.
   - Each element in `collection` has `objectid`, `name`, and `properties`, grouped by category such as _Identity Data_, _Constraints_, or _Dimensions_.
   - Property names depend on the authoring app. See [references/PROPERTIES.md](references/PROPERTIES.md) for common ones.
3. **Filter and compute** the answer yourself: count elements, sum lengths, areas, or volumes, find min and max values, or group by a property. Mention units, and say when values were missing or ambiguous.
4. **Show the result.** If the viewer isn't open yet, open it with `preview-design`, then:
   - `isolate` the matching elements so that only they are visible, or
   - `select` them to keep the context visible and zoom to them, or
   - `color` groups of elements to compare them, using one call per group with a distinct `#RRGGBB` color (for example, red for failing elements and green for passing ones).
   - Pass an empty `dbIds` array to the same tool to reset it before showing a different answer.
5. **Summarize** in a sentence or two, and offer a follow-up (for example, _Do you want me to color them by level?_).

## Tips

- Users can also select elements in the viewer themselves. Their selection (IDs, names, and key properties) is reported back to you, so questions such as _Tell me more about this element_ refer to that selection.
- Keep the `dbIds` lists you pass to the viewer tools focused. If thousands of elements match, isolating a category is usually more helpful than coloring each element.
- Don't guess property values. If a property you need isn't in the data, say so and suggest the closest one that is.
