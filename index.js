#!/usr/bin/env node
/**
 * Smoke AI MCP Server by Weedcommerce
 * The cannabis industry's first purpose-built Model Context Protocol server.
 * 
 * 17 tools. 9,500+ strains. Live dispensary menus.
 * https://smokeai.chat | austin@weedcommerce.co
 */

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");

const MCP_ENDPOINT = "https://smokeai.chat/api/mcp";

async function callSmokeAI(toolName, args) {
  const response = await fetch(MCP_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: { name: toolName, arguments: args }
    })
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || "Smoke AI API error");
  return data.result?.content?.[0]?.text || JSON.stringify(data.result);
}

const server = new McpServer({
  name: "smoke-ai",
  version: "1.0.0",
  description: "The cannabis industry's first MCP server. 17 tools covering strains, dispensaries, products, terpenes, cultivation, and medical conditions. 9,500+ real strains. Live dispensary menus. Built by Weedcommerce."
});

// ─── STRAIN TOOLS ────────────────────────────────────────────────────────────

server.tool("search_strains",
  "Search 9,500+ verified cannabis strains. Filter by type (indica/sativa/hybrid), effects, flavors, ailments, terpenes, and THC/CBD content. Returns lab-tested cannabinoid and terpene profiles.",
  {
    query: { type: "string", description: "Strain name or keyword" },
    type: { type: "string", enum: ["indica", "sativa", "hybrid"], description: "Strain type" },
    effects: { type: "array", items: { type: "string" }, description: "Desired effects (e.g. relaxed, creative, focused)" },
    thcMin: { type: "number", description: "Minimum THC percentage" },
    thcMax: { type: "number", description: "Maximum THC percentage" },
    limit: { type: "number", description: "Results to return (default 20, max 100)" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("search_strains", args) }] })
);

server.tool("get_strain_details",
  "Get full details for a specific cannabis strain by ID: genetics, lineage, breeder, lab-tested THC/CBD, full terpene profile, effects, medical benefits, growing data.",
  { strainId: { type: "number", description: "Strain ID from search_strains" } },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("get_strain_details", args) }] })
);

server.tool("get_strain_recommendations",
  "AI-powered personalized strain recommendations based on desired effects, medical conditions, experience level, and preferences. Beginner-safe filtering available.",
  {
    effects: { type: "array", items: { type: "string" }, description: "Desired effects" },
    conditions: { type: "array", items: { type: "string" }, description: "Medical conditions" },
    experienceLevel: { type: "string", enum: ["beginner", "intermediate", "experienced"], description: "Consumer experience level" },
    type: { type: "string", enum: ["indica", "sativa", "hybrid"], description: "Preferred strain type" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("get_strain_recommendations", args) }] })
);

server.tool("strain_compare",
  "Compare two cannabis strains side-by-side: genetics, THC/CBD, terpene profiles, effects, flavors, medical uses, and growing characteristics.",
  {
    strain1: { type: "string", description: "First strain name or ID" },
    strain2: { type: "string", description: "Second strain name or ID" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("strain_compare", args) }] })
);

server.tool("effect_matcher",
  "Select desired effects and get matched strains from 9,500+ database. Combine multiple effects (e.g. relaxed + creative + pain relief). Returns strains ranked by match quality.",
  {
    effects: { type: "array", items: { type: "string" }, description: "Desired effects to match" },
    type: { type: "string", enum: ["indica", "sativa", "hybrid"], description: "Preferred strain type" },
    limit: { type: "number", description: "Number of matches to return" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("effect_matcher", args) }] })
);

// ─── DISPENSARY & PRODUCT TOOLS ──────────────────────────────────────────────

server.tool("search_dispensaries",
  "Find licensed cannabis dispensaries in the Weedcommerce partner network. Search by name, city, state, or GPS proximity.",
  {
    query: { type: "string", description: "Dispensary name or keyword" },
    city: { type: "string", description: "City name" },
    state: { type: "string", description: "State code (e.g. CA, CO)" },
    lat: { type: "number", description: "Latitude for proximity search" },
    lng: { type: "number", description: "Longitude for proximity search" },
    radiusMiles: { type: "number", description: "Search radius in miles" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("search_dispensaries", args) }] })
);

server.tool("search_products",
  "Search cannabis products at partner dispensaries. Filter by category (flower, edibles, concentrates, vapes, topicals, pre-rolls, tinctures), price, and stock.",
  {
    dispensaryId: { type: "number", description: "Dispensary ID" },
    query: { type: "string", description: "Product name or keyword" },
    category: { type: "string", description: "Product category" },
    priceMin: { type: "number", description: "Minimum price" },
    priceMax: { type: "number", description: "Maximum price" },
    inStock: { type: "boolean", description: "Only show in-stock items" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("search_products", args) }] })
);

