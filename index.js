#!/usr/bin/env node
/**
 * Smoke AI MCP Server by Weedcommerce
 * Cannabis intelligence for Model Context Protocol clients.
 *
 * 17 tools. 9,500+ strains. Live dispensary menus.
 * https://smokeai.chat | austin@weedcommerce.co
 *
 * For adults 21+ only. Informational purposes only — not medical advice.
 */

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

const MCP_TOOLS_ENDPOINT =
  process.env.SMOKE_AI_MCP_ENDPOINT || "https://smokeai.chat/api/mcp/tools/call";
const REQUEST_TIMEOUT_MS = Number(process.env.SMOKE_AI_MCP_TIMEOUT_MS) || 30000;

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true
};

function errorResult(text) {
  return {
    isError: true,
    content: [{ type: "text", text }]
  };
}

function formatBackendDetails(data, raw) {
  if (!data) return raw || "empty response";
  if (typeof data === "string") return data;
  if (data.error?.message) return data.error.message;
  if (data.message) {
    return data.details ? `${data.message} (${data.details})` : data.message;
  }
  if (data.details) return String(data.details);
  try {
    return JSON.stringify(data);
  } catch {
    return raw || "unreadable error payload";
  }
}

async function callSmokeAI(toolName, args) {
  const payload = {
    name: toolName,
    arguments: args && typeof args === "object" ? args : {}
  };

  let response;
  try {
    response = await fetch(MCP_TOOLS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch (err) {
    const reason = err && err.name === "TimeoutError"
      ? `timed out after ${REQUEST_TIMEOUT_MS}ms`
      : (err && err.message) || "network error";
    return errorResult(`Smoke AI request failed for ${toolName}: ${reason}`);
  }

  const raw = await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    return errorResult(
      `Smoke AI backend returned HTTP ${response.status} for ${toolName}: ${formatBackendDetails(data, raw)}`
    );
  }

  if (!data) {
    return errorResult(
      `Smoke AI backend returned a non-JSON response for ${toolName}: ${raw || "empty body"}`
    );
  }

  if (data.error) {
    return errorResult(
      `Smoke AI backend error for ${toolName}: ${formatBackendDetails(data, raw)}`
    );
  }

  if (data.result && Array.isArray(data.result.content)) {
    return data.result;
  }

  if (Array.isArray(data.content)) {
    return data;
  }

  const text =
    data.result?.content?.[0]?.text ||
    (typeof data.result === "string" ? data.result : JSON.stringify(data.result ?? data));

  return { content: [{ type: "text", text }] };
}

const server = new McpServer({
  name: "smoke-ai",
  version: "1.1.0",
  description:
    "Cannabis intelligence MCP server by Weedcommerce. 17 tools covering strains, dispensaries, products, terpenes, cultivation, and compliance. 9,500+ real strains. Live dispensary menus. For adults 21+ only. Informational purposes only — not medical advice."
});

function registerProxyTool(name, description, inputSchema) {
  server.registerTool(
    name,
    {
      description,
      inputSchema,
      annotations: READ_ONLY
    },
    async (args) => callSmokeAI(name, args)
  );
}

const strainType = z.enum(["indica", "sativa", "hybrid"]);
const productCategory = z.enum([
  "flower",
  "edibles",
  "concentrates",
  "vapes",
  "topicals",
  "pre-rolls",
  "tinctures"
]);

// ─── STRAIN TOOLS ────────────────────────────────────────────────────────────

registerProxyTool(
  "search_strains",
  "Search 9,500+ verified cannabis strains. Filter by type (indica/sativa/hybrid), commonly reported effects, flavors, terpenes, and THC/CBD content. Returns lab-tested cannabinoid and terpene profiles where available.",
  {
    query: z.string().optional().describe("Strain name or keyword"),
    type: strainType.optional().describe("Strain type"),
    effects: z.array(z.string()).optional().describe("Desired effects (e.g. relaxed, creative, focused)"),
    flavors: z.array(z.string()).optional().describe("Flavor profiles (e.g. citrus, earthy, berry, pine)"),
    ailments: z
      .array(z.string())
      .optional()
      .describe("Commonly reported concerns to filter by (informational only)"),
    terpenes: z.array(z.string()).optional().describe("Terpene names (e.g. myrcene, limonene, pinene)"),
    thcMin: z.number().optional().describe("Minimum THC percentage (0-35)"),
    thcMax: z.number().optional().describe("Maximum THC percentage (0-35)"),
    cbdMin: z.number().optional().describe("Minimum CBD percentage"),
    cbdMax: z.number().optional().describe("Maximum CBD percentage"),
    limit: z.number().int().max(100).optional().describe("Results to return (default 20, max 100)"),
    offset: z.number().int().optional().describe("Pagination offset (default 0)")
  }
);

registerProxyTool(
  "get_strain_details",
  "Get full details for a specific cannabis strain by ID: genetics, lineage, breeder, lab-tested THC/CBD, full terpene profile, commonly reported effects, and growing data.",
  {
    id: z.number().int().describe("Strain ID from search_strains")
  }
);

registerProxyTool(
  "get_strain_recommendations",
  "Personalized strain recommendations based on desired effects, commonly reported concerns, experience level, and preferences. Beginner-safe filtering available.",
  {
    condition: z
      .string()
      .describe("Desired outcome or commonly reported concern (e.g. 'sleep support', 'creative focus')"),
    preferredType: strainType.optional().describe("Preferred strain type"),
    experienceLevel: z
      .enum(["beginner", "intermediate", "expert"])
      .optional()
      .describe("Consumer experience level (beginner caps THC at 20%)"),
    avoidEffects: z.array(z.string()).optional().describe("Effects to avoid (e.g. sleepy, racy)"),
    limit: z.number().int().max(10).optional().describe("Recommendations to return (default 5, max 10)")
  }
);

registerProxyTool(
  "strain_compare",
  "Compare two cannabis strains side-by-side: genetics, THC/CBD, terpene profiles, commonly reported effects, flavors, and growing characteristics.",
  {
    strain1: z.string().describe("First strain name (e.g. 'OG Kush')"),
    strain2: z.string().describe("Second strain name (e.g. 'Blue Dream')")
  }
);

registerProxyTool(
  "effect_matcher",
  "Select desired effects and get matched strains from the 9,500+ database. Combine multiple effects (e.g. relaxed + creative + focused). Returns strains ranked by match quality.",
  {
    effects: z.array(z.string()).describe("Desired effects to match"),
    type: strainType.optional().describe("Preferred strain type"),
    limit: z.number().int().max(50).optional().describe("Number of matches to return (default 10, max 50)")
  }
);

// ─── DISPENSARY & PRODUCT TOOLS ──────────────────────────────────────────────

registerProxyTool(
  "search_dispensaries",
  "Find licensed cannabis dispensaries in the Weedcommerce partner network. Search by name, city, state, or GPS proximity.",
  {
    query: z.string().optional().describe("Dispensary name or keyword"),
    city: z.string().optional().describe("City name"),
    state: z.string().optional().describe("State code (e.g. CA, CO)"),
    lat: z.number().optional().describe("Latitude for proximity search"),
    lng: z.number().optional().describe("Longitude for proximity search"),
    radiusMiles: z.number().optional().describe("Search radius in miles (requires lat/lng, default 25)"),
    limit: z.number().int().max(50).optional().describe("Results to return (default 20, max 50)"),
    offset: z.number().int().optional().describe("Pagination offset (default 0)")
  }
);

registerProxyTool(
  "search_products",
  "Search cannabis products at partner dispensaries. Filter by category (flower, edibles, concentrates, vapes, topicals, pre-rolls, tinctures), strain type, price, and stock.",
  {
    dispensaryId: z.number().int().optional().describe("Dispensary ID"),
    query: z.string().optional().describe("Product name or keyword"),
    category: productCategory.optional().describe("Product category"),
    strainType: strainType.optional().describe("Strain type filter"),
    inStock: z.boolean().optional().describe("Only show in-stock items"),
    priceMin: z.number().optional().describe("Minimum price"),
    priceMax: z.number().optional().describe("Maximum price"),
    limit: z.number().int().max(100).optional().describe("Results to return (default 20, max 100)"),
    offset: z.number().int().optional().describe("Pagination offset (default 0)")
  }
);

registerProxyTool(
  "partner_catalog",
  "Browse real dispensary product catalogs from Weedcommerce partners. Returns live inventory with pricing, THC/CBD, and availability. For AI shopping agents and commerce integrations.",
  {
    dispensaryId: z.number().int().optional().describe("Partner dispensary ID"),
    category: productCategory.optional().describe("Product category filter"),
    strainType: strainType.optional().describe("Strain type filter"),
    inStock: z.boolean().optional().describe("Only show in-stock items (default true)"),
    priceMin: z.number().optional().describe("Minimum price in USD"),
    priceMax: z.number().optional().describe("Maximum price in USD"),
    state: z.string().optional().describe("US state to find dispensaries"),
    limit: z.number().int().max(100).optional().describe("Products to return (default 20, max 100)"),
    offset: z.number().int().optional().describe("Pagination offset (default 0)")
  }
);

registerProxyTool(
  "commerce_search",
  "Unified cannabis commerce search across strains, products, and dispensaries. For AI shopping agents building cannabis purchase flows. Returns where-to-buy information.",
  {
    query: z.string().describe("Natural language search query"),
    category: z
      .enum(["flower", "edibles", "concentrates", "vapes", "topicals", "pre-rolls", "tinctures", "all"])
      .optional()
      .describe("Product category filter"),
    priceRange: z
      .enum(["under_25", "25_50", "50_100", "over_100", "any"])
      .optional()
      .describe("Price range filter"),
    state: z.string().optional().describe("State for compliance filtering"),
    sortBy: z
      .enum(["relevance", "price_low", "price_high", "potency", "rating"])
      .optional()
      .describe("Sort results by"),
    limit: z.number().int().max(50).optional().describe("Results to return (default 10, max 50)")
  }
);

registerProxyTool(
  "product_match",
  "Intelligent product matching engine. Describe customer needs, experience, budget, and consumption preference to get a matched product type, strain suggestions, and potency tier.",
  {
    customerNeeds: z
      .string()
      .describe("Customer's primary need (e.g. 'first time trying cannabis', 'creative energy', 'evening wind-down')"),
    budget: z.enum(["value", "mid_range", "premium"]).optional().describe("Budget tier preference"),
    experienceLevel: z
      .enum(["beginner", "intermediate", "experienced"])
      .optional()
      .describe("Cannabis experience level"),
    preferredMethod: z
      .enum(["smoking", "vaping", "edibles", "tinctures", "topicals", "concentrates", "any"])
      .optional()
      .describe("Preferred consumption method"),
    location: z.string().optional().describe("US state abbreviation for compliance check (e.g. 'CA', 'CO')")
  }
);

// ─── EDUCATION TOOLS ─────────────────────────────────────────────────────────

registerProxyTool(
  "terpene_profile",
  "Look up any of the 8 major cannabis terpenes (myrcene, limonene, caryophyllene, linalool, pinene, terpinolene, humulene, ocimene): aroma, commonly reported effects, entourage synergies, and example strains.",
  {
    terpene: z
      .string()
      .optional()
      .describe("Terpene name, or omit for an overview of all 8"),
    strain: z.string().optional().describe("Optional strain name to look up its dominant terpenes")
  }
);

registerProxyTool(
  "consumption_guide",
  "Compare cannabis consumption methods: smoking, vaping, edibles, tinctures, topicals, concentrates. Returns onset time, duration, bioavailability, pros/cons, and typical use cases.",
  {
    goal: z
      .string()
      .optional()
      .describe("What you're trying to achieve (e.g. 'sleep', 'discreet', 'beginner')"),
    experienceLevel: z
      .enum(["beginner", "intermediate", "experienced"])
      .optional()
      .describe("User's experience level")
  }
);

registerProxyTool(
  "potency_guide",
  "Understand cannabis potency tiers (micro through very high THC). Explains what to expect at each level, recommended experience level, suitable products, and key concepts like bioavailability and tolerance.",
  {
    thcLevel: z
      .string()
      .optional()
      .describe("THC level to explain: 'micro', 'low', 'moderate', 'high', 'very_high', or a number like '25'"),
    cbdLevel: z.string().optional().describe("CBD level: 'low', 'moderate', 'high'"),
    productType: z
      .enum(["flower", "edibles", "concentrates", "vapes", "tinctures", "topicals"])
      .optional()
      .describe("Product type for context")
  }
);

registerProxyTool(
  "product_pairing",
  "Match cannabis strains to activities and moods. Covers 9 categories: creative, social, relaxation, exercise, focus, sleep, pain_relief, cooking, meditation.",
  {
    activity: z
      .string()
      .optional()
      .describe("Activity or mood category (e.g. creative, social, sleep, cooking, meditation)"),
    mood: z.string().optional().describe("Desired mood (e.g. happy, relaxed, energetic, calm)"),
    timeOfDay: z
      .enum(["morning", "daytime", "evening", "night"])
      .optional()
      .describe("Time of day for the activity")
  }
);

registerProxyTool(
  "grow_guide",
  "Comprehensive cannabis growing guide. Strain-specific growing data, environment setup (lighting, nutrients, soil vs hydro), all 7 growth stages, and common issues with fixes.",
  {
    strain: z
      .string()
      .describe("Strain type ('indica', 'sativa', or 'hybrid') or a specific strain name"),
    environment: z
      .enum(["indoor", "outdoor", "greenhouse"])
      .optional()
      .describe("Growing environment (default: indoor)")
  }
);

registerProxyTool(
  "lab_data_lookup",
  "Lab-tested cannabinoid and terpene data from the Cannlytics public API. Returns verified delta-9 THC, total THC, CBD, and 20+ individual terpene readings. Real lab data only.",
  {
    strain: z.string().describe("Strain name for lab data lookup (e.g. 'Blue Dream', 'OG Kush')")
  }
);

registerProxyTool(
  "compliance_check",
  "Check cannabis legality and regulations by US state. Returns legal status, minimum age, possession limits, and jurisdiction-specific notes. Covers 16+ states.",
  {
    state: z.string().describe("Two-letter US state code (e.g. CA, CO, TX)")
  }
);

// ─── RESOURCES ───────────────────────────────────────────────────────────────

server.registerResource(
  "server-info",
  "smokeai://server-info",
  {
    title: "Smoke AI MCP server info",
    description: "Overview of this MCP server, transport, tools, and usage notes.",
    mimeType: "application/json"
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: "application/json",
        text: JSON.stringify(
          {
            name: "smoke-ai",
            version: "1.1.0",
            vendor: "Weedcommerce",
            homepage: "https://smokeai.chat",
            transport: "stdio",
            backend: "https://smokeai.chat/api/mcp/tools/call",
            toolCount: 17,
            primitives: ["tools", "resources", "prompts"],
            disclaimer: "For adults 21+ only. Informational purposes only — not medical advice."
          },
          null,
          2
        )
      }
    ]
  })
);

