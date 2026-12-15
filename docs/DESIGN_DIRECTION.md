# Design Direction — Cinematic Cricket Editorial

## Chosen direction

**Cinematic sports publication**, with a premium editorial layer and a clear, approachable interface.

### Visual palette
- Midnight: `#080D18`
- Deep navy: `#101D30`
- Electric blue: `#16B9E8`
- Stadium green: `#0C3A2B` (used sparingly for pitch/field moments)
- Off-white: `#F2F4F8`
- Muted slate: `#94A3B8`
- Warm auction accent: `#F2B84B`

Franchise identity colours should appear only in their team-specific contexts. They should not overpower the global brand palette.

### Typography
- Display headlines: editorial serif with strong contrast.
- Navigation and body: modern sans-serif.
- Prices and statistics: tabular numerals.
- Use generous spacing and large headlines. Avoid dense dashboard grids.

## Signature animation 01: Particle Scatter Hero

The homepage hero stadium image is represented by a controlled particle field. Pointer movement creates a local repulsion force and the particles spring back to their source positions.

Implementation guidance:
- Three.js instanced points/buffers; avoid 90,000 independently managed DOM elements.
- Adaptive quality tiers: high-end desktop can use a larger point budget; mid-range devices use fewer particles; touch/low-power/reduced-motion uses the still image.
- Pause rendering when the hero is off-screen or the page is hidden.
- No continuous animation when the pointer is idle.
- Preserve a readable static background and text if WebGL is unavailable.
- Use `prefers-reduced-motion` and a user-visible motion toggle.

## Signature animation 02: Blueprint Reveal

A cursor/scroll-controlled liquid mask reveals a photograph beneath a blueprint-like overlay. Use this on selected franchise and player feature panels, not every card.

Implementation guidance:
- CSS mask/clip-path or a lightweight shader where supported.
- On touch devices, trigger a short scroll reveal rather than requiring cursor movement.
- Keep image and text accessible if animation fails.
- Use the same interaction language consistently across a small number of feature panels.

## Supporting micro-interactions (not additional signature effects)
- Subtle fade/slide on section entry.
- Small hover lift and image zoom on cards.
- Count-up for key numbers, once when visible.
- Smooth underline/active-state transitions in navigation.
- Animated purse bar only when a user changes a simulator bid.
- Gavel/acquisition confirmation animation only inside the simulator.

Avoid gravity-based page physics, jelly scroll, spiral galleries, constant parallax, forced 3D transitions and heavy background video. They reduce usability and performance without adding meaningful cricket insight.

## Photography and image-credit system

Photography is a core part of the visual identity:
- Stadium hero and crowd atmosphere.
- Player portraits.
- Franchise/team photography.
- Auction-room and gavel imagery.
- Trophy and match-action editorial imagery.

Do not bundle unlicensed photos or logos. Use official/licensed/commissioned/appropriately licensed assets. Every external image must have a record in `assets/image_credits/image_credits_template.csv` with creator, source URL, licence/permission, retrieval date, required attribution and placement.

The translucent `ⓘ` credit control opens a compact overlay with creator, source and licence. Credit does not substitute for permission to use an image.

## Responsive and accessibility rules
- Desktop: full cinematic hero and pointer interactions.
- Tablet: reduced particle count and touch-friendly reveal.
- Mobile: static hero fallback by default, compressed image variants and no hover-only content.
- Respect reduced motion, keyboard focus and contrast.
- Avoid scroll hijacking and layout shifts.
