# APS MCP App Example

Example MCP server for Autodesk Platform Services with support for [MCP Apps](https://modelcontextprotocol.github.io/ext-apps/api/index.html). It exposes tools for browsing projects and designs in Autodesk Construction Cloud, and a UI resource providing interactive preview of selected designs using APS Viewer.

https://github.com/user-attachments/assets/13b2bf54-9ff6-4ca5-a56c-227b4aed83ca

## Features

- Authentication using [Secure Service Account API](https://aps.autodesk.com/en/docs/ssa/v1/developers_guide/overview/)
- Support for UK+4 regions (automatically detected from ACC hubs)
- Designs viewed using the SVF2 format
- Viewer access tokens fetched (and refreshed when they expire) through an app-only `get-viewer-token` tool, with a fallback token included in the `preview-design` result for hosts that don't support calling server tools from the app
- Elements selected in the viewer (IDs, names, and key properties) reported back to the LLM for further discussions (e.g., _Tell me more about this element_)
- "Ask AI about this element" context menu item that sends a follow-up message to the chat
- App-side tools the LLM can call while the viewer is open: `select`, `isolate`, and `color`
- Viewer theme and styling synced with the host (light/dark theme, colors, fonts)
- Full screen and picture-in-picture toggles (when supported by the host)
- [Skills over MCP](https://ts.sdk.modelcontextprotocol.io/v2/servers/skills.html) (experimental) that teach the LLM how to combine the tools into workflows (see [Skills](#skills))

## Live demo

A live demo of this MCP server is running on https://aps-mcp-app-example.autodesk.io, with a preconfigured Secure Service Account with access to a couple of design files. Here's how to try it out:

- Get an MCP client that [supports MCP apps](https://modelcontextprotocol.io/docs/extensions/apps#client-support)
- Register the MCP server URL: `https://aps-mcp-app-example.autodesk.io/mcp`
- Start asking questions such as
  - _What projects do I have access to?_
  - _Are there any Revit designs?_
  - _Show me the HVAC design_

## What’s inside

- `server.js`: Express app with an MCP server using Streamable HTTP transport
- `auth.js`: Utils for authenticating the access to APS using Secure Service Accounts
- `config.js`: Collecting configuration inputs from environment variables
- `tools/`: MCP tools for APS projects/designs
- `resources/`: MCP resource for the viewer
- `skills/`: Agent skills served over MCP (one folder with a `SKILL.md` per skill)
- `ui/`: Viewer UI built into `dist/viewer.html` by Vite

## Skills

The server publishes [agent skills](https://ts.sdk.modelcontextprotocol.io/v2/servers/skills.html) using the experimental Skills over MCP extension (`io.modelcontextprotocol/skills`). Clients that support it can list them with `skills/list` and read their files (under `skill://` URIs) with `resources/read`:

- `find-designs` (`skill://find-designs/SKILL.md`): How to resolve a design mentioned by name to the project, design, and region IDs the other tools need, by browsing ACC accounts, projects, and folders.
- `inspect-design-elements` (`skill://inspect-design-elements/SKILL.md`): How to answer questions about design elements (counts, quantities, property values) and show the answer in the viewer using `select`, `isolate`, and `color`. Includes a reference file with common Revit, IFC, and Navisworks properties.

The catalog is built from the `skills/` folder at startup using `loadSkills`, and attached to every MCP server instance. To add a skill, create a `skills/<name>/SKILL.md` with `name` (matching the folder name) and `description` in its YAML frontmatter, and restart the server.

## Run locally

> You'll need a Secure Service Account and a private key. See our [Introducing Secure Service Accounts](https://aps.autodesk.com/blog/introducing-secure-service-accounts-ssa-now-public-beta) blog post for more details.

1. Install dependencies:
   `npm install`
2. Create a `.env` in the repo root:
   - `APS_CLIENT_ID`
   - `APS_CLIENT_SECRET`
   - `SSA_ID`
   - `SSA_KEY_ID`
   - `SSA_KEY_BASE64` (base64-encoded PEM private key)
   - Optional: `PORT` (default `3000`)
   - Optional: `PUBLIC_ENDPOINT_URL` (added to CSP allowlist)
3. Build the UI bundle:
   `npm run build`
4. Start the server:
   `npm start`

Server will listen at `http://localhost:3000/mcp`.
