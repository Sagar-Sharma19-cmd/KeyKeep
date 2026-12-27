# KeyKeep Brand

## Idea

A geometric K whose arms close around a diamond. The diamond is the secret, and the K keeps it.

The diamond is also the interface's own symbol:

| Form | Meaning |
|---|---|
| A row of diamonds | A hidden value (`MaskedValue`). Its length never reflects the real one. |
| Filled diamond | Available, or done |
| Outlined diamond | Planned |

Always put text beside a status diamond. The 45° angle returns in the cut corner of organization tiles (`Monogram`) and in the large K on ink stages (`HeldK`).

## Logo

- `components/brand/logo.tsx` is the source. The SVG files here are copies for use outside the app.
- The wordmark is "KeyKeep" in Funnel Display 600 with tight tracking. The mark and the wordmark can each stand alone.
- Keep clear space of half the mark's height on every side. The smallest size for the mark is 16px.
- Use the monochrome files when only one color is available.
- Don't stretch, outline, rotate or recolor the mark, and don't remove the diamond.

`logo-concepts.png` shows the three concepts that were compared. The final mark is a slightly heavier version of concept A.

## Color

| Role | Light | Dark |
|---|---|---|
| Canvas | `#F5F2EB` | `#0B0C17` |
| Surface | `#FFFFFF` | `#121422` |
| Text | `#14131F` | `#EDEDF7` |
| Signature violet | `#4B35E0` | `#9A94FF` |
| Positive | `#1E6045` | `#7BDDB5` |

Violet marks the primary action, the current choice and the diamond. Don't use it for decoration elsewhere. Every value is in `apps/web/app/globals.css`.

The **ink stage** (`dark stage` classes) is a dark surface in both themes. Use it once per screen, for the part that matters most.

## Type

| Use | Typeface |
|---|---|
| Headlines, wordmark, card titles | Funnel Display 600 |
| Interface and body text | Geist 400 and 500 |
| Secret names, slugs, IDs, code | Geist Mono |

## Voice

Plain and exact. Say what works today and what is planned, and never blur the two. Don't claim a certification, a customer or a security feature that doesn't exist.
