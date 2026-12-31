# AccessPrint369 v0.1.0

Original offline large-type routine/checklist card editor. Open index.html directly in a modern browser. No installation, account, server, network, tracking, automatic persistence, calendar, scheduling, notifications, AAC speech, or medical device functionality. User-entered ordinary tasks only; no physical, medical, diagnostic, therapeutic, emergency, safety or accessibility claims. Do not enter personal/sensitive data.

- Set a required title (max60), one of four nominal CSS point sizes 18/24/32/40, and up to 24 ordered steps. Step aliases uppercase letter first max24; required step text max100, ASCII letters/digits first, allowed spaces and basic punctuation. No markup or arbitrary uploaded pictograms.
- Each step has text, optional one of seven original simple line pictograms (circle, square, book, bag, pencil, clock, cup) or NONE, and an optional blank printed square. Shapes are decorative; labels always remain visible. No checked-state recording or adherence tracking. No inference of pictogram understanding.
- Move up/down native buttons retain exact sequence, with clear accessible names and same-step focus after movement when possible. Disabled boundary controls; explicit deletion confirmation. Invalid edits and stale inputs leave committed card intact. No automated task choice.
- Print preview uses black-on-white with numbered lines, explicit nominal type size, simple outlines, wrapping and CSS page-break avoidance. Uncommitted draft blocks app print and print-media CSS withholds content. App print opens browser dialog only after explicit confirmation. Actual printer scaling, pagination, physical print, readability and accessibility are not verified. No physical printing in tests.
- CSV lists ordered steps and inputs, restricted formula-safe text. Canonical JSON backup exact UTF-8 64 KiB, SHA-256 consistency not authenticity. Fatal byte decoding keeps BOM for refusal; malformed, altered, noncanonical, re-sealed invalid or stale async import refuses atomically. Correctly re-sealed valid card may be accepted after explicit confirmation; exporter is not a signer. Export before closing.

Invented sample: title Invented reading corner, nominal 32pt, three steps Choose a book (BOOK), Place a bookmark (PENCIL), Set the book in the bag (BAG). Two blank printed boxes. Not a prescribed routine.

Node 22+: node --test test.cjs. Browser: sample; move STEP-C up then down, edit size, reject missing label or invalid icon, inspect print media (no real dialog), valid/invalid/BOM file import, stale async refusal.

Distinct from AAC boards, document/PDF editors, household scheduling and help-packet guidance: simple arbitrary user-entered ordered large-type printable card, no domain advice. Original MIT.
