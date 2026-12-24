"use strict";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const http = require("node:http");
const path = require("node:path");
const readline = require("node:readline");

const SERVER_PATH = path.join(__dirname, "..", "index.js");

const EXPECTED_TOOLS = {
  search_strains: {
    properties: [
      "query",
      "type",
      "effects",
      "flavors",
      "ailments",
      "terpenes",
      "thcMin",
      "thcMax",
      "cbdMin",
      "cbdMax",
      "limit",
      "offset"
    ]
  },
  get_strain_details: { properties: ["id"], required: ["id"] },
  search_dispensaries: {
    properties: ["query", "city", "state", "lat", "lng", "radiusMiles", "limit", "offset"]
  },
  search_products: {
    properties: [
      "dispensaryId",
      "query",
      "category",
      "strainType",
      "inStock",
      "priceMin",
      "priceMax",
      "limit",
      "offset"
    ]
  },
  get_strain_recommendations: {
    properties: ["condition", "preferredType", "experienceLevel", "avoidEffects", "limit"],
    required: ["condition"]
  },
  strain_compare: { properties: ["strain1", "strain2"], required: ["strain1", "strain2"] },
  effect_matcher: { properties: ["effects", "type", "limit"], required: ["effects"] },
  compliance_check: { properties: ["state"], required: ["state"] },
  grow_guide: { properties: ["strain", "environment"], required: ["strain"] },
  terpene_profile: { properties: ["terpene", "strain"] },
  consumption_guide: { properties: ["goal", "experienceLevel"] },
  product_pairing: { properties: ["activity", "mood", "timeOfDay"] },
  potency_guide: { properties: ["thcLevel", "cbdLevel", "productType"] },
  lab_data_lookup: { properties: ["strain"], required: ["strain"] },
  product_match: {
    properties: ["customerNeeds", "budget", "experienceLevel", "preferredMethod", "location"],
    required: ["customerNeeds"]
  },
  commerce_search: {
    properties: ["query", "category", "priceRange", "state", "sortBy", "limit"],
    required: ["query"]
  },
  partner_catalog: {
    properties: [
      "dispensaryId",
      "category",
      "strainType",
      "inStock",
      "priceMin",
      "priceMax",
      "state",
      "limit",
      "offset"
    ]
  }
};

