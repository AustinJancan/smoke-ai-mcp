# Smoke AI MCP Server

**Cannabis intelligence for Model Context Protocol clients.**

Hosted remote server: **18 tools**. Local stdio server in this repo: **17 tools**. 9,500+ real strains. Live dispensary menus. Lab-tested data.

Built by [Weedcommerce](https://smokeai.chat) — the cannabis AI platform.

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.AustinJancan%2Fsmoke--ai--mcp-6f42c1)](https://registry.modelcontextprotocol.io/v0/servers?search=smoke-ai-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Listed on the Official MCP Registry as [`io.github.AustinJancan/smoke-ai-mcp`](https://registry.modelcontextprotocol.io/v0/servers?search=smoke-ai-mcp).

> **For adults 21+ only. Informational purposes only — not medical advice.**

---

## Quick start (hosted)

Connect to the live remote MCP server. No install, no API key, no auth.

| | |
|--|--|
| **Endpoint** | `https://smokeai.chat/api/mcp` |
| **Transport** | Streamable HTTP |
| **Auth** | None |
| **Tools** | [https://smokeai.chat/api/mcp/tools](https://smokeai.chat/api/mcp/tools) |

Client config:

```json
{
  "mcpServers": {
    "smoke-ai": {
      "url": "https://smokeai.chat/api/mcp"
    }
  }
}
```

The hosted endpoint exposes all **18 tools**, including `shop_smoke_gear`.

### Cursor

1. Open **Cursor Settings → MCP**, or create `.cursor/mcp.json` in your project (or `~/.cursor/mcp.json` for every project).
2. Paste the hosted config above.
3. Enable the `smoke-ai` server. Cursor connects over Streamable HTTP using the `url` field.

### Claude Desktop

Claude Desktop connects to remote MCP servers as a **custom connector**:

1. Open **Settings → Connectors → Add custom connector**.
2. Paste `https://smokeai.chat/api/mcp`.
3. Choose **No sign-in** (this server is public).
4. Add the connector, then enable it in a chat.

`claude_desktop_config.json` starts local stdio commands. To use the hosted URL from that file, bridge it with `mcp-remote`:

```json
{
  "mcpServers": {
    "smoke-ai": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://smokeai.chat/api/mcp"]
    }
  }
}
```

Config file locations:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

Restart Claude Desktop after editing the file.

### Claude Code

```bash
claude mcp add --transport http smoke-ai https://smokeai.chat/api/mcp
```

---

## Local install (stdio)

This repository is a **stdio** MCP server. It currently exposes **17 tools**. `shop_smoke_gear` is available on the [hosted server](#quick-start-hosted).

The npm package `@weedcommerce/smoke-ai-mcp` is **coming soon** and is not published yet. Use GitHub or a local clone.

### From GitHub

```bash
npx -y github:AustinJancan/smoke-ai-mcp
```

### Claude Desktop (local)

Add to `claude_desktop_config.json`:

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

### Cursor (local)

Add to Cursor MCP settings, or create `.cursor/mcp.json`:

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

### Claude Code (local)

```bash
claude mcp add smoke-ai -- npx -y github:AustinJancan/smoke-ai-mcp
```

### Build from source

```bash
git clone https://github.com/AustinJancan/smoke-ai-mcp.git
cd smoke-ai-mcp
npm install
npm start
```

`npm start` runs `node index.js` and waits on stdio. Logs go to stderr so they stay out of MCP messages.

Requires Node.js 18+.

---

## 18 Tools

Hosted schemas: [smokeai.chat/api/mcp/tools](https://smokeai.chat/api/mcp/tools).

The hosted server exposes these 18 tools. The local stdio server in this repo exposes 17 of them; `shop_smoke_gear` is hosted-only.

### Strain Intelligence
| Tool | Description |
|------|-------------|
| `search_strains` | Search strain records by name, commonly reported effects, aroma, flavor, terpenes, and cannabinoids |
| `get_strain_details` | Look up a strain profile by database `id` |
| `get_strain_recommendations` | Rank strain records by commonly reported effects; pass `condition`, plus optional type and experience level |
| `strain_compare` | Compare two strain records (`strain1`, `strain2`) with genetics, cannabinoid, and terpene data |
| `effect_matcher` | Rank strains with measured THC and recorded matches for requested commonly reported effects |

### Dispensary & Commerce
| Tool | Description |
|------|-------------|
| `search_dispensaries` | Find active partner dispensaries by name, city, state, or GPS |
| `search_products` | Search available partner products and the live Weedcommerce catalog |
| `partner_catalog` | Browse active partner inventory with store identity, price, and purchase links |
| `product_match` | Match shopping preferences (`customerNeeds`) to strain records and available Weedcommerce accessories |
| `commerce_search` | Search strain records and purchasable products with category and price filters |
| `shop_smoke_gear` | **Hosted only.** Find in-stock bongs, water pipes, hand pipes, bubblers, dab rigs, e-rigs, grinders, and accessories from Weedcommerce. Filter by type, price, size, material, and features (`percolator`, `ice_catcher`). Returns price, image, and a direct buy link |

### Education & Science
| Tool | Description |
|------|-------------|
| `terpene_profile` | Look up a strain’s recorded terpene profile or one terpene’s aroma details |
| `consumption_guide` | Compare consumption formats, onset, and duration information |
| `potency_guide` | Look up reference information for THC, CBD, and product-format potency labels (`thcLevel`) |
| `product_pairing` | Explore activity preferences and commonly reported product characteristics |
| `grow_guide` | Return general cultivation information; pass `strain` as indica/sativa/hybrid or a strain name |
| `lab_data_lookup` | Look up available laboratory cannabinoid and terpene measurements; pass `strain` |
| `compliance_check` | Look up available state-rule data by US state name or code; verify rules with authorities |

---

## Resources & Prompts

The local stdio server implements all three MCP primitives.

| Primitive | Name | Purpose |
|-----------|------|---------|
| Resource | `smokeai://server-info` | Server metadata, backend URL, and disclaimer |
| Resource | `smokeai://strain-guide` | Strain-type reference and tool cheat sheet |
| Prompt | `budtender_recommendation` | Budtender template using commonly reported effects, experience, and strain type |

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

**Find an in-stock glass bong with a percolator (hosted):**
```
shop_smoke_gear({ type: "bong", material: "glass", features: ["percolator"], priceMax: 150, limit: 5 })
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
- **Live dispensary menus** from the Weedcommerce partner network
- **Smoke shop gear** from the Weedcommerce catalog (hosted `shop_smoke_gear`)
- **Lab-tested cannabinoid and terpene data** from the Cannlytics public API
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
- **Hosted MCP:** [https://smokeai.chat/api/mcp](https://smokeai.chat/api/mcp)
- **Tool list:** [https://smokeai.chat/api/mcp/tools](https://smokeai.chat/api/mcp/tools)
- **MCP Registry:** [io.github.AustinJancan/smoke-ai-mcp](https://registry.modelcontextprotocol.io/v0/servers?search=smoke-ai-mcp)
- **Business:** [smokeai.chat/business](https://smokeai.chat/business)
- **Docs:** [smokeai.chat/api/agents/docs](https://smokeai.chat/api/agents/docs)
- **Source:** [github.com/AustinJancan/smoke-ai-mcp](https://github.com/AustinJancan/smoke-ai-mcp)
- **Contact:** austin@weedcommerce.co

---

## License

MIT — free to use, no auth required for public tools.

**For adults 21+ only. Informational purposes only — not medical advice.**
