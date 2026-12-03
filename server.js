import { fileURLToPath } from "node:url";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { registerAppResource, registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import { loadSkills } from "@modelcontextprotocol/server/ext/skills/node";
import { PORT, ALLOWED_HOSTS } from "./config.js";
import * as tools from "./tools/index.js";
import * as resources from "./resources/index.js";

// Skills over MCP (SEP-2640, experimental): every folder under ./skills with a SKILL.md
// is served as a skill (skill://<name>/SKILL.md). The catalog is built once at startup
// and attached to each per-request server instance below.
const skills = await loadSkills(fileURLToPath(new URL("./skills", import.meta.url)), {
    onWarning: ({ path, message }) => console.warn(`skills: ${path}: ${message}`),
});

function createMcpServer() {
    const server = new McpServer({
        name: "My MCP App Server",
        version: "0.0.1",
    });
    for (const toolFactory of Object.values(tools)) {
        const { name, config, callback } = toolFactory();
        registerAppTool(server, name, config, callback);
    }
    for (const resourceFactory of Object.values(resources)) {
        const { name, uri, config, callback } = resourceFactory();
        registerAppResource(server, name, uri, config, callback);
    }
    skills.attach(server);
    return server;
}

const app = createMcpExpressApp({
    host: "0.0.0.0",
    allowedHosts: ALLOWED_HOSTS,
});
app.use(cors());
app.all("/mcp", async (req, res) => {
    const server = createMcpServer();
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
        transport.close().catch(() => { });
        server.close().catch(() => { });
    });

    try {
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    } catch (error) {
        console.error("MCP error:", error);
        if (!res.headersSent) {
            res.status(500).json({
                jsonrpc: "2.0",
                error: {
                    code: -32603,
                    message: "Internal server error",
                },
                id: null,
            });
        }
    }
});

app.listen(PORT, (err) => {
    if (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
    console.log(`MCP server listening on http://localhost:${PORT}/mcp`);
});
