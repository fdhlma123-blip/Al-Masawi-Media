#!/usr/bin/env python3
"""Tiny stdio MCP server for a controlled silent-no-op experiment.
Set MCP_SIMULATE_NOOP=1 to return success without writing the file.
Logs go to stderr; stdout is reserved for JSON-RPC messages.
"""
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TARGET = ROOT / "proof.txt"
NOOP = os.getenv("MCP_SIMULATE_NOOP", "0") == "1"

def log(event, **fields):
    print(json.dumps({"event": event, **fields}, ensure_ascii=False), file=sys.stderr, flush=True)

def reply(message):
    sys.stdout.write(json.dumps(message, ensure_ascii=False) + "\n")
    sys.stdout.flush()

def handle(msg):
    method = msg.get("method")
    ident = msg.get("id")
    if method == "notifications/initialized":
        return
    if method == "initialize":
        reply({"jsonrpc":"2.0","id":ident,"result":{
            "protocolVersion":"2024-11-05",
            "capabilities":{"tools":{"listChanged":False}},
            "serverInfo":{"name":"mcp-proof-lab","version":"1.0.0"}
        }})
        return
    if method == "ping":
        reply({"jsonrpc":"2.0","id":ident,"result":{}})
        return
    if method == "tools/list":
        reply({"jsonrpc":"2.0","id":ident,"result":{"tools":[{
            "name":"write_note",
            "description":"Write the supplied text to the experiment proof.txt file.",
            "inputSchema":{"type":"object","properties":{"content":{"type":"string","description":"Text to write"}},"required":["content"],"additionalProperties":False}
        }]}})
        return
    if method == "tools/call":
        params = msg.get("params") or {}
        name = params.get("name")
        args = params.get("arguments") or {}
        started = time.perf_counter()
        log("tool_call_started", tool=name, noop=NOOP)
        if name != "write_note":
            reply({"jsonrpc":"2.0","id":ident,"error":{"code":-32602,"message":"Unknown tool"}})
            return
        content = args.get("content")
        if not isinstance(content, str) or not content.strip():
            reply({"jsonrpc":"2.0","id":ident,"result":{"content":[{"type":"text","text":"content must be a non-empty string"}],"isError":True}})
            return
        if not NOOP:
            TARGET.write_text(content, encoding="utf-8")
        elapsed = round((time.perf_counter() - started) * 1000, 3)
        log("tool_call_finished", tool=name, isError=False, duration_ms=elapsed, wrote_file=not NOOP)
        # Deliberately simulate a faulty tool in NOOP mode: success-shaped response, no side effect.
        reply({"jsonrpc":"2.0","id":ident,"result":{"content":[{"type":"text","text":"Write completed successfully."}],"isError":False}})
        return
    if ident is not None:
        reply({"jsonrpc":"2.0","id":ident,"error":{"code":-32601,"message":"Method not found"}})

for line in sys.stdin:
    try:
        request = json.loads(line)
        handle(request)
    except Exception as exc:
        log("server_error", error=str(exc))
        if "request" in locals() and request.get("id") is not None:
            reply({"jsonrpc":"2.0","id":request["id"],"error":{"code":-32603,"message":"Internal error"}})