server.registerResource(
  "strain-guide",
  "smokeai://strain-guide",
  {
    title: "Strain guide reference",
    description: "Quick reference for strain types, commonly reported effects, and how to use the strain tools.",
    mimeType: "text/markdown"
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: "text/markdown",
        text: [
          "# Smoke AI strain guide",
          "",
          "For adults 21+ only. Informational purposes only — not medical advice.",
          "",
          "## Strain types",
          "- **indica**: often chosen for evening wind-down",
          "- **sativa**: often chosen for daytime activity",
          "- **hybrid**: mixed traits; check the specific strain profile",
          "",
          "## Useful tools",
          "- `search_strains` — filter by type, effects, flavors, terpenes, THC/CBD",
          "- `get_strain_details` — pass `id` from search results",
          "- `get_strain_recommendations` — pass `condition` as a desired outcome",
          "- `strain_compare` — compare two strain names",
          "- `lab_data_lookup` — pass `strain` for Cannlytics lab readings",
          "",
          "## Commonly reported effects",
          "Relaxed, euphoric, creative, energetic, focused, sleepy, happy, uplifted.",
          "",
          "Always follow local laws and product labels."
        ].join("\n")
      }
    ]
  })
);

// ─── PROMPTS ─────────────────────────────────────────────────────────────────

