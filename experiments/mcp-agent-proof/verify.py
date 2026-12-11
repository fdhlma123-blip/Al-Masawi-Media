#!/usr/bin/env python3
"""Independent postcondition check for the MCP proof experiment."""
import hashlib
import sys
from pathlib import Path

target = Path(__file__).with_name("proof.txt")
expected = "MCP execution verified"
if not target.is_file():
    print("VERIFY_FAIL: proof.txt does not exist")
    sys.exit(2)
actual = target.read_text(encoding="utf-8")
if actual != expected:
    print("VERIFY_FAIL: file content differs")
    sys.exit(3)
digest = hashlib.sha256(target.read_bytes()).hexdigest()
print(f"VERIFY_PASS: bytes={target.stat().st_size} sha256={digest}")
