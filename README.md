# Smoke AI MCP Server

**The cannabis industry's first purpose-built Model Context Protocol server.**

17 tools. 9,500+ real strains. Live dispensary menus. Lab-tested data.

Built by [Weedcommerce](https://smokeai.chat) — the cannabis AI platform.

---

## Quick Start

### Claude Desktop
Add to your `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "smoke-ai": {
      "url": "https://smokeai.chat/api/mcp"
    }
  }
}
```

### Claude Code
```bash
claude mcp add smokeai --transport http https://smokeai.chat/api/mcp
```

### npm (Local)
```bash
npx @weedcommerce/smoke-ai-mcp
```

---

## 17 Tools

### Strain Intelligence
| Tool | Description |
|------|-------------|
| `search_strains` | Search 9,500+ verified strains by type, effects, terpenes, THC/CBD |
| `get_strain_details` | Full strain profile: genetics, lineage, lab data, growing info |
| `get_strain_recommendations` | AI-powered recommendations by effects, conditions, experience level |
| `strain_compare` | Side-by-side comparison of two strains across all dimensions |
| `effect_matcher` | Match desired effects (relaxed + creative + pain) to strains |

### Dispensary & Commerce
| Tool | Description |
|------|-------------|
| `search_dispensaries` | Find partner dispensaries by name, city, state, or GPS |
| `search_products` | Search live dispensary inventory with price and stock filters |
| `partner_catalog` | Browse real product catalogs from Weedcommerce partner dispensaries |
| `product_match` | Match customer needs to ideal product type, strain, and potency |
| `commerce_search` | Unified cannabis commerce search for AI shopping agents |

### Education & Science
| Tool | Description |
|------|-------------|
| `terpene_profile` | Deep science on all 8 major terpenes: effects, synergies, examples |
| `consumption_guide` | Compare methods (flower, edibles, vapes, tinctures) by onset and bioavailability |
| `potency_guide` | Understand THC tiers from micro (1-5%) to very high (28%+) |
| `product_pairing` | Match strains to activities: creative, sleep, pain, focus, social |
| `grow_guide` | Full cultivation guide across indoor/outdoor/greenhouse environments |
| `lab_data_lookup` | Verified lab data from Cannlytics: THC, CBD, 20+ terpene readings |
| `compliance_check` | Legal status and possession limits for 16+ US states |

---

## Example Usage

**Find a strain for anxiety relief:**
```
search_strains({ effects: ["relaxed", "calm"], conditions: ["anxiety"], thcMax: 18 })
```

**Compare OG Kush vs Blue Dream:**
```
strain_compare({ strain1: "OG Kush", strain2: "Blue Dream" })
```

**Check dispensaries near Denver:**
```
search_dispensaries({ city: "Denver", state: "CO", radiusMiles: 10 })
```

**Get growing guide for indica indoors:**
```
grow_guide({ strainType: "indica", environment: "indoor" })
```

---

## Data Sources

- **9,500+ strains** from the Kushy open-source dataset + Cannlytics lab data
- **Live dispensary menus** from Weedcommerce partner network
- **Lab-tested cannabinoid and terpene data** from Cannlytics public API
- **Compliance data** covering 16+ US states

---

## About

Smoke AI is the AI budtender platform by Weedcommerce. It powers dispensary websites, in-store kiosks, and the Smoke AI consumer app. The MCP server exposes the same cannabis intelligence layer to any AI agent.

- **Platform:** [smokeai.chat](https://smokeai.chat)
- **Business:** [smokeai.chat/business](https://smokeai.chat/business)
- **Docs:** [smokeai.chat/api/agents/docs](https://smokeai.chat/api/agents/docs)
- **Contact:** austin@weedcommerce.co

---

## License

MIT — free to use, no auth required for public tools.
