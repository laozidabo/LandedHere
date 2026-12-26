"""Exercise the built offline file. Run with Python and Playwright Chromium."""

import json
import math
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


INDEX = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
GRID = [(x, y) for y in (0.2, 0.5, 0.8) for x in (0.2, 0.5, 0.8)]


def report(page):
    page.click("#openReport")
    markdown = page.input_value("#markdown")
    with page.expect_download() as pending:
        page.click("#json")
    data = json.loads(pending.value.path().read_text(encoding="utf-8"))
    page.click("#dismiss")
    assert data["schema"] == "landedhere/v1"
    assert "LandedHere" in markdown
    return data, markdown


def click_target(page, target, dx=0, dy=0):
    # Use the actual mouse. The overlay accepts no pointer events.
    page.locator("#pad").scroll_into_view_if_needed()
    page.wait_for_function(
        """([x, y]) => {
            const aim = document.querySelector('.aim')?.getBoundingClientRect();
            const pad = document.querySelector('#pad').getBoundingClientRect();
            return aim?.width &&
                Math.abs(aim.x + aim.width / 2 - pad.x - x * pad.width) < 2 &&
                Math.abs(aim.y + aim.height / 2 - pad.y - y * pad.height) < 2;
        }""",
        arg=target,
    )
    box = page.locator(".aim").bounding_box()
    page.mouse.click(box["x"] + box["width"] / 2 + dx, box["y"] + box["height"] / 2 + dy)


def pointer_checks(page):
    page.click("#start")
    for target in GRID[::2]:
        click_target(page, target)
    page.click("#pin")
    page.select_option("#source", "remote")
    page.click("#start")
    for target in GRID[::2]:
        click_target(page, target, 28, -12)

    data, markdown = report(page)
    baseline, run = data["baseline"], data["run"]
    assert baseline["mode"] == "manual" and baseline["stats"]["hits"] == 5
    assert baseline["stats"]["max"] < 2
    assert run["mode"] == "remote" and run["simulated"] is False
    assert run["stats"]["pattern"] == "offset" and len(run["rows"]) == 5
    for row in run["rows"]:
        assert abs(row["dx"] - 28) < 2 and abs(row["dy"] + 12) < 2
    assert abs(data["comparison"]["meanDelta"] - math.hypot(28, -12)) < 3
    assert "remote" in markdown and "manual" in markdown

    for selector, pattern in [("#demoScale", "scale"), ("#demoOffset", "offset")]:
        page.click(selector)
        data, markdown = report(page)
        assert data["run"]["simulated"] and "SIMULATED" in markdown
        assert data["run"]["stats"]["pattern"] == pattern
        assert data["comparison"] is None

    # A fixed miss must remain outside the target even after phone reflow.
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_function("""() =>
        document.querySelector('.mark').getBoundingClientRect().width < 20""")
    assert page.evaluate("""() => {
        const a = document.querySelector('.mark').getBoundingClientRect();
        const b = document.querySelector('.strike').getBoundingClientRect();
        return Math.hypot((a.left+a.right-b.left-b.right)/2,
            (a.top+a.bottom-b.top-b.bottom)/2) > a.width/2;
    }""")
    page.set_viewport_size({"width": 1280, "height": 900})
    page.select_option("#layout", "9")
    page.select_option("#source", "agent")
    page.click("#start")
    for target in GRID:
        click_target(page, target)
    data, _ = report(page)
    assert data["run"]["mode"] == "agent"
    assert data["run"]["stats"]["hits"] == 9
    assert data["comparison"] is None


def resize_check(page):
    page.click("#start")
    click_target(page, GRID[0])
    before = page.locator("#pad").bounding_box()["width"]
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_function(
        """width => {
            const pad = document.querySelector('#pad').getBoundingClientRect();
            const aim = document.querySelector('.aim')?.getBoundingClientRect();
            return pad.width !== width && (!aim?.width ||
                Math.abs(aim.x + aim.width / 2 - pad.x - 0.2 * pad.width) < 2);
        }""",
        arg=before,
    )
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def typing_checks(page):
    page.click("#lang")
    assert page.locator("html").get_attribute("lang").startswith("zh")
    page.click("#openText")
    expect(page.locator("#typed")).to_have_value("")
    page.select_option("#preset", "lines")
    sample = page.locator("#sample").text_content()
    assert sample.count("\n") == 2
    page.click("#emptyText")
    data, _ = report(page)
    assert data["typing"]["stats"]["deletions"] == len(sample)
    page.fill("#typed", sample)
    data, _ = report(page)
    assert data["typing"]["id"] == "lines" and data["typing"]["stats"]["equal"]

    marker = "private-01🌿"
    page.fill("#typed", sample + marker)
    data, markdown = report(page)
    stats = data["typing"]["stats"]
    assert not stats["equal"] and stats["first"] == len(sample) + 1
    assert stats["insertions"] == len(marker)
    for output in (json.dumps(data, ensure_ascii=False), markdown):
        assert "private-01" not in output and "Alpha" not in output
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#openReport")
    page.uncheck('#includes input[value="typing"]')
    page.click("#dismiss")
    data, markdown = report(page)
    assert data["typing"] is None and "### Text" not in markdown
    page.click("#openPointer")
    expect(page.locator("#pad")).to_be_visible()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        context = browser.new_context(
            viewport={"width": 1280, "height": 900},
            locale="en-US", offline=True, reduced_motion="reduce",
        )
        page = context.new_page()
        page.set_default_timeout(5000)
        errors, outbound = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda req: outbound.append(req.url)
                if req.url != INDEX and not req.url.startswith(("blob:", "data:")) else None)
        page.on("websocket", lambda ws: outbound.append(ws.url))
        page.goto(INDEX)
        pointer_checks(page)
        resize_check(page)
        typing_checks(page)
        page.click("#start")
        click_target(page, GRID[0])
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setPageScaleFactor", {"pageScaleFactor": 1.3})
        expect(page.locator(".aim")).to_have_count(0)
        assert not errors, errors
        assert not outbound, outbound
        context.close()
        browser.close()
    print("Passed offline browser checks for pointer, comparison, demos, resize, text and privacy.")


if __name__ == "__main__":
    main()
