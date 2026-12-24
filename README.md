# Smoke AI MCP Server

**Cannabis intelligence for Model Context Protocol clients.**

17 tools. 9,500+ real strains. Live dispensary menus. Lab-tested data.

Built by [Weedcommerce](https://smokeai.chat) — the cannabis AI platform.

> **For adults 21+ only. Informational purposes only — not medical advice.**

---

## Quick Start

Until this package is published to npm, run it from GitHub:

```bash
npx -y github:AustinJancan/smoke-ai-mcp
```

The server speaks MCP over **stdio**. Use the local configs below for Claude Desktop, Cursor, and Claude Code.

### Claude Desktop

Add to `claude_desktop_config.json`:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "smoke-ai": {
      "command": "npx",
      "args": ["-y", "github:AustinJancan/smoke-ai-mcp"]
    }
  }
}
```

### Cursor

Add to Cursor MCP settings, or create `.cursor/mcp.json` in your project:

```json
{
  "mcpServers": {
    "smoke-ai": {
      "command": "npx",
      "args": ["-y", "github:AustinJancan/smoke-ai-mcp"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add smoke-ai -- npx -y github:AustinJancan/smoke-ai-mcp
```

### Local clone

```bash
git clone https://github.com/AustinJancan/smoke-ai-mcp.git
cd smoke-ai-mcp
npm install
npm start
```

`npm start` runs `node index.js` and waits on stdio. Logs go to stderr so they do not interfere with MCP messages.

### Hosted discovery

The live catalog is available at:

- Tools: [https://smokeai.chat/api/mcp/tools](https://smokeai.chat/api/mcp/tools)
- Invoke: `POST https://smokeai.chat/api/mcp/tools/call`

This local server proxies those 17 tools and adds MCP resources and prompts. Prefer the stdio configs above for desktop MCP clients.

---

## 17 Tools

Parameter names match the live schemas at [smokeai.chat/api/mcp/tools](https://smokeai.chat/api/mcp/tools).

### Strain Intelligence
| Tool | Description |
|------|-------------|
| `search_strains` | Search 9,500+ verified strains by type, effects, flavors, terpenes, THC/CBD |
| `get_strain_details` | Full strain profile by `id`: genetics, lineage, lab data, growing info |
| `get_strain_recommendations` | Recommendations by desired outcome (`condition`), experience level, preferences |
| `strain_compare` | Side-by-side comparison of two strains across all dimensions |
| `effect_matcher` | Match desired effects (relaxed + creative + focused) to strains |

### Dispensary & Commerce
| Tool | Description |
|------|-------------|
| `search_dispensaries` | Find partner dispensaries by name, city, state, or GPS |
| `search_products` | Search live dispensary inventory with price and stock filters |
| `partner_catalog` | Browse real product catalogs from Weedcommerce partner dispensaries |
| `product_match` | Match `customerNeeds` to product type, strain suggestions, and potency |
| `commerce_search` | Unified cannabis commerce search for AI shopping agents |

### Education & Science
| Tool | Description |
|------|-------------|
| `terpene_profile` | Science on all 8 major terpenes: aroma, commonly reported effects, examples |
| `consumption_guide` | Compare methods (flower, edibles, vapes, tinctures) by onset and bioavailability |
| `potency_guide` | Understand THC tiers from micro (1-5%) to very high (28%+) via `thcLevel` |
| `product_pairing` | Match strains to activities: creative, sleep, focus, social |
| `grow_guide` | Full cultivation guide; pass `strain` as indica/sativa/hybrid or a strain name |
| `lab_data_lookup` | Verified lab data from Cannlytics; pass `strain` |
| `compliance_check` | Legal status and possession limits for 16+ US states |

---

## Resources & Prompts

This server implements all three MCP primitives.

| Primitive | Name | Purpose |
|-----------|------|---------|
| Resource | `smokeai://server-info` | Server metadata, backend URL, and disclaimer |
| Resource | `smokeai://strain-guide` | Strain-type reference and tool cheat sheet |
| Prompt | `budtender_recommendation` | Budtender template using effects, experience, and strain type |

---

## Example Usage

**Search hybrid strains with citrus flavor:**
```
search_strains({ query: "Runtz", type: "hybrid", flavors: ["citrus"], thcMax: 25, limit: 5 })
```

**Get details for a strain ID from search results:**
```
get_strain_details({ id: 87 })
```

**Recommend strains for creative focus:**
```
get_strain_recommendations({ condition: "creative focus", experienceLevel: "beginner", preferredType: "hybrid", limit: 5 })
```

**Compare OG Kush vs Blue Dream:**
```
strain_compare({ strain1: "OG Kush", strain2: "Blue Dream" })
```

**Look up lab data:**
```
lab_data_lookup({ strain: "Blue Dream" })
```

**Check dispensaries near Denver:**
```
search_dispensaries({ city: "Denver", state: "CO", radiusMiles: 10 })
```

**Get a growing guide for indica indoors:**
```
grow_guide({ strain: "indica", environment: "indoor" })
```

**Explain moderate potency for flower:**
```
potency_guide({ thcLevel: "moderate", productType: "flower" })
```

---

## Data Sources

- **9,500+ strains** from the Kushy open-source dataset + Cannlytics lab data
- **Live dispensary menus** from Weedcommerce partner network
- **Lab-tested cannabinoid and terpene data** from Cannlytics public API
- **Compliance data** covering 16+ US states

---

## Development

```bash
npm install
npm test
```

Tests spawn the MCP server over stdio, check `initialize`, `tools/list`, `resources/list`, and `prompts/list`, and verify backend error handling with a local mock.

Optional environment variables:

| Variable | Default | Purpose |
|----------|---------|---------|
| `SMOKE_AI_MCP_ENDPOINT` | `https://smokeai.chat/api/mcp/tools/call` | Override the backend invoke URL |
| `SMOKE_AI_MCP_TIMEOUT_MS` | `30000` | Backend request timeout |

---

## About

Smoke AI is the AI budtender platform by Weedcommerce. It powers dispensary websites, in-store kiosks, and the Smoke AI consumer app. The MCP server exposes the same cannabis intelligence layer to any AI agent.

- **Platform:** [smokeai.chat](https://smokeai.chat)
- **Business:** [smokeai.chat/business](https://smokeai.chat/business)
- **Docs:** [smokeai.chat/api/agents/docs](https://smokeai.chat/api/agents/docs)
- **Source:** [github.com/AustinJancan/smoke-ai-mcp](https://github.com/AustinJancan/smoke-ai-mcp)
- **Contact:** austin@weedcommerce.co

---

## License

MIT — free to use, no auth required for public tools.

**For adults 21+ only. Informational purposes only — not medical advice.**
