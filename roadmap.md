# Free video call update
- [x] Replace homepage hero and primary actions; preserve brand and existing options form.
- [x] Add time-zone-aware booking, booking management and personal-link requests using n8n.
- [x] Apply Time-Saver Review wording to visible page and order copy without changing prices or payment logic.
- [x] Test booking success, validation, conflicts, errors, management, tracking and phone/desktop layouts.

Live availability returned slots. Browser tests intercepted writes so no real booking, cancellation, payment or email was sent.

# Founder image and visitor times
- [x] Remove “The person behind ELEVEX” heading.
- [x] Verify local booking times, confirmation and booking management in New York, London and Tokyo; timezone and daylight-saving tests pass. Browser writes were intercepted, so booking emails were not checked.
- [x] Replace the founder section image with the approved three-phone image.

# Options copy and layout check
- [x] Clarify the review options heading and remove the sample section.
- [x] Check light/dark layouts at 375, 393, 507, 768 and 1280px; review cards, menu jumps, FAQ and booking step controls pass with no horizontal overflow or runtime errors. Replaced the removed sample menu link with Review options.

# Seven-day availability and headings
- [x] Limit new and rescheduled time choices to the next seven days.
- [x] Strengthen main section headings with larger type, more space and a blue accent; phone/desktop layouts checked at 375, 507 and 1280px.
- [x] All 15 booking tests pass; browser checks confirm seven-day limits for booking and rescheduling, preserving existing bookings beyond the window, with no runtime errors or horizontal overflow.

# Phone image and browser title
- [x] Enlarge the approved three-phone image and keep its full proportions in the About ELEVEX section.
- [x] Lead the browser and sharing title with Time-Saver Review, followed by the free video call.
- [x] Verify the full image loads at 1280, 507 and 375px; browser and sharing titles match, with no overflow or runtime errors. Refreshed the stale preview.

# Interactive ELEVEX Beta phone
- [x] Replace the three-phone image with Beta’s existing 3D phone engine in a compact frame, preserving animation and pointer interactions.
- [x] Desktop and phone checks at 1280, 507 and 375px pass: rendered scene, drag interaction, pause/play controls, no overflow or page errors. Rendering audit found no warnings or budget issues; real-device animation smoothness was not measured.

# Minimal phone display
- [x] Remove the decorative frame and instructions; reduce the scene to 240px with only a small pause icon for accessibility.
- [x] Desktop and phone checks at 1280, 507 and 375px confirm an unframed 240px scene, no instructions, preserved dragging and pause/play, no overflow or page errors.

# Remove local pause icon
- [x] Remove the phone's pause icon; keep the existing site-wide accessibility pause setting.
- [x] Desktop and phone checks confirm the 3D phone renders without buttons and the existing accessibility pause setting toggles, with no page errors.

# Compact footer
- [x] Reduce the footer's width, empty space and section gaps while preserving its text and links.
- [x] Checks at 1280, 768, 507 and 375px pass: compact spacing, unchanged link targets, no overflow or page errors. The phone booking bar hides over the footer, leaving legal links unobstructed.

# Coordinated conversion update
- [x] Update call card, steps, review copy and sitewide booking language; keep already-matching hero and prices, integrations and SEO unchanged.
- [x] Checks at 1280, 768, 507 and 375px pass for the call card, unchanged UK prices, navigation, FAQ, booking confirmation and management. All 39 tests pass; browser booking writes were intercepted and real emails were not checked.
- [x] Public name approved: “Noah Price - Lead Developer, ELEVEX” in the call card.

# Complete conversion, messaging, design and SEO brief
- [x] Applied the full brief: page order, copy, navigation, call card, examples, reviews, booking, FAQs, email route, client access, footer, search and sharing details, funnel tracking.
- [x] Checks at 320, 375, 390, 507, 768, 1024 and 1440px, booking and email failure and recovery, both themes, accessibility, speed. Bookings were intercepted; no real booking, email or payment was made.
- [x] Remove the three portfolio examples above the FAQs and put the 3D phone back at 240px below the lead developer copy.
- [ ] Waiting on the user: publish, then submit https://consult.elevex.digital/sitemap.xml in Google Search Console.
- [x] Remove “From” from review prices: desktop and phone checks confirm exact $99/£79 and $299/£239 prices, matching FAQ wording and no overflow. All 42 tests and the typecheck pass.
- [ ] Waiting on the user: whether to update the n8n emails that still say "video call"; whether enquiries that never buy should be deleted automatically (n8n deletes only delivered or refunded reviews); whether n8n should save campaign details from the email form (it receives them but does not store them).
