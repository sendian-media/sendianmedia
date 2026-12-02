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
            page.set_default_timeout(10000)

            page_errors: list[str] = []
            failed_requests: list[str] = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on("console", lambda msg: page_errors.append(msg.text) if msg.type == "error" else None)
            # ERR_ABORTED means a navigation cancelled the request; it is not a broken asset.
            page.on(
                "requestfailed",
                lambda req: (
                    failed_requests.append(f"{req.url}: {req.failure}")
                    if "ERR_ABORTED" not in (req.failure or "")
                    else None
                ),
            )
            page.add_init_script('''
                window.modelDraws = 0;
                const draw = WebGL2RenderingContext.prototype.drawArrays;
                WebGL2RenderingContext.prototype.drawArrays = function(...args) {
                    window.modelDraws++;
                    return draw.apply(this, args);
                };
            ''')

            # 1. English homepage + omnichannel explorer

            page.goto(f"{BASE}/en/", wait_until="networkidle")
            page.wait_for_selector('[data-hero-model][data-state="ready"]', timeout=20000)
            check("Real GLB WebGL canvas initializes", page.locator('.model-canvas').evaluate('(canvas) => canvas.getContext("webgl2") !== null'))
            check("Emblem is a keyboard-operable button", page.locator('.model-canvas').get_attribute('role') == 'button' and page.locator('.model-canvas').get_attribute('tabindex') == '0')
            model_url = page.locator('[data-hero-model]').get_attribute('data-model-src')
            model_response = context.request.get(f'{BASE}{model_url}')
            check("Hero serves the exact supplied GLB locally", model_response.status == 200 and model_response.body() == (ROOT / 'docs/design-references/sendian-media-thumbnail.glb').read_bytes())
            check("Requested visual details and globe backdrop are absent", page.locator('.globe-controls, .hero-copy .eyebrow > span, .hero-panel-index, .hero-caption, .globe-background, .globe-shading').count() == 0)
            page.screenshot(path=str(OUT / 'hero-model-desktop.png'))

            # Meridian-style selected-work slider
            page.evaluate('document.querySelector("#work").scrollIntoView({behavior: "instant", block: "start"})')
            page.wait_for_timeout(450)
            check("Statement heading reveals on scroll", page.locator('#work').get_attribute('data-reveal-view') == 'in' and page.locator('.work-title').is_visible())
            slider = page.locator('[data-work-slider]')
            next_btn = page.locator('[data-work-next]')
            check("Slider arrows navigate", next_btn.is_enabled() and page.locator('.work-arrows').is_visible())
            centred = slider.evaluate('(el) => { const s = [...el.querySelectorAll(".work-slide")][4].getBoundingClientRect(); return Math.abs((s.left + s.width / 2) - innerWidth / 2) < 2; }')
            check("Strip rests with a card centred and copies peeking on both sides", centred)
            check("Neighbouring cards' titles fade out at rest", page.locator('.work-group').nth(1).locator('.work-copy').nth(1).evaluate('(el) => Number(el.style.opacity) === 0'))
            next_btn.click()
            page.wait_for_timeout(700)
            check("Slider actually moved toward the next slide", slider.evaluate('(el) => Math.abs(el.scrollLeft) % 1000 !== 0'))
            page.mouse.move(700, 400)
            page.mouse.down()
            page.mouse.move(200, 400, steps=8)
            page.mouse.up()
            check("Pointer drag scrolls the slider", slider.evaluate('(el) => Math.abs(el.scrollLeft)') > 100)
            check("Parallax shifts card artwork", page.locator('.work-media img').nth(1).evaluate('(img) => img.style.transform !== ""'))

            # Approach steps (TitanGate-style manifesto grid)
            page.evaluate('document.querySelector("[data-steps]").scrollIntoView({behavior: "instant", block: "center"})')
            page.wait_for_timeout(1800)
            steps = page.locator('[data-steps] .step')
            check("Approach steps render every process stage", steps.count() == 5)
            check(
                "Stage numerals are cropped by a short mask",
                page.locator('[data-steps] .number-mask').first.evaluate(
                    '(el) => el.getBoundingClientRect().height < el.firstElementChild.getBoundingClientRect().height'
                ),
            )
            check(
                "Stage numerals slide up into view once revealed",
                page.locator('[data-steps]').get_attribute('class').find('is-revealed') >= 0
                and page.locator('[data-steps] .step-number').first.evaluate(
                    '(el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42 === 0'
                ),
            )
            check(
                "Stage copy pairs a solid title with a gradient description",
                page.locator('[data-steps] .copy').first.evaluate(
                    '''(el) => {
                        const transparent = (v) => v === "transparent" || v === "rgba(0, 0, 0, 0)";
                        const h3 = getComputedStyle(el.querySelector("h3"));
                        const p = getComputedStyle(el.querySelector("p"));
                        return !transparent(h3.webkitTextFillColor)
                            && transparent(p.webkitTextFillColor)
                            && p.backgroundImage.includes("gradient")
                            && (p.backgroundClip === "text" || p.webkitBackgroundClip === "text");
                    }'''
                ),
            )

            page.evaluate('window.scrollTo({top: 0, behavior: "instant"})')
            page.wait_for_timeout(400)

            # Compact header: shrinks and fades on scroll down, restores on scroll up
            page.evaluate('window.scrollTo({top: 0, behavior: "instant"})')
            page.wait_for_timeout(300)
            page.mouse.move(700, 400)
            page.mouse.wheel(0, 900)
            page.wait_for_timeout(900)
            check(
                "Header compacts when scrolling down",
                page.locator('.site-header').get_attribute('data-compact') is not None
                and page.locator('.header-surface').evaluate('(el) => el.getBoundingClientRect().height < 70')
                and float(page.locator('.header-surface').evaluate('(el) => getComputedStyle(el).opacity')) < 0.6,
            )
            page.mouse.wheel(0, -300)
            page.wait_for_timeout(900)
            check(
                "Header restores when scrolling up",
                page.locator('.site-header').get_attribute('data-compact') is None
                and page.locator('.header-surface').evaluate('(el) => el.getBoundingClientRect().height === 96'),
            )
            page.evaluate('window.scrollTo({top: 0, behavior: "instant"})')
            page.wait_for_timeout(600)

            # Lenis smooth scrolling (configured like the reference site)
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            page.wait_for_function('() => document.documentElement.dataset.smooth === "on"', timeout=8000)
            check(
                "Lenis starts on desktop and tags the document",
                page.evaluate('document.documentElement.classList.contains("lenis")'),
            )
            page.mouse.move(700, 500)
            page.mouse.wheel(0, 600)
            page.wait_for_timeout(120)
            mid = page.evaluate('scrollY')
            page.wait_for_timeout(600)
            settled = page.evaluate('scrollY')
            check("Lenis eases wheel scrolling", settled > mid > 0)
            page.evaluate('window.scrollTo({top: 3000, behavior: "instant"})')
            page.wait_for_timeout(400)
            check(
                "Programmatic scroll jumps are not dragged back by Lenis",
                abs(page.evaluate('scrollY') - 3000) <= 2,
            )

            # Scroll-reactive marquee (fresh load: the velocity accumulator must not
            # inherit momentum from the slider block's scroll jumps)
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            ticker = page.locator('.ticker')
            page.evaluate('window.scrollTo({top: 100, behavior: "instant"})')
            page.wait_for_function('document.querySelector(".ticker").dataset.running === "true"')
            check("Marquee activates with JS", ticker.get_attribute('data-running') == 'true' and ticker.locator("[data-marquee-group='b']").is_visible())
            tx = lambda: page.evaluate('() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector("[data-marquee-track]")).transform).m41')
            wait = lambda ms: page.wait_for_timeout(ms)
            d1 = tx()
            wait(400)
            before_scroll = tx()
            check("Marquee drifts continuously", before_scroll != d1)
            page.mouse.wheel(0, 600)
            wait(200)
            during = tx()
            check("Scroll accelerates the marquee", during != before_scroll)
            v_down = during - before_scroll
            page.mouse.wheel(0, -600)
            wait(350)
            v_up = tx() - during
            check("Scroll direction reverses marquee motion", v_up > v_down)
            page.screenshot(path=str(OUT / "remediated-home-desktop.png"), full_page=True)
            draws = page.evaluate('window.modelDraws')
            page.wait_for_function('(previous) => window.modelDraws > previous + 2', arg=draws)
            check("Emblem performs real animated WebGL draw calls", True)
            page.locator('.model-canvas').focus()
            page.keyboard.press('Space')
            check("Space key pauses the canvas control", page.locator('[data-hero-model]').get_attribute('data-running') == 'false' and page.locator('.model-canvas').get_attribute('aria-pressed') == 'true')
            draws = page.evaluate('window.modelDraws')
            page.wait_for_timeout(150)
            check("Paused emblem does not keep drawing", page.evaluate('window.modelDraws') == draws)
            before = page.locator('.model-canvas').screenshot()
            page.keyboard.press('ArrowRight')
            after = page.locator('.model-canvas').screenshot()
            check("Keyboard rotates the paused 3D emblem", before != after)
            box = page.locator('.model-canvas').bounding_box()
            page.mouse.move(box['x'] + box['width'] * 0.2, box['y'] + box['height'] * 0.35)
            before = page.locator('.model-canvas').screenshot()
            page.mouse.down()
            page.mouse.move(box['x'] + box['width'] * 0.35, box['y'] + box['height'] * 0.25, steps=8)
            page.mouse.up()
            after = page.locator('.model-canvas').screenshot()
            check("Pointer drag rotates the paused 3D emblem", before != after)
            page.locator('.model-canvas').focus()
            page.keyboard.press('Enter')
            page.mouse.move(0, 0)
            page.wait_for_function('document.querySelector("[data-hero-model]").dataset.running === "true"')
            check("Enter resumes the canvas control animation", page.locator('.model-canvas').get_attribute('aria-pressed') == 'false')
            page.locator('footer').scroll_into_view_if_needed()
            page.wait_for_function('document.querySelector("[data-hero-model]").dataset.running === "false"')
            check("Offscreen emblem stops rendering", True)
            page.evaluate('window.scrollTo(0, 0)')
            page.wait_for_function('document.querySelector("[data-hero-model]").dataset.running === "true"')
            page.evaluate('document.querySelector(".model-canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()')
            page.wait_for_selector('[data-hero-model][data-state="fallback"]')
            check("Context loss restores the static emblem fallback", page.locator('.model-fallback').is_visible() and page.locator('.model-canvas').is_hidden())
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            check("English homepage has one H1", page.locator("h1").count() == 1)
            # Connected thinking: the scroll-pinned channel scene
            page.evaluate('''() => {
                const title = document.querySelectorAll('[data-connect-title]')[2];
                const rect = title.getBoundingClientRect();
                // 8px past the centre keeps the boundary case out of the assertion.
                window.scrollBy({top: rect.top + rect.height / 2 - innerHeight / 2 + 8, behavior: 'instant'});
            }''')
            page.wait_for_timeout(250)
            check(
                "Connected thinking pins a scroll-driven scene on desktop",
                page.locator('[data-connect]').get_attribute("data-connect-mode") == "pinned"
                and page.locator('.connect-pinned').is_visible()
                and not page.locator('.connect-list').is_visible(),
            )
            check(
                "The pinned scene advances to the title at the viewport centre",
                page.locator('[data-connect-top]')
                .nth(2)
                .evaluate('(el) => el.classList.contains("is-active")')
                and page.locator('[data-connect-bottom]')
                .nth(2)
                .evaluate('(el) => el.classList.contains("is-active")')
                and page.locator('[data-connect-top]')
                .nth(0)
                .evaluate('(el) => el.classList.contains("is-exit")'),
            )
            roll = page.locator('[data-connect-roll]').evaluate(
                '(el) => Number(el.style.getPropertyValue("--roll"))'
            )
            check("Number roller tracks the scene progress", 2 <= roll < 3, f"--roll={roll}")
            check(
                "Copy is split into staggered words with inactive slides hidden",
                page.locator('[data-connect-top] .split-word').count() >= 30
                and page.locator('[data-connect-top]')
                .nth(5)
                .locator('.split-word')
                .first.evaluate('(el) => getComputedStyle(el).opacity') == '0',
            )

            # Capabilities grid: light surface, scroll reveal, parallax
            page.locator('.caps-head').scroll_into_view_if_needed()
            page.wait_for_function(
                '() => document.querySelector(".caps-head").classList.contains("is-in")'
                ' && Number(getComputedStyle(document.querySelector(".caps-line")).opacity) > 0.9',
                timeout=8000,
            )
            check(
                "Capabilities section renders six linked service cards",
                page.locator('[data-caps-card]').count() == 6
                and page.locator('[data-caps-card][href*="/services/"]').count() == 6,
            )
            check(
                "Capabilities heading and cards reveal on scroll",
                page.locator('.caps-head').evaluate('(el) => el.classList.contains("is-in")')
                and page.locator('.caps-line').first.evaluate(
                    '(el) => Number(getComputedStyle(el).opacity) > 0.9'
                )
                and page.locator('[data-caps-card]').first.evaluate(
                    '(el) => el.classList.contains("is-in")'
                ),
            )
            parallax_before = page.locator('[data-caps-parallax]').first.evaluate(
                '(el) => el.style.getPropertyValue("--parallax")'
            )
            page.evaluate('window.scrollBy({top: 400, behavior: "instant"})')
            page.wait_for_timeout(300)
            parallax_after = page.locator('[data-caps-parallax]').first.evaluate(
                '(el) => el.style.getPropertyValue("--parallax")'
            )
            check(
                "Capability imagery parallaxes with scroll",
                parallax_before != "" and parallax_before != parallax_after,
                f"{parallax_before} -> {parallax_after}",
            )

            # Clients wall: fixtures only, and marked as such
            page.evaluate('''() => {
                const s = document.querySelector('.clients');
                s && s.scrollIntoView({block: 'start', behavior: 'instant'});
            }''')
            page.wait_for_timeout(200)
            check(
                "Home clients wall shows nine logo marks",
                page.locator(".logo-wall__item").count() == 9
                and page.locator(".logo-wall img").count() == 9
                and page.locator(".clients-title").inner_text().strip().lower()
                == "clients & partnerships",
            )
            check(
                "Clients wall title uses the site heading treatment",
                page.locator(".clients-title").evaluate(
                    '''(el) => {
                        const s = getComputedStyle(el);
                        const heading = getComputedStyle(document.documentElement)
                            .getPropertyValue("--heading").split(",")[0].replace(/['"]/g, "").trim();
                        return s.fontWeight === "500" && s.textAlign === "center"
                            && s.fontFamily.includes(heading)
                            && Math.abs(parseFloat(s.letterSpacing) + parseFloat(s.fontSize) * 0.045) < 1;
                    }'''
                ),
            )
            page.wait_for_function(
                '''() => [...document.querySelectorAll('[data-logo-target]')]
                    .some((el) => Number(getComputedStyle(el).opacity) < 0.99)''',
                timeout=8000,
            )
            check("Clients wall cycles a logo mark", True)
            page.goto(f"{BASE}/en/services/", wait_until="networkidle")
            check(
                "Clients wall also renders on the services page",
                page.locator(".logo-wall__item").count() == 9,
            )

            # 2. Responsive widths across EN & AR
            for width in (320, 375, 390, 768, 1024, 1440):
                for locale in ("en", "ar"):
                    page.set_viewport_size({"width": width, "height": 844})
                    page.goto(f"{BASE}/{locale}/", wait_until="networkidle")
                    no_overflow = page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                    check(f"{locale} {width}px no horizontal overflow", bool(no_overflow))
                    card_styles = page.locator('.ticker-card').first.evaluate('''(card) => {
                        const frame = getComputedStyle(card);
                        const text = getComputedStyle(card.querySelector('.ticker-term'));
                        return { color: text.color, image: text.backgroundImage, padding: frame.padding,
                                 gradient: frame.backgroundImage, shadow: frame.boxShadow };
                    }''')
                    check(
                        f'{locale} {width}px marquee has white text and a subtle one-pixel gradient frame',
                        card_styles['color'] == 'rgb(255, 255, 255)' and card_styles['image'] == 'none'
                        and card_styles['padding'] == '1px' and 'linear-gradient(240deg' in card_styles['gradient']
                        and card_styles['shadow'] == 'none',
                    )
                    check(
                        f'{locale} {width}px marquee exposes only five disciplines to assistive technology',
                        page.locator('[data-marquee-group="a"] .ticker-term').count() == 5
                        and page.locator('[data-marquee-group="b"]').get_attribute('aria-hidden') == 'true'
                        and page.locator('[data-marquee-group="c"]').get_attribute('aria-hidden') == 'true',
                    )
                    hero = page.locator('.home-hero')
                    hero.locator('.hero-visual').scroll_into_view_if_needed()
                    page.wait_for_selector('[data-hero-model][data-state="ready"]', timeout=20000)
                    check(f'{locale} {width}px GLB renders instead of the fallback', hero.locator('.model-canvas').is_visible() and hero.locator('.model-fallback').is_hidden())
                    if width == 390:
                        hero.locator('.hero-visual').screenshot(path=str(OUT / f'hero-model-{locale}-mobile.png'))
                    check(
                        f"{locale} {width}px hero actions and existing artwork render",
                        hero.locator(f'a[href="/{locale}/work/"]').is_visible()
                        and hero.locator(f'a[href="/{locale}/contact/"]').is_visible()
                        and hero.locator('.hero-art').evaluate('(img) => img.complete && img.naturalWidth > 0'),
                    )
                    panel = hero.locator('.hero-panel').bounding_box()
                    check(
                        f"{locale} {width}px hero panel stays within viewport",
                        panel is not None and panel['x'] >= 0 and panel['x'] + panel['width'] <= width,
                    )
                    if width == 1440:
                        copy = hero.locator('.hero-copy').bounding_box()
                        visual = hero.locator('.hero-visual').bounding_box()
                        check(
                            f"{locale} desktop hero follows reading direction",
                            copy is not None and visual is not None
                            and (copy['x'] < visual['x'] if locale == 'en' else copy['x'] > visual['x']),
                        )

            for height in (600, 800, 1000, 1200):
                page.set_viewport_size({"width": 1440, "height": height})
                for locale in ('en', 'ar'):
                    page.goto(f'{BASE}/{locale}/', wait_until='networkidle')
                    hero = page.locator('.home-hero').bounding_box()
                    check(
                        f'{locale} desktop hero matches reference height at {height}px',
                        hero is not None and abs(hero['y'] + hero['height'] - min(height, 1000)) <= 1,
                    )

            # Hero actions remain keyboard-accessible and resolve to local routes.
            for locale in ('en', 'ar'):
                for route in ('work', 'contact'):
                    page.goto(f'{BASE}/{locale}/', wait_until='networkidle')
                    action = page.locator(f'.hero-actions a[href="/{locale}/{route}/"]')
                    action.focus()
                    page.keyboard.press('Tab')
                    page.keyboard.press('Shift+Tab')
                    check(
                        f'{locale} hero {route} action has visible keyboard focus',
                        action.evaluate('(el) => el === document.activeElement && getComputedStyle(el).outlineStyle !== "none"'),
                    )
                    page.keyboard.press('Enter')
                    page.wait_for_url(f'{BASE}/{locale}/{route}/')
                    page.wait_for_load_state('networkidle')
                    check(f'{locale} hero {route} action navigates locally', page.url == f'{BASE}/{locale}/{route}/')

            # Philosophy ASCII backdrop (GradientASCII port)
            page.goto(f'{BASE}/en/', wait_until='networkidle')
            page.evaluate('document.querySelector("[data-philosophy]").scrollIntoView({behavior: "instant", block: "center"})')
            page.wait_for_function('document.querySelector("[data-philosophy]").dataset.glow !== undefined', timeout=15000)
            check(
                "Philosophy ASCII backdrop runs on WebGL2",
                page.locator('[data-philosophy]').get_attribute('data-glow') == 'live'
                and page.locator('[data-philosophy] canvas').evaluate('(c) => c.width > 0 && c.height > 0'),
            )
            check(
                "Philosophy copy stays above the backdrop",
                page.locator('.philosophy h2').is_visible()
                and page.locator('.philosophy-glow').evaluate('(el) => Number(getComputedStyle(el).zIndex) < Number(getComputedStyle(document.querySelector(".philosophy-inner")).zIndex)'),
            )

            # Cloned footer: inset panel, glow, newsletter stub, back-to-top
            page.locator('footer').scroll_into_view_if_needed()
            page.wait_for_timeout(300)
            check(
                "Footer renders the cloned four-column structure",
                page.locator('.footer-grid > .footer-col').count() == 3
                and page.locator('.footer-brand').count() == 1
                and page.locator('.footer-title').count() == 3,
            )
            check(
                "Footer keeps the inset panel frame",
                page.locator('.footer-panel').evaluate(
                    '(el) => getComputedStyle(el).right === "40px" && getComputedStyle(el).bottom === "40px"'
                ),
            )
            check(
                "Footer glow layer is a soft warm radial stack",
                page.locator('.footer-glow').evaluate(
                    '(el) => { const s = getComputedStyle(el); return s.backgroundImage.split("radial-gradient").length - 1 >= 2 && s.filter !== "none"; }'
                ),
            )
            page.evaluate(
                """() => { const i = document.querySelector('.footer-subscribe input'); i.value = 'reader@example.invalid'; document.querySelector('.footer-subscribe').requestSubmit(); }"""
            )
            page.wait_for_timeout(150)
            check(
                "Footer newsletter is a local stub that sends nothing",
                "No data was sent" in page.locator('.footer-status').inner_text() and page.url.endswith('/en/'),
            )
            check(
                "Footer back-to-top link reaches the page top anchor",
                page.locator('.footer-socials a[href="#top"]').count() == 1
                and page.locator('#top').count() == 1,
            )

            # 3. Mobile navigation & Escape close
            page.set_viewport_size({"width": 390, "height": 844})
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            page.screenshot(path=str(OUT / "remediated-home-mobile.png"), full_page=True)
            page.locator(".menu-toggle").click()
            check("Mobile navigation opens", page.locator("#navigation").is_visible())
            page.keyboard.press("Escape")
            check("Escape closes mobile navigation", not page.locator("#navigation").is_visible())
            check("Mobile work slider hides its arrows", page.locator(".work-arrows").is_hidden() and page.locator(".work-slide").nth(4).is_visible())

            # 4. Arabic RTL
            page.goto(f"{BASE}/ar/", wait_until="networkidle")
            page.screenshot(path=str(OUT / "remediated-home-arabic.png"), full_page=True)
            check("Arabic HTML dir=rtl", page.locator("html").get_attribute("dir") == "rtl")
            page.set_viewport_size({"width": 1440, "height": 1000})
            page.evaluate('document.querySelector("[data-steps]").scrollIntoView({behavior: "instant", block: "center"})')
            page.wait_for_timeout(400)
            check(
                "Arabic approach steps mirror the stage order",
                page.locator('[data-steps]').evaluate(
                    '''(el) => {
                        const numbers = [...el.querySelectorAll(".step-number")].map(n => n.getBoundingClientRect().left);
                        return numbers.length === 5 && numbers[0] > numbers[4];
                    }'''
                ),
            )

            # 5. Service discovery & case study navigation
            page.set_viewport_size({"width": 1440, "height": 1000})
            page.goto(f"{BASE}/en/services/", wait_until="networkidle")
            page.locator('a[href="/en/services/branding/"]').first.click()
            page.wait_for_load_state("networkidle")
            check("Service detail page navigates cleanly", "/en/services/branding/" in page.url)

            # 6. Portfolio: reference page-header, three-column grid, category filter
            page.goto(f"{BASE}/en/work/", wait_until="networkidle")
            page.wait_for_timeout(300)
            check(
                "Portfolio hero reproduces the reference page-header",
                page.locator(".ref-h1").count() == 1
                and page.locator(".ref-h1").evaluate(
                    '''(el) => {
                        const s = getComputedStyle(el);
                        const span = getComputedStyle(el.querySelector("span"));
                        return s.fontSize === "80px" && s.fontWeight === "600"
                            && s.textTransform === "uppercase" && s.letterSpacing === "1px"
                            && span.fontWeight === "200";
                    }'''
                ),
            )
            check(
                "Portfolio hero runs the ASCII field above and below the title",
                page.locator("[data-ascii-field]").count() == 2
                and page.locator("[data-ascii-field]").first.get_attribute("data-glow") == "live"
                and page.locator("[data-ascii-canvas]")
                .first.evaluate("(c) => c.width > 0 && c.height > 0")
                and "linear-gradient"
                in page.locator("[data-ascii-field]")
                .first.evaluate("(el) => getComputedStyle(el).maskImage"),
            )
            check(
                "Portfolio grid lays 19 projects out three per row",
                page.locator("[data-work-index] .ref-items").count() == 19
                and page.locator("[data-work-index] .ref-items").nth(2).evaluate(
                    '(el) => Math.round(el.getBoundingClientRect().top)'
                )
                == page.locator("[data-work-index] .ref-items").nth(0).evaluate(
                    '(el) => Math.round(el.getBoundingClientRect().top)'
                ),
            )
            check(
                "Category filter is a pill with per-category counts",
                page.locator(".ref-filter button").count() >= 4
                and page.locator(".ref-filter").evaluate(
                    '(el) => getComputedStyle(el).borderRadius === "30px"'
                )
                and page.locator(".ref-filter button").first.get_attribute("data-count") == "19"
                and page.locator(".ref-filter button").first.get_attribute("aria-pressed") == "true",
            )
            page.locator(".ref-filter button").nth(1).click()
            filtered = page.locator("[data-work-index] .ref-items:visible").count()
            check(
                "A category filters the grid",
                0 < filtered < 19
                and page.locator(".ref-filter button").nth(1).get_attribute("aria-pressed") == "true"
                and page.locator("[data-work-count]").inner_text() == str(filtered),
                f"{filtered} visible",
            )
            page.locator(".ref-filter button").first.click()
            check(
                "The All category restores every project",
                page.locator("[data-work-index] .ref-items:visible").count() == 19
                and page.locator("[data-work-count]").inner_text() == "19",
            )

            page.goto(f"{BASE}/en/work/sendian-group/", wait_until="networkidle")
            check("Case study page has demo badge in preview", page.locator(".demo-tag").count() >= 1)

            # 7. Insights navigation
            page.goto(f"{BASE}/en/insights/", wait_until="networkidle")
            page.locator('a[href="/en/insights/connected-marketing/"]').first.click()
            page.wait_for_load_state("networkidle")
            check("Insights article renders", page.locator("article.prose h2").count() >= 1)

            # 8. Simulated contact flow
            page.goto(f"{BASE}/en/contact/", wait_until="networkidle")
            form = page.locator(".form-box [data-demo-form]")
            form.locator("input").nth(0).fill("Test User")
            form.locator("input").nth(1).fill("Test Company")
            form.locator("input").nth(2).fill("test@example.invalid")
            form.locator("select").select_option(index=1)
            form.locator("textarea").fill("Preview only")
            form.locator("button").click()
            check(
                "Demo form confirms no submission",
                "No data was sent" in page.locator(".form-box [data-demo-status]").inner_text(),
            )

            # 9. Reduced motion
            page.emulate_media(reduced_motion="reduce")
            page.goto(f"{BASE}/en/", wait_until="networkidle")
            scroll_behavior = page.evaluate("getComputedStyle(document.documentElement).scrollBehavior")
            check(
                "Reduced motion disables smooth scroll and keeps Lenis off",
                scroll_behavior == "auto"
                and page.evaluate('document.documentElement.dataset.smooth === undefined')
                and not page.evaluate('document.documentElement.classList.contains("lenis")'),
            )
            page.wait_for_selector('[data-hero-model][data-state="ready"]', timeout=20000)
            check("Reduced motion starts the emblem paused", page.locator('[data-hero-model]').get_attribute('data-motion') == 'paused')
            check(
                "Reduced motion leaves stage numerals in place without a reveal",
                page.locator('[data-steps]').get_attribute('data-enhanced') is None
                and page.locator('[data-steps] .step-number').first.evaluate(
                    '(el) => getComputedStyle(el).transform === "none"'
                ),
            )
            draws = page.evaluate('window.modelDraws')
            page.wait_for_timeout(150)
            check("Reduced motion has no autonomous emblem draws", page.evaluate('window.modelDraws') == draws)
            check(
                "Reduced motion keeps marquee static with one group",
                page.locator('.ticker').get_attribute('data-running') == 'false'
                and page.locator("[data-marquee-group='b']").is_hidden(),
            )
            page.evaluate('document.querySelector("#work").scrollIntoView({behavior: "instant", block: "start"})')
            page.wait_for_timeout(300)
            check(
                "Reduced motion shows the statement heading immediately without parallax",
                page.locator('#work').get_attribute('data-reveal-view') == 'in'
                and page.locator('.work-media img').nth(1).evaluate('(img) => img.style.transform === ""'),
            )
            page.evaluate('document.querySelector("#ecosystem").scrollIntoView({behavior: "instant", block: "start"})')
            page.wait_for_timeout(300)
            check(
                "Reduced motion keeps the channel list instead of the pinned scene",
                page.locator('[data-connect]').get_attribute('data-connect-mode') is None
                and page.locator('.connect-list').is_visible()
                and not page.locator('.connect-pinned').is_visible(),
            )
            page.evaluate('document.querySelector("#capabilities").scrollIntoView({behavior: "instant", block: "start"})')
            page.wait_for_timeout(300)
            check(
                "Reduced motion shows the capabilities grid without reveal or parallax",
                page.locator('[data-caps]').get_attribute('data-caps-mode') is None
                and page.locator('[data-caps-card]').first.is_visible()
                and page.locator('[data-caps-parallax]').first.evaluate('(el) => el.style.transform === ""'),
            )
            page.goto(f"{BASE}/en/work/", wait_until="networkidle")
            page.wait_for_timeout(400)
            check(
                "Reduced motion keeps the portfolio hero field static",
                page.locator("[data-ascii-field]").first.get_attribute("data-glow") is None
                and "radial-gradient"
                in page.locator("[data-ascii-field]")
                .first.evaluate("(el) => getComputedStyle(el).backgroundImage"),
            )
            page.emulate_media(reduced_motion="no-preference")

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
                "No-JS all 6 channel summaries readable",
                nojs_page.locator('.connect-list > li').count() == 6
                and nojs_page.locator('.connect-list').is_visible()
                and not nojs_page.locator('.connect-pinned').is_visible(),
            )
            check(
                "No-JS capabilities grid stays readable",
                nojs_page.locator('[data-caps-card]').count() == 6
                and nojs_page.locator('[data-caps]').get_attribute('data-caps-mode') is None
                and nojs_page.locator('[data-caps-card]').first.is_visible(),
            )
            check("No-JS navigation visible", nojs_page.locator("#navigation").is_visible())
            check("No-JS emblem fallback remains visible without dead controls", nojs_page.locator('.model-fallback').is_visible() and nojs_page.locator('.model-canvas').is_hidden())
            check(
                "No-JS marquee stays a static single group",
                nojs_page.locator('.ticker').get_attribute('data-running') is None
                and nojs_page.locator("[data-marquee-group='b']").is_hidden(),
            )
            check(
                "No-JS work slider remains visible and natively scrollable",
                nojs_page.locator('#work').get_attribute('data-reveal-view') is None
                and nojs_page.locator('.work-title').is_visible()
                and nojs_page.locator('[data-work-group="b"] .work-slide').count() == 4
                and nojs_page.locator('.work-arrows').is_hidden()
                and nojs_page.locator('.work-viewport').evaluate('(el) => el.scrollWidth > el.clientWidth'),
            )
            check(
                "No-JS philosophy keeps its static gradient backdrop",
                nojs_page.locator('[data-philosophy]').get_attribute('data-glow') is None
                and 'radial-gradient' in nojs_page.locator('.philosophy-glow').evaluate('(el) => getComputedStyle(el).backgroundImage'),
            )
            nojs_ctx.close()

            blocked_ctx = browser.new_context(viewport={"width": 1440, "height": 1000})
            blocked_page = blocked_ctx.new_page()
            blocked_page.add_init_script('''
                const getContext = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                    return type === 'webgl2' ? null : getContext.call(this, type, ...args);
                };
            ''')
            blocked_page.goto(f'{BASE}/en/', wait_until='networkidle')
            check(
                'Blocked WebGL retains artwork without dead controls',
                blocked_page.locator('.model-fallback').is_visible()
                and blocked_page.locator('[data-hero-model]').get_attribute('data-state') == 'fallback'
                and blocked_page.locator('.model-canvas').is_hidden(),
            )
            blocked_page.locator('[data-philosophy]').scroll_into_view_if_needed()
            blocked_page.wait_for_timeout(600)
            check(
                'Blocked WebGL2 philosophy falls back to the static gradient',
                blocked_page.locator('[data-philosophy]').get_attribute('data-glow') in (None, 'static'),
            )
            blocked_ctx.close()
            missing_ctx = browser.new_context(viewport={"width": 1440, "height": 1000})
            missing_page = missing_ctx.new_page()
            missing_page.route('**/*.glb', lambda route: route.fulfill(status=404, body='Not found'))
            missing_page.goto(f'{BASE}/en/', wait_until='networkidle')
            check('Failed GLB load retains the emblem fallback without dead controls', missing_page.locator('.model-fallback').is_visible() and missing_page.locator('.model-canvas').is_hidden())
            missing_ctx.close()
            page.goto(f'{BASE}/en/about/', wait_until='networkidle')
            check(
                'Non-homepage downloads neither the Three.js model bundle nor the GLB',
                not page.evaluate('performance.getEntriesByType("resource").some((r) => r.name.includes("hero-model.") || r.name.endsWith(".glb"))'),
            )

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
