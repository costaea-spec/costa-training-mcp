import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "Costa Training MCP",
    version: "1.1.0",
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

  server.registerTool(
    "listar_atividades",
    {
      description:
        "Lista as atividades recentes do Strava do Costa, incluindo esporte, data, distância, tempo, elevação e frequência cardíaca quando disponível.",
      inputSchema: {
        quantidade: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Quantidade de atividades a retornar, de 1 a 10."),
      },
    },
    async ({ quantidade = 10 }) => {
      const response = await fetch(
        "https://costa-training-mcp.costa-ea.workers.dev/"
      );

      if (!response.ok) {
        return {
          content: [
            {
              type: "text",
              text: `Erro ao consultar o Strava: HTTP ${response.status}`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();

      if (!data.ok || !Array.isArray(data.atividades)) {
        return {
          content: [
            {
              type: "text",
              text: `Resposta inesperada do servidor Strava: ${JSON.stringify(data)}`,
            },
          ],
          isError: true,
        };
      }

      const atividades = data.atividades.slice(0, quantidade);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                total: atividades.length,
                atividades,
              },
              null,
              2
            ),
          },
        ],
      };
    },
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    return createMcpHandler(createServer)(request, env, ctx);
  },
};
