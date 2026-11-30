import { appendFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

function getInput(name, fallback = '') {
  const key = `INPUT_${name.replace(/ /g, '_').toUpperCase()}`;
  const val = process.env[key];
  return val !== undefined && val !== '' ? val.trim() : fallback;
}

function setOutput(name, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  if (!outFile) return;
  const delim = `EOF_${randomBytes(8).toString('hex')}`;
  appendFileSync(outFile, `${name}<<${delim}\n${value}\n${delim}\n`, 'utf8');
}

async function parseMcpResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`MCP HTTP ${response.status}: ${text.slice(0, 400)}`);
  }
  if (contentType.includes('text/event-stream')) {
    const dataLines = text
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .filter(Boolean);
    if (dataLines.length === 0) {
      throw new Error('Empty SSE stream from MCP server');
    }
    return JSON.parse(dataLines[dataLines.length - 1]);
  }
  return JSON.parse(text);
}

export async function callFlashMcp({ endpoint, tool, args }) {
  const baseHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'User-Agent': 'flash-venture-intelligence-action/1.0.0',
  };

  const initRes = await fetch(endpoint, {
    method: 'POST',
    headers: baseHeaders,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'flash-venture-intelligence-action', version: '1.0.0' },
      },
    }),
  });
  const sessionId = initRes.headers.get('mcp-session-id');
  await parseMcpResponse(initRes);

  const callHeaders = sessionId
    ? { ...baseHeaders, 'Mcp-Session-Id': sessionId }
    : baseHeaders;

  const callRes = await fetch(endpoint, {
    method: 'POST',
    headers: callHeaders,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: tool,
        arguments: args,
      },
    }),
  });
  const rpcBody = await parseMcpResponse(callRes);
  if (rpcBody.error) {
    throw new Error(`MCP JSON-RPC error: ${JSON.stringify(rpcBody.error)}`);
  }
  const result = rpcBody.result || {};
  const textContent = (result.content || [])
    .filter((c) => c && c.type === 'text')
    .map((c) => c.text)
    .join('\n');

  if (result.isError) {
    throw new Error(`MCP tool returned error: ${textContent}`);
  }
  return textContent || JSON.stringify(result);
}

async function main() {
  const endpoint = getInput('endpoint', 'https://api.flash.zone/mcp');
  const tool = getInput('tool', 'benchmark_burn_decile');
  const rawArgs = getInput('arguments_json') || getInput('arguments-json');

  if (!rawArgs) {
    throw new Error('Missing required input: arguments_json');
  }
  let parsedArgs;
  try {
    parsedArgs = JSON.parse(rawArgs);
  } catch (err) {
    throw new Error(`Invalid arguments-json: ${err.message}`);
  }

  const outputText = await callFlashMcp({ endpoint, tool, args: parsedArgs });
  setOutput('result-json', outputText);

  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    appendFileSync(
      summaryPath,
      `### FLASH Venture Intelligence (\`${tool}\`)\n\n\`\`\`json\n${outputText}\n\`\`\`\n`,
      'utf8'
    );
  }
  console.log(outputText);
}

const isEntrypoint =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isEntrypoint) {
  main().catch((err) => {
    console.error(`::error::${err.message}`);
    process.exit(1);
  });
}
