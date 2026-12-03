# Common design properties

Property names and groups come from the authoring app, so they vary by file type. Use these as starting points, and check the actual data before relying on them.

## Revit (`.rvt`)

| Group | Property | Notes |
| --- | --- | --- |
| `__category__` | `Category` | Revit category, for example `Revit Doors`, `Revit Walls`, `Revit Ducts` |
| Identity Data | `Type Name`, `Mark`, `Comments` | `Mark` is often used as an element tag |
| Constraints | `Level`, `Base Constraint`, `Reference Level` | Which property holds the level depends on the category |
| Dimensions | `Length`, `Area`, `Volume`, `Width`, `Height`, `Thickness` | Values include units, for example `3.200 m` |
| Phasing | `Phase Created`, `Phase Demolished` | Useful for new vs. existing work |
| Other | `Fire Rating` | Usually found under Identity Data or Other, depending on the template |

## IFC (`.ifc`)

| Group | Property | Notes |
| --- | --- | --- |
| Item | `Type`, `Name` | IFC entity, for example `IfcDoor`, `IfcWall`, `IfcBeam` |
| Pset_*Common | `IsExternal`, `LoadBearing`, `FireRating` | Standard IFC property sets |
| BaseQuantities / Qto_* | `NetVolume`, `NetArea`, `Length` | Quantities, if the exporter included them |

## Navisworks (`.nwd`, `.nwc`)

Properties are grouped by their source app (for example, _Element_ for Revit content or _Item_ for generic content). Look for the same names as in the native format.

## Parsing tips

- Numeric values often come as strings with units (`"2.400 m"`, `"85 mm"`). Parse the number and keep the unit for the answer.
- Mixed units within one design are rare but possible. Normalize them before summing.
- Elements without geometry (for example, types, groups, or rooms) also show up in the collection. Exclude them from counts unless the user asks for them.