function startMockBackend(handler) {
  const server = http.createServer(handler);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}/tools/call`,
        close: () =>
          new Promise((closeResolve, closeReject) => {
            server.close((err) => (err ? closeReject(err) : closeResolve()));
          })
      });
    });
  });
}

function createMcpClient(child) {
  const pending = new Map();
  let nextId = 1;
  const rl = readline.createInterface({ input: child.stdout });

  rl.on("line", (line) => {
    if (!line.trim()) return;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      return;
    }
    if (message.id != null && pending.has(message.id)) {
      const { resolve, timer } = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      resolve(message);
    }
  });

  function request(method, params = {}) {
    const id = nextId++;
    const payload = { jsonrpc: "2.0", id, method, params };
    child.stdin.write(`${JSON.stringify(payload)}\n`);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Timed out waiting for ${method}`));
      }, 10000);
      pending.set(id, { resolve, timer });
    });
  }

  function notify(method, params = {}) {
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method, params })}\n`);
  }

  async function initialize() {
    const response = await request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "smoke-ai-mcp-test", version: "1.0.0" }
    });
    notify("notifications/initialized");
    return response;
  }

  function close() {
    rl.close();
    child.stdin.end();
    child.kill("SIGTERM");
  }

  return { request, notify, initialize, close };
}

async function spawnServer(env = {}) {
  const child = spawn(process.execPath, [SERVER_PATH], {
    stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, ...env }
  });

  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  const client = createMcpClient(child);
  const init = await client.initialize();
  return { child, client, init, getStderr: () => stderr };
}

describe("Smoke AI MCP server", () => {
  let session;

  before(async () => {
    session = await spawnServer();
  });

  after(() => {
    if (session) session.client.close();
  });

  it("starts and completes initialize", () => {
    assert.equal(session.init.error, undefined);
    assert.equal(session.init.result.serverInfo.name, "smoke-ai");
    assert.ok(session.init.result.protocolVersion);
    assert.ok(session.init.result.capabilities.tools);
    assert.match(session.getStderr(), /Smoke AI MCP Server running/);
  });

  it("lists all 17 tools with non-empty JSON schemas matching live parameter names", async () => {
    const response = await session.client.request("tools/list");
    assert.equal(response.error, undefined);
    const tools = response.result.tools;
    assert.equal(tools.length, 17);

    const names = tools.map((tool) => tool.name).sort();
    assert.deepEqual(names, Object.keys(EXPECTED_TOOLS).sort());

    for (const tool of tools) {
      const expected = EXPECTED_TOOLS[tool.name];
      assert.ok(tool.inputSchema, `${tool.name} is missing inputSchema`);
      assert.equal(tool.inputSchema.type, "object", `${tool.name} schema type`);
      assert.ok(tool.inputSchema.properties, `${tool.name} is missing properties`);
      const propertyNames = Object.keys(tool.inputSchema.properties);
      assert.ok(propertyNames.length > 0, `${tool.name} has an empty input schema`);
      assert.deepEqual(
        propertyNames.sort(),
        [...expected.properties].sort(),
        `${tool.name} parameter names`
      );
      if (expected.required) {
        assert.deepEqual(
          [...(tool.inputSchema.required || [])].sort(),
          [...expected.required].sort(),
          `${tool.name} required fields`
        );
      }
    }
  });

  it("lists resources and prompts", async () => {
    const resources = await session.client.request("resources/list");
    assert.equal(resources.error, undefined);
    assert.ok(Array.isArray(resources.result.resources));
    assert.ok(resources.result.resources.length >= 1);
    const resourceUris = resources.result.resources.map((resource) => resource.uri);
    assert.ok(resourceUris.includes("smokeai://server-info"));

    const resource = await session.client.request("resources/read", {
      uri: "smokeai://server-info"
    });
    assert.equal(resource.error, undefined);
    assert.match(resource.result.contents[0].text, /21\+/);

    const prompts = await session.client.request("prompts/list");
    assert.equal(prompts.error, undefined);
    assert.ok(Array.isArray(prompts.result.prompts));
    assert.ok(prompts.result.prompts.some((prompt) => prompt.name === "budtender_recommendation"));

    const prompt = await session.client.request("prompts/get", {
      name: "budtender_recommendation",
      arguments: { effects: "relaxed, creative", experienceLevel: "beginner" }
    });
    assert.equal(prompt.error, undefined);
    assert.match(prompt.result.messages[0].content.text, /relaxed, creative/);
  });

  it("returns a JSON-RPC error payload for unknown methods instead of crashing", async () => {
    const response = await session.client.request("not/a-real-method");
    assert.ok(response.error);
    assert.equal(typeof response.error.message, "string");
  });
});

describe("tool error handling", () => {
  it("returns an MCP error result when the backend responds with HTTP 403", async () => {
    const mock = await startMockBackend((_req, res) => {
      res.writeHead(403, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          message: "CSRF token required",
          code: "CSRF_TOKEN_MISSING",
          details: "Cross-site request forgery protection requires valid CSRF token"
        })
      );
    });

    const session = await spawnServer({ SMOKE_AI_MCP_ENDPOINT: mock.url });
    try {
      const response = await session.client.request("tools/call", {
        name: "lab_data_lookup",
        arguments: { strain: "Blue Dream" }
      });
      assert.equal(response.error, undefined);
      assert.equal(response.result.isError, true);
      assert.equal(response.result.content[0].type, "text");
      assert.match(response.result.content[0].text, /HTTP 403/);
      assert.match(response.result.content[0].text, /CSRF token required/);
    } finally {
      session.client.close();
      await mock.close();
    }
  });

  it("returns an MCP error result when the backend responds with HTTP 500", async () => {
    const mock = await startMockBackend((_req, res) => {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "upstream failure" }));
    });

    const session = await spawnServer({ SMOKE_AI_MCP_ENDPOINT: mock.url });
    try {
      const response = await session.client.request("tools/call", {
        name: "compliance_check",
        arguments: { state: "CO" }
      });
      assert.equal(response.error, undefined);
      assert.equal(response.result.isError, true);
      assert.match(response.result.content[0].text, /HTTP 500/);
      assert.match(response.result.content[0].text, /upstream failure/);
    } finally {
      session.client.close();
      await mock.close();
    }
  });

  it("forwards live parameter names to the backend", async () => {
    let received = null;
    const mock = await startMockBackend((req, res) => {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        received = JSON.parse(body);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            result: { content: [{ type: "text", text: "{\"ok\":true}" }] }
          })
        );
      });
    });

    const session = await spawnServer({ SMOKE_AI_MCP_ENDPOINT: mock.url });
    try {
      const response = await session.client.request("tools/call", {
        name: "get_strain_details",
        arguments: { id: 87 }
      });
      assert.equal(response.error, undefined);
      assert.equal(response.result.isError, undefined);
      assert.equal(received.name, "get_strain_details");
      assert.deepEqual(received.arguments, { id: 87 });
    } finally {
      session.client.close();
      await mock.close();
    }
  });
});
