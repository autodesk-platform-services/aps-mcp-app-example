---
name: find-designs
description: Locate designs (Revit, IFC, DWG, NWD, and other files) in Autodesk Construction Cloud projects by browsing accounts, projects, and folders. Use when the user asks which designs they have, wants to find a design by name or file type, or names a design without giving its IDs.
---

# Find designs in Autodesk Construction Cloud

Every design tool on this server (`get-design-hierarchy`, `get-design-properties`, `preview-design`) needs a `projectId`, a `designId`, and ideally a `region`. Users rarely know these IDs, so resolve them by browsing first.

## Workflow

1. **List accounts and projects** with `get-projects`. Each project comes with its `id` and `region`. Remember the account `id` too: `get-project-contents` needs it.
   - If the user named a project, match it by name (case-insensitive, partial matches are fine). If several projects match, ask which one they mean.
   - If they didn't name one and there are only a few projects, search them all. Otherwise ask.
2. **List top-level folders** with `get-project-contents`, passing `accountId` and `projectId` but no `folderId`.
   - Designs usually live under **Project Files**. Start there unless the user points elsewhere.
3. **Browse folders** by calling `get-project-contents` again with `folderId` set to a folder's `id`.
   - Entries with `type: "folders"` are subfolders. Entries with `type: "items"` are files.
   - Go breadth-first, and only into folders whose names look relevant (for example, _Architecture_, _MEP_, _Models_, _Coordination_). Don't crawl the whole project if one or two levels answer the question.
4. **Pick the design.** An item's `id` (a `urn:adsk.wipprod:dm.lineage:...` URN) is the `designId` for the design tools. Its name extension tells you the file type:
   - `.rvt`: Revit
   - `.ifc`: IFC
   - `.dwg`: AutoCAD
   - `.nwd`/`.nwc`: Navisworks
   - `.f3d`/`.iam`/`.ipt`/`.step`: Fusion or Inventor mechanical designs
5. **Hand off** to the next tool with the `projectId`, `designId`, and the project's `region`. Always pass `region` for projects outside the US, or the design tools will query the wrong data center.

## Tips

- Present findings as a short list with the design name, its folder path, and its project. Don't show raw URNs unless the user asks for them.
- Keep the IDs you discover in mind for the rest of the conversation, so follow-up questions about the same design don't need another search.
- If an item can't be previewed or its properties aren't available, it may not be translated for viewing yet (for example, a PDF or an image). Say so instead of retrying.
