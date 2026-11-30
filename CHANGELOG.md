# Changelog

All notable changes to BoxMetric are listed here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the
project uses [Semantic Versioning](https://semver.org/).

## [1.0.6] - 2026-11-30

### Added

- Look & feel: a **Gradient** switch (untick for one solid colour), an optional **Background colour** for light mode, and an optional **Logo** (a media library image) for the quote emails, the printout and the PDF report.
- "From your theme" swatches read from the theme's colour palette, plus a "Use my theme's colours" button.
- Per-page gradient colour: the block's Colour panel has a **Gradient colour** picker (attribute `accent2`) and the shortcode takes `accent2`. When set it wins over the site-wide solid colour switch, so the same colour as `accent` gives a solid look on that page. The block's "Accent colour" label is now "Main colour", matching the settings.
- A live light and dark preview on the settings screen, with notes when a colour is adjusted. It uses `assets/js/colors.js`, the JavaScript twin of the new `MSVCalc_Colors` class; `tests/colors.test.js` checks both give the same answers.

### Changed

- The brand colours now reach the quote emails, the printout, the PDF report, the Excel export (header, lines and tint) and the loader. Before, some of these stayed teal and lime.
- Text on the brand colour switches between white and dark ink when white would be too faint (worst contrast on both gradient ends under 1.9:1). The brand colour used as text or borders is shaded to reach 3:1 on light cards and 4.5:1 on dark cards and the summary panel. With our default colours, teal text is now a touch deeper (`#0ea3a7`).
- Quick Starts no longer use `window.confirm()`. A second pick replaces the list at once and shows an Undo toast. The confirm box was answered "no" silently in page builder previews, sandboxed frames and browsers set to block dialogs, so the click did nothing.
- The press ripple uses the brand colour at a lower strength (white on filled buttons) and sits in a clip that follows the button's own rounded shape. Before, it used the text colour and could spill past the corners in Chrome while the card lifted on hover.

### Fixed

- Themes that add `outline` on `:focus` drew a dark ring around buttons, chips and the "Something not listed?" header after a mouse click. Mouse and touch focus now show no outline; `:focus-visible` keeps our keyboard ring.
- The selected icon picker group lost its text on hover (the hover rule won over the selected rule).

## [1.0.5] - 2026-11-30

### Fixed

Theme compatibility. Found with a new "torture" test theme that combines the most aggressive global rules we see on real sites:

- `html { font-size: 62.5% }` shrank every BoxMetric size. Sizes now use `--msvcalc-rem`, which is `1rem` unless the root font is under 14px, then 16px. A visitor's own browser text size still applies.
- `svg { fill: currentColor }` filled our line icons. Our icons always draw unfilled.
- `li`, `details`/`summary`, `strong`, `aside`, `h1`-`h6`, `label`, `legend`, `fieldset`, `p` and `a` rules (bullets, bars, red bold, sidebar boxes, uppercase headings and labels, block labels) leaked in. Zero-specificity `:where()` resets inside `.msvcalc` clear them while our own class rules still win.
- `input[type="number"]` rules made the quantity box tall and grey. It is locked to our size and look.
- `input[type="search"] { margin-bottom: 20px }` pushed the search box down. Its margin is locked.
- `body { letter-spacing: .03em }` made item names, plan notes and consent text wrap. The calculator keeps the font's own spacing.
- `button:hover, button:focus { background: #000; color: #fff }` made chips white on white and "Start over" and "Back to my items" hard to read. They keep our colours on hover, focus and tap.

### Changed

- The "+8 more" chip text is a little darker for better contrast.

## [1.0.4] - 2026-11-30

### Fixed

Theme compatibility. Patterns found on a live customer site, now part of our hostile theme test:

- `label > input[type="checkbox"] { position: static !important }` pushed the lift and extra service boxes to the right. The real checkbox now covers the whole label.
- `input[type="checkbox"] { clip: rect(1px, 1px, 1px, 1px) }` left taps with nothing to land on. Our checkboxes are unclipped.
- `input[type="checkbox"] + label::before` drew a second box over the consent tick and padded it. Switched off on our boxes, which stay 22px squares and ignore taps so the real checkbox gets them.
- `form button { height: auto; display: inline-flex; white-space: nowrap; color: ... }` collapsed the icon picker grid to thin columns and turned its group chips white on white.
- `select { visibility: hidden }` (themes that swap in their own dropdown on page load) hid the icon picker's group dropdown. Every BoxMetric dropdown stays visible.

Our own layout:

- On phones the icon button in "Something not listed?" slid under the item name box. The column is now as wide as the button.
- The close button on the phone summary sheet was squeezed into a tall oval. It is a 36px circle again.

## [1.0.3] - 2026-11-30

### Fixed

- Item counts read "1 item" instead of "1 items": the summary bar on phones, search results, room group labels and the room counts in the admin "Rooms & items" editor.

## [1.0.2] - 2026-11-30

### Changed

- The quote journey is two clear steps: build the list, then add contact and moving details. No name, email or phone is needed to use the calculator.
- The summary button is always active. A note under it says what comes next, or that the list needs at least one item, instead of a greyed-out button.
- "Step 1 of 2" and "Step 2 of 2" labels, a clearer details heading, and a final "Send my quote request" button.
- Floor and parking dropdowns show "Choose a floor..." and "Choose parking...".

### Fixed

- Quote form fields, the floor and parking dropdowns above all, could lose their border, background and text when a theme or page builder restyled every select on the page. The form now keeps a clear box with readable text in every theme, with a stronger border that meets the 3:1 contrast guideline.
- A double click on the send button could start a second request. The quote journey now runs on a small state machine (assets/js/quote-state.js) that refuses a second send while one is on its way.

## [1.0.1] - 2026-11-12

### Changed

- New name: BoxMetric: Moving & Storage Volume Calculator. The slug and text domain are now `boxmetric-moving-storage-volume-calculator`. The shortcode and saved data are unchanged.
- The customer copy email is off by default. Each address gets at most one copy a day, and the site sends at most 20 an hour.
- The daily clean-up of old quote requests re-schedules itself if the event goes missing.
- The failed-email notice shows on the plugin's own screens only.

### Removed

- The optional "Powered by" link, and the plugin name line in emails, the PDF report and the admin footer.

### Security

- A lead's Page link is only kept for addresses on your own site.
- New `msvcalc_client_ip` filter, so sites behind a proxy or CDN can rate-limit by the real visitor address.

## [1.0.0] - 2026-11-08

### Added

- Room-by-room moving inventory: 441 items in 21 rooms and 5 categories, with search and custom items. Volumes and vehicle, storage and container sizes are checked against a dozen published moving calculators.
- 14 Quick Starts, from "Boxes only" to "5 bed", garage, storage unit, office, shop and café.
- Live total in m³ or ft³, with items, boxes, estimated weight and a packing margin.
- Best-fit van or truck, shipping container and storage unit, for the UK, Europe, the United States and Australia.
- Box estimator: five quick questions suggest a count for each box size.
- Quote form with a forgotten-rooms reminder that follows the chosen service, move details, consent and a confirmation screen.
- Share link, branded print copy, and the list remembered in the visitor's browser.
- Branded quote request email, with an optional copy for the customer (off by default, at most one a day per address).
- Leads: statuses, follow-up reminders, notes, timeline, quick contact actions, and Excel, CSV and PDF export.
- Failed-email flag with "Send email again", duplicate merging and rate limiting.
- Staff access to Leads for Editors, privacy exporter and eraser, and automatic clean-up.
- Consent record on every lead: when the customer agreed, the exact wording and the privacy policy link shown, also in the exports and the personal data export.
- BoxMetric Volume Calculator block and `[msvcalc_calculator]` shortcode, light, dark or automatic theme.

[1.0.1]: https://github.com/xaviermsd/boxmetric-moving-storage-volume-calculator/releases/tag/v1.0.1
[1.0.0]: https://github.com/xaviermsd/boxmetric-moving-storage-volume-calculator/releases/tag/v1.0.0
