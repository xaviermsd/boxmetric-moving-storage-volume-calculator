"""Remakes WordPress.org screenshots 2 and 3 for BoxMetric 1.0.2.

1. Captures the raw screens from the local 1.0.2 test copy (demo data only).
2. Frames them in the house style: numbered title, BoxMetric brand, one
   "Highlights" box with check icons, a browser window, the teal-to-lime line.

python shots102.py
"""
import html
import pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
BASE = 'http://127.0.0.1:8793'
PAGE = '/moving-volume-calculator/'
W, H = 1280, 860            # frame size, saved at 1.5x = 1920 x 1290
CW, CH = 1166, 623          # browser content area inside the frame
VW = 2060                   # page width captured, scaled into CW
VH = round(VW * CH / CW)

SHOTS = {
    2: dict(title='A box count in five quick questions',
            legend=['Home size, cupboards, books, kitchen and loft', 'A suggested count for each box size', 'Adds them to the list in one click']),
    3: dict(title='“Get my free quote” in one short form',
            legend=['Reminds them about missed rooms', 'Addresses, floors, parking and extras', 'Their list stays in view']),
}

CUBE = ('<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#fff" stroke-width="2" '
        'stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.75 20.25 7.4v9.2L12 21.25 3.75 16.6V7.4L12 2.75'
        'M3.75 7.4 12 12l8.25-4.6M12 12v9.25"/></svg>')
CHECK = ('<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="3.2" '
         'stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>')
GLOBE = ('<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#0fb5ba" stroke-width="2" '
         'stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>')

CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: %(W)dpx; height: %(H)dpx; overflow: hidden; }
body { font-family: Inter, sans-serif; color: #0f1d29; position: relative;
  background:
    radial-gradient(ellipse 45%% 60%% at 6%% 0%%, rgba(15,181,186,.18), transparent 70%%),
    radial-gradient(ellipse 45%% 60%% at 100%% 100%%, rgba(132,204,22,.18), transparent 70%%),
    linear-gradient(135deg, #ffffff 0%%, #f4f8fa 60%%, #eef6f1 100%%); }
body::before { content: ""; position: absolute; inset: 0;
  background-image: linear-gradient(rgba(15,181,186,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(15,181,186,.08) 1px, transparent 1px);
  background-size: 40px 40px; mask-image: radial-gradient(ellipse 70%% 60%% at 50%% 10%%, #000 10%%, transparent 75%%); }
body::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: linear-gradient(90deg, #0fb5ba, #84cc16); }
.head { position: absolute; left: 56px; right: 57px; top: 30px; height: 50px; display: flex; align-items: center; gap: 19px; }
.num { width: 50px; height: 50px; flex: none; border-radius: 14px; display: grid; place-items: center; color: #fff;
  font: 800 25px Sora, sans-serif; background: linear-gradient(135deg, #14b8a6, #84cc16); box-shadow: 0 14px 26px -14px rgba(15,181,186,.9); }
.title { font: 700 33px/1.1 Sora, sans-serif; letter-spacing: -.015em; }
.brand { margin-left: auto; display: flex; align-items: center; gap: 11px; font: 700 17px Inter, sans-serif; color: #5b6b78; }
.brand i { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: linear-gradient(135deg, #14b8a6, #84cc16); }
.hl { position: absolute; left: 57px; right: 57px; top: 90px; height: 45px; display: flex; align-items: center; gap: 22px;
  padding: 0 18px; background: #fff; border-radius: 12px; box-shadow: 0 10px 28px -18px rgba(15,29,41,.35), 0 0 0 1px rgba(15,29,41,.05); overflow: hidden; }
.hl::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 3px; background: linear-gradient(90deg, #14b8a6, #84cc16); }
.hl b { font: 800 12px Inter, sans-serif; letter-spacing: .16em; color: #14a3ab; padding-right: 22px; border-right: 1px solid #e3eaee; }
.hl span { display: inline-flex; align-items: center; gap: 10px; font: 600 15px Inter, sans-serif; color: #0f1d29; white-space: nowrap; }
.hl span i { width: 20px; height: 20px; border-radius: 50%%; display: grid; place-items: center; background: linear-gradient(135deg, #2fbf71, #22a35a); box-shadow: 0 0 0 3px #fff, 0 2px 6px rgba(34,163,90,.35); }
.win { position: absolute; left: 57px; right: 57px; top: 162px; height: 665px; border-radius: 14px; overflow: hidden; background: #fff;
  box-shadow: 0 30px 60px -36px rgba(15,29,41,.45), 0 0 0 1px rgba(15,29,41,.08); }
.bar { height: 42px; display: flex; align-items: center; gap: 7px; padding: 0 14px; background: #f1f5f8; border-bottom: 1px solid #e1e8ed; }
.bar em { width: 11px; height: 11px; border-radius: 50%%; display: block; }
.url { margin-left: 18px; flex: 1; height: 27px; display: flex; align-items: center; gap: 9px; padding: 0 12px; background: #fff;
  border: 1px solid #e1e8ed; border-radius: 9px; font: 500 15px Inter, sans-serif; color: #0f1d29; }
.url s { text-decoration: none; color: #7a8994; }
.shot { display: block; width: %(CW)dpx; height: %(CH)dpx; }
"""


def frame(page, n, raw):
    cfg = SHOTS[n]
    legend = ''.join('<span><i>%s</i>%s</span>' % (CHECK, html.escape(x)) for x in cfg['legend'])
    doc = """<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Sora:wght@700;800&display=swap" rel="stylesheet">
<style>%s</style></head><body>
<div class="head"><div class="num">%d</div><div class="title">%s</div><div class="brand"><i>%s</i>BoxMetric</div></div>
<div class="hl"><b>HIGHLIGHTS</b>%s</div>
<div class="win"><div class="bar"><em style="background:#f0605a"></em><em style="background:#f5b731"></em><em style="background:#3fc86f"></em>
<div class="url">%s<span>boxmetric.localhost<s>/moving-volume-calculator/</s></span></div></div>
<img class="shot" src="%s"></div>
</body></html>""" % (CSS % {'W': W, 'H': H, 'CW': CW, 'CH': CH}, n, html.escape(cfg['title']), CUBE, legend, GLOBE, raw.as_uri())
    tmp = HERE / ('frame-%d.html' % n)
    tmp.write_text(doc, encoding='utf-8')
    page.set_viewport_size({'width': W, 'height': H})
    page.goto(tmp.as_uri(), wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(300)
    out = HERE / ('screenshot-%d.png' % n)
    page.screenshot(path=str(out))
    print('framed', out)


def start(page):
    page.goto(BASE + PAGE, wait_until='networkidle')
    page.evaluate('localStorage.clear()')
    page.reload(wait_until='networkidle')
    page.wait_for_timeout(400)
    # A typical 4 bedroom home from the Quick Starts (opens the extra presets if needed).
    preset = page.get_by_role('button', name='4 bed')
    if not preset.count() or not preset.first.is_visible():
        more = page.locator('.msvcalc__presets .msvcalc__more, button:has-text("more")').first
        if more.count():
            more.click()
            page.wait_for_timeout(300)
    page.get_by_role('button', name='4 bed').first.click()
    page.wait_for_timeout(900)


def align_calc(page, offset=14):
    page.evaluate("(o) => { const r = document.querySelector('.msvcalc').getBoundingClientRect(); window.scrollBy(0, r.top - o); }", offset)
    page.wait_for_timeout(500)


with sync_playwright() as p:
    b = p.chromium.launch()
    cap = b.new_page(viewport={'width': VW, 'height': VH}, device_scale_factor=2)

    # Screenshot 3: the details step, filled in with the demo customer.
    start(cap)
    cap.locator('.msvcalc__actions .msvcalc__button--primary').first.click()
    cap.wait_for_selector('.msvcalc__quote-form', state='visible')
    cap.wait_for_timeout(700)
    f = '.msvcalc__quote-form '
    cap.fill(f + 'input[name="name"]', 'Daniel Reyes')
    cap.fill(f + 'input[name="email"]', 'daniel.reyes@example.com')
    cap.fill(f + 'input[name="phone"]', '07700 900555')
    cap.select_option(f + 'select[name="service"]', index=1)
    cap.fill(f + 'input[name="from"]', 'Bath BA1')
    cap.fill(f + 'input[name="to"]', 'Oxford OX2')
    cap.select_option(f + 'select[name="from_floor"]', index=2)
    cap.select_option(f + 'select[name="to_floor"]', index=5)
    cap.fill(f + 'input[name="date"]', '2026-12-04')
    cap.select_option(f + 'select[name="parking"]', index=2)
    cap.locator(f + '.msvcalc__extra').first.click()
    cap.evaluate('document.activeElement && document.activeElement.blur()')
    cap.mouse.move(5, 5)
    cap.evaluate("() => { const r = document.querySelector('.msvcalc__quote').getBoundingClientRect(); window.scrollBy(0, r.top - 24); }")
    cap.wait_for_timeout(500)
    raw3 = HERE / 'raw-3.png'
    cap.screenshot(path=str(raw3))

    # Screenshot 2: the box estimator, with the summary and its quote step beside it.
    start(cap)
    cap.locator('.msvcalc__group').filter(has_text='Boxes').first.click()
    cap.wait_for_timeout(600)
    est = cap.locator('.msvcalc__boxes summary, details.msvcalc__box-estimator summary, .msvcalc__box-toggle').first
    if est.count():
        est.click()
        cap.wait_for_timeout(500)
    for q, a in (('home', '2 bed'), ('kitchen', 'Keen cook')):
        btn = cap.get_by_role('button', name=a)
        if btn.count():
            btn.first.click()
            cap.wait_for_timeout(200)
    cap.mouse.move(5, 5)
    head = cap.locator('.msvcalc__panel-head, .msvcalc__room-head, .msvcalc__panel h3').first
    if head.count():
        cap.evaluate("(el) => { const r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 150); }", head.element_handle())
        cap.wait_for_timeout(500)
    raw2 = HERE / 'raw-2.png'
    cap.screenshot(path=str(raw2))

    fr = b.new_page(device_scale_factor=1.5)
    frame(fr, 3, raw3)
    frame(fr, 2, raw2)
    b.close()
