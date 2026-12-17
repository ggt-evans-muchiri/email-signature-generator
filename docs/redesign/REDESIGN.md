# Email signature generator: redesign spec

Reference markup and exact inline styles: `redesign-reference.html` (same folder).
It is a design mock, not app code. Read it for layout, sizes and colours. Ignore its
`<x-dc>`, `{{holes}}`, `sc-if`/`sc-for` tags and its script; those belong to the mock tool.

## Goal

Replace the 3-step flow (form → "Details captured" → preview) with ONE screen:
details form on the left, live signature preview and export on the right.
Look: clean black/white developer-tool style (thin borders, small radii, tight
headings) with Griffin lime as the only colour.

## Do not change

- `src/services/*` (signatureRenderer, signatureHtml, signatureActions): the generated
  signature, the copy logic and the PNG logic stay exactly as they are. Only call them.
- `src/schemas/signatureForm.ts`, `src/utils/phone.ts`, `src/config/signature.ts`.
- Field ids (`#firstName`, `#surname`, `#jobTitle`, `#email`, `#phone`), placeholders,
  autocomplete values, auto-capitalise behaviour, allowed email domains.
- `PhoneCountryPicker` behaviour (search, flags, calling codes). Restyle only.
- Theme storage (`ggt-theme`, `data-theme` on `<html>`, system fallback).
- No new UI libraries. Keep plain CSS. Fonts only: add Geist and Geist Mono
  (Google Fonts), keep Oswald for the logo. Drop Manrope if nothing else uses it.

## Tokens (put in `src/index.css`, replace the old ones)

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#070807` | `#FAFBF8` |
| `--surface` | `#0D0F0C` | `#FFFFFF` |
| `--subtle` (card footers, stage) | `#090A08` | `#F7F8F4` |
| `--hover` (hover, selected segment) | `#191C16` | `#F1F3EC` |
| `--border` | `#23261F` | `#E4E6DD` |
| `--input` (control borders) | `#32362C` | `#D3D6CA` |
| `--fg` | `#F4F7EC` | `#0B0C0A` |
| `--muted` | `#A3A897` | `#5A5F52` |
| `--placeholder` | `#6B7062` | `#989C8E` |
| `--dot` (stage dot grid) | `#262A22` | `#D9DCD0` |
| `--brand` (logo, focus ring) | `#B4E04A` | `#4A7304` |
| `--danger` | `#F4937C` | `#B93216` |
| `--primary` / `--primary-fg` | `#B4E04A` / `#0B0C0A` | same |

Type: Geist 14px/20px body. Geist Mono 12px for sizes and step numbers.
h1 32px/600, letter-spacing -0.04em (24px on phones). Card titles 20px/600, -0.02em.
Field labels 13px, muted. Radii: controls 6px, stage/mail 8px, cards 12px.
Controls and buttons are 40px tall. Borders 1px. No gradients, no glows, no big shadows.
Focus: `border-color: var(--brand); box-shadow: 0 0 0 1px var(--surface), 0 0 0 3px var(--brand)`.

## Layout

1. **Top band** (`--surface`, 1px bottom border, content max-width 1120px):
   - Header row, 64px: GRIFFIN wordmark (Oswald 700, 22px, `--brand`, 2px underline),
     a `/` slash in `--input` colour, then "Email signature" (500).
     Right: theme pill with two 28px round icon buttons (sun, moon). Selected one has `--hover` background.
     Keep an accessible name like "Switch to light mode" working for tests, or update the tests.
   - Title: "Create your email signature". Sub: "Fill in five fields, copy, and paste it into your email."
2. **Content** (`--bg`, 32px top padding, 24px gaps), two cards side by side
   (`flex: 1 1 360px` and `flex: 1.4 1 480px`, wrap to one column on narrow screens, equal height):
   - **Card "Your details"**. Sub: "All five fields are required."
     Fields: First name + Surname (2 columns), Job title, Work email
     (hint: "Griffin or Jitu work address only.", turns `--danger` with a red border when the domain is wrong),
     Phone (country picker joined to the number input, shared border, picker has `--subtle` background).
     Footer bar (`--subtle`, top border, 64px min height): left "Company details are added for you.",
     right secondary button "Clear".
   - **Card "Preview"**. Header: title + segmented switch "Light inbox / Dark inbox".
     Stage: `--subtle` with a 16px dot grid (`radial-gradient(var(--dot) 1px, transparent 1px)`), 1px border.
     Inside it a mock email card (white `#FFFFFF`, or `#1F1F1F` for dark inbox) with the line
     "Kind regards," and then the real signature from the existing renderer, updating live as the user types.
     If the card is narrower than 481px, scale the signature down to fit (no sideways scroll).
     Mono note under the stage: "Real size · 481 × 139 px · PNG at 2x is 962 × 278 px"
     (or "Scaled to fit · real size 481 × 139 px").
     Footer bar: left status dot + text; right "Download PNG" secondary button joined to a
     1x/2x/3x select, then primary "Copy signature" (lime, last on the right).
3. **Card "Add it to your email"** (full width): underline tabs Gmail / Outlook, then 3 steps
   in a 3-column grid (stack on phones), each with a mono number 01, 02, 03.
   - Gmail: Copy your signature. / In Gmail, open Settings, then See all settings. / Scroll to Signature, paste it in, and save.
   - Outlook: Copy your signature. / In Outlook, open Settings, then Account, then Signatures. / Paste it in and save.
   - Keep the existing advice about PNG width (481px) and matching inbox mode somewhere short if the tests need it.

## States

- **Not ready** (any field empty or invalid): Copy and Download disabled (40% opacity).
  Status: grey dot + "Add your job title and phone" (list what is missing).
  Preview shows placeholders ("Your name", "Job title") for empty fields.
- **Ready**: lime dot + "Ready".
- **Copied**: button label "Copied" with a check icon for ~2.5s, status "Copied to clipboard".
- **Downloaded**: status "PNG saved to downloads" for ~2.5s.
- Hover: inputs get a `--muted` border; secondary buttons get `--hover` background.
- Removed: progress bar, IDENTITY/ROLE/CONTACT section labels, the "Details captured"
  screen, the Continue / Generate signature / Enter another person / Edit these details /
  Back to details buttons, the three image-size cards, "Show transparency" (ask before removing if a test or teammate needs it).

## Rules

- Every label, hint and button stays on ONE line at 1280px and at 390px.
- Real `<label for>`, `<button>`, `<select>`; `aria-pressed` on segmented buttons;
  `role="status"` on the status line; visible focus everywhere; AA contrast for UI text.
- Works at 360, 768 and 1280px wide.
