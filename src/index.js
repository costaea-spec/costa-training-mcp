import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "Costa Training MCP",
    version: "1.0.0",
  });

  server.registerTool(
    "ping",
    {
      description: "Testa se o servidor MCP está funcionando.",
      inputSchema: {
        mensagem: z.string().optional(),
      },
    },
    async ({ mensagem }) => ({
      content: [
        {
          type: "text",
          text: mensagem
            ? `MCP funcionando. Mensagem recebida: ${mensagem}`
            : "MCP Costa Training funcionando.",
        },
      ],
    }),
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    return createMcpHandler(createServer)(request, env, ctx);
  },
};