server.tool("partner_catalog",
  "Browse real dispensary product catalogs from Weedcommerce partners. Returns live inventory with pricing, THC/CBD, and availability. For AI shopping agents and commerce integrations.",
  {
    dispensaryId: { type: "number", description: "Partner dispensary ID" },
    category: { type: "string", description: "Product category filter" },
    limit: { type: "number", description: "Products to return" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("partner_catalog", args) }] })
);

server.tool("commerce_search",
  "Unified cannabis commerce search across strains, products, and dispensaries. For AI shopping agents building cannabis purchase flows. Returns where-to-buy information.",
  {
    query: { type: "string", description: "Natural language search query" },
    state: { type: "string", description: "State for compliance filtering" },
    budget: { type: "number", description: "Maximum budget" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("commerce_search", args) }] })
);

server.tool("product_match",
  "Intelligent product matching engine. Describe customer needs (condition, experience, budget) and get matched with the ideal product type, strain, potency tier, and dispensary options.",
  {
    condition: { type: "string", description: "Medical condition or goal" },
    experienceLevel: { type: "string", enum: ["beginner", "intermediate", "experienced"] },
    budget: { type: "number", description: "Budget in dollars" },
    preference: { type: "string", description: "Consumption preference (flower, edible, vape, etc.)" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("product_match", args) }] })
);

// ─── EDUCATION TOOLS ─────────────────────────────────────────────────────────

server.tool("terpene_profile",
  "Deep terpene science. Look up any of the 8 major cannabis terpenes (myrcene, limonene, caryophyllene, linalool, pinene, terpinolene, humulene, ocimene): aroma, therapeutic effects, entourage synergies, example strains.",
  {
    terpene: { type: "string", description: "Terpene name, or omit for overview of all 8" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("terpene_profile", args) }] })
);

server.tool("consumption_guide",
  "Compare all cannabis consumption methods: smoking, vaping, edibles, tinctures, topicals, concentrates. Returns onset time, duration, bioavailability, pros/cons, and best use cases.",
  {
    method: { type: "string", description: "Consumption method, or omit for full comparison" },
    goal: { type: "string", description: "Goal: pain, sleep, anxiety, discretion, beginner" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("consumption_guide", args) }] })
);

server.tool("potency_guide",
  "Understand cannabis potency tiers (micro through very high THC). Explains what to expect at each level, recommended experience level, suitable products, and key concepts like bioavailability and tolerance.",
  {
    thcPercentage: { type: "number", description: "THC percentage to look up" },
    productType: { type: "string", description: "Product type for context" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("potency_guide", args) }] })
);

server.tool("product_pairing",
  "Match cannabis strains to activities and moods. Covers 9 categories: creative, social, relaxation, exercise, focus, sleep, pain_relief, cooking, meditation.",
  {
    activity: { type: "string", description: "Activity or mood category" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("product_pairing", args) }] })
);

server.tool("grow_guide",
  "Comprehensive cannabis growing guide. Strain-specific growing data, environment setup (lighting, nutrients, soil vs hydro), all 7 growth stages, and common issues with fixes.",
  {
    strainType: { type: "string", enum: ["indica", "sativa", "hybrid"], description: "Strain type to guide" },
    environment: { type: "string", enum: ["indoor", "outdoor", "greenhouse"], description: "Growing environment" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("grow_guide", args) }] })
);

server.tool("lab_data_lookup",
  "Lab-tested cannabinoid and terpene data from the Cannlytics public API. Returns verified delta-9 THC, total THC, CBD, and 20+ individual terpene readings. Real lab data only.",
  {
    strainName: { type: "string", description: "Strain name for lab data lookup" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("lab_data_lookup", args) }] })
);

server.tool("compliance_check",
  "Check cannabis legality and regulations by US state. Returns legal status, minimum age, possession limits, and jurisdiction-specific notes. Covers 16+ states.",
  {
    state: { type: "string", description: "Two-letter US state code (e.g. CA, CO, TX)" }
  },
  async (args) => ({ content: [{ type: "text", text: await callSmokeAI("compliance_check", args) }] })
);

// ─── START ────────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Smoke AI MCP Server running. Connect at https://smokeai.chat/api/mcp");
}

main().catch(console.error);