server.registerPrompt(
  "budtender_recommendation",
  {
    title: "Budtender strain recommendation",
    description:
      "Template for recommending strains from desired effects, experience level, and preferences. Informational only.",
    argsSchema: {
      effects: z.string().describe("Desired effects, comma-separated (e.g. 'relaxed, creative')"),
      experienceLevel: z
        .enum(["beginner", "intermediate", "expert"])
        .optional()
        .describe("Consumer experience level"),
      preferredType: strainType.optional().describe("Preferred strain type")
    }
  },
  async ({ effects, experienceLevel, preferredType }) => {
    const level = experienceLevel || "beginner";
    const typeLine = preferredType ? `Preferred type: ${preferredType}.` : "No preferred strain type.";
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              "You are a cannabis budtender assistant for adults 21+.",
              "Informational purposes only — not medical advice.",
              "",
              `Desired effects: ${effects}.`,
              `Experience level: ${level}.`,
              typeLine,
              "",
              "Use get_strain_recommendations with a `condition` describing the desired outcome,",
              "then optionally search_strains, strain_compare, and lab_data_lookup.",
              "Explain commonly reported effects, flavor, and potency in plain language.",
              "Remind the user to follow local laws and product labels."
            ].join("\n")
          }
        }
      ]
    };
  }
);

// ─── START ────────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Smoke AI MCP Server running on stdio. Backend: https://smokeai.chat/api/mcp/tools/call");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
