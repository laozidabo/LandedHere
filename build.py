"""Assemble the distributable file. Uses Python's standard library only."""
from pathlib import Path
import argparse
import re
import sys

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DEST = ROOT / "index.html"

def assemble():
    template = (SRC / "page.html").read_text(encoding="utf-8")
    files = ("style.css", "metrics.js", "text.js", "report.js", "app.js")
    for name in files:
        token = "/* " + name + " */"
        assert template.count(token) == 1, f"Missing or duplicate marker for {name}"
        data = (SRC / name).read_text(encoding="utf-8")
        if re.search(r"</(?:script|style)\b", data, flags=re.I):
            raise ValueError(f"Unexpected end tag in {name}")
        template = template.replace(token, data.rstrip())
    license_text = (ROOT / "LICENSE").read_text(encoding="utf-8")
    if "--" in license_text:
        raise ValueError("License text contains an HTML comment delimiter")
    return template.replace("</html>", "<!--\n" + license_text + "-->\n</html>").encode("utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the bundle is stale")
    args = parser.parse_args()
    result = assemble()
    if args.check:
        if not DEST.exists() or result != DEST.read_bytes():
            sys.exit("index.html is stale. Run python3 build.py")
    else:
        DEST.write_bytes(result)
    print(f"index.html · {len(result)} bytes")
