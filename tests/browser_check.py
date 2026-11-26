"""Real local HTTP Playwright smoke, interaction, RTL, reduced-motion, and axe-core accessibility verification."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
OUT = ROOT / "verification"
OUT.mkdir(exist_ok=True)
AXE_PATH = ROOT / "node_modules" / "axe-core" / "axe.min.js"

PORT = int(os.environ.get("TEST_PORT", "4399"))
BASE = f"http://127.0.0.1:{PORT}"

checks: list[dict[str, object]] = []


def check(name: str, condition: bool, detail: str = "") -> None:
    entry: dict[str, object] = {"test": name, "pass": bool(condition)}
    if detail:
        entry["detail"] = detail
    checks.append(entry)
    if not condition:
        raise AssertionError(f"{name}: {detail}" if detail else name)


def wait_for_server(url: str, timeout_s: float = 10.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.15)
    raise RuntimeError(f"Preview server did not become ready at {url}")


def run() -> None:
    server_env = {**os.environ, "HOST": "127.0.0.1", "PORT": str(PORT), "PREVIEW_DIR": str(DIST)}
    proc = subprocess.Popen(
        ["node", str(ROOT / "scripts" / "serve.mjs")],
        cwd=str(ROOT),
        env=server_env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        wait_for_server(f"{BASE}/en/")
        axe_source = AXE_PATH.read_text(encoding="utf-8") if AXE_PATH.exists() else ""

        with sync_playwright() as p:
            launch_kwargs: dict[str, object] = {"args": ["--no-sandbox"]}
            linux_chromium = Path("/usr/bin/chromium")
            if linux_chromium.exists():
                launch_kwargs["executable_path"] = str(linux_chromium)
            browser = p.chromium.launch(**launch_kwargs)

            context = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
            page = context.new_page()
            page.set_default_timeout(4000)

            page_errors: list[str] = []
            failed_requests: list[str] = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on("requestfailed", lambda req: failed_requests.append(f"{req.url}: {req.failure}"))

            # 1. English homepage + omnichannel explorer
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            page.screenshot(path=str(OUT / "remediated-home-desktop.png"), full_page=True)
            check("English homepage has one H1", page.locator("h1").count() == 1)
            page.locator('[data-channel="website"]').click()
            check(
                "Omnichannel explorer switches active panel",
                page.locator('[data-panel="website"]').is_visible()
                and not page.locator('[data-panel="identity"]').is_visible(),
            )

            # 2. Responsive widths across EN & AR
            for width in (320, 390, 768, 1024, 1440):
                for locale in ("en", "ar"):
                    page.set_viewport_size({"width": width, "height": 844})
                    page.goto(f"{BASE}/{locale}/", wait_until="networkidle")
                    no_overflow = page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                    check(f"{locale} {width}px no horizontal overflow", bool(no_overflow))

            # 3. Mobile navigation & Escape close
            page.set_viewport_size({"width": 390, "height": 844})
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            page.screenshot(path=str(OUT / "remediated-home-mobile.png"), full_page=True)
            page.locator(".menu-toggle").click()
            check("Mobile navigation opens", page.locator("#navigation").is_visible())
            page.keyboard.press("Escape")
            check("Escape closes mobile navigation", not page.locator("#navigation").is_visible())

            # 4. Arabic RTL
            page.goto(f"{BASE}/ar/", wait_until="networkidle")
            page.screenshot(path=str(OUT / "remediated-home-arabic.png"), full_page=True)
            check("Arabic HTML dir=rtl", page.locator("html").get_attribute("dir") == "rtl")

            # 5. Service discovery & case study navigation
            page.set_viewport_size({"width": 1440, "height": 1000})
            page.goto(f"{BASE}/en/services/", wait_until="networkidle")
            page.locator('a[href="/en/services/branding/"]').first.click()
            page.wait_for_load_state("networkidle")
            check("Service detail page navigates cleanly", "/en/services/branding/" in page.url)

            # 6. Portfolio filters, reset & case page
            page.goto(f"{BASE}/en/work/", wait_until="networkidle")
            check("19 portfolio projects displayed", page.locator("[data-count]").inner_text() == "19")
            page.locator('[data-filter="industry"]').select_option("Technology")
            check("Industry filter applies", page.locator("[data-count]").inner_text() == "2")
            page.locator('[data-filter="discipline"]').select_option("ecommerce")
            check("Combined filter shows empty state when 0 match", page.locator("[data-empty]").is_visible())
            page.locator("[data-reset]").click()
            check("Reset restores all 19 cards", page.locator("[data-count]").inner_text() == "19")

            page.goto(f"{BASE}/en/work/sendian-group/", wait_until="networkidle")
            check("Case study page has demo badge in preview", page.locator(".demo-tag").count() >= 1)

            # 7. Insights navigation
            page.goto(f"{BASE}/en/insights/", wait_until="networkidle")
            page.locator('a[href="/en/insights/connected-marketing/"]').first.click()
            page.wait_for_load_state("networkidle")
            check("Insights article renders", page.locator("article.prose h2").count() >= 1)

            # 8. Simulated contact flow
            page.goto(f"{BASE}/en/contact/", wait_until="networkidle")
            form = page.locator("[data-demo-form]")
            form.locator("input").nth(0).fill("Test User")
            form.locator("input").nth(1).fill("Test Company")
            form.locator("input").nth(2).fill("test@example.invalid")
            form.locator("select").select_option(index=1)
            form.locator("textarea").fill("Preview only")
            form.locator("button").click()
            check(
                "Demo form confirms no submission",
                "No data was sent" in page.locator("[data-demo-status]").inner_text(),
            )

            # 9. Reduced motion
            page.emulate_media(reduced_motion="reduce")
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            scroll_behavior = page.evaluate("getComputedStyle(document.documentElement).scrollBehavior")
            check("Reduced motion disables smooth scroll", scroll_behavior == "auto")

            # 10. Automated axe-core accessibility check (critical & serious)
            if axe_source:
                for route in ("/en/", "/ar/", "/en/work/", "/en/contact/"):
                    page.goto(f"{BASE}{route}", wait_until="networkidle")
                    page.add_script_tag(content=axe_source)
                    axe_res = page.evaluate("async () => await axe.run()")
                    bad = [
                        v["id"]
                        for v in axe_res.get("violations", [])
                        if v.get("impact") in ("critical", "serious")
                    ]
                    check(f"axe-core 0 critical/serious on {route}", len(bad) == 0, ", ".join(bad))
            else:
                check("axe-core bundle available", False, f"Missing {AXE_PATH}")

            # 11. No-JS graceful degradation
            nojs_ctx = browser.new_context(java_script_enabled=False, viewport={"width": 1440, "height": 1000})
            nojs_page = nojs_ctx.new_page()
            nojs_page.goto(f"{BASE}/en/", wait_until="networkidle")
            check(
                "No-JS all 6 channel panels readable",
                all(nojs_page.locator("[data-panel]").nth(i).is_visible() for i in range(6)),
            )
            check("No-JS navigation visible", nojs_page.locator("#navigation").is_visible())
            nojs_ctx.close()

            check("Zero browser JS errors", len(page_errors) == 0, "; ".join(page_errors))
            check("Zero failed local network requests", len(failed_requests) == 0, "; ".join(failed_requests))

            context.close()
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()

    (OUT / "browser-check.json").write_text(json.dumps(checks, indent=2) + "\n", encoding="utf-8")
    print(f"{len(checks)} browser & accessibility checks passed")


if __name__ == "__main__":
    try:
        run()
    except Exception as exc:
        (OUT / "browser-check.json").write_text(json.dumps(checks, indent=2) + "\n", encoding="utf-8")
        print(f"Browser verification failed: {exc}", file=sys.stderr)
        sys.exit(1)
