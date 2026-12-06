---
name: Nikola Limpet's portfolio
description: A painted night over a cloud city, lit by the software running inside it.
colors:
  deep: "#0b1026"
  night: "#1a234a"
  ground: "#13151f"
  star: "#f4f6fb"
  star-2: "#c6cce5"
  amber: "#f6b350"
  amber-hi: "#ffcd7a"
  amber-ink: "#1d1404"
  teal: "#78f0dc"
typography:
  display:
    fontFamily: "Source Serif 4, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.6rem, 4.75vw, 5.25rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Source Serif 4, Iowan Old Style, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: "10px"
  panel: "18px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 5.2vw, 80px)"
  form-gap: "18px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.control}"
    padding: "0 26px"
  button-outline:
    textColor: "{colors.star}"
    rounded: "{rounded.control}"
    padding: "0 26px"
  input:
    backgroundColor: "{colors.deep}"
    textColor: "{colors.star}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
  filter-current:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
  lamplit-panel:
    rounded: "{rounded.panel}"
---

## Overview

The portfolio takes place over one night. The ridge holds the robot, courier corgi and server rack. A meteor lands on the rack like a deploy. Below the ridge, real project screenshots appear through lit building windows. The sky continues behind the constellations and the contact section before dawn at the river.

## Colors

Amber marks primary actions and lit windows. Use warm ink on filled amber controls and starlight for type over the sky. The softened starlight color carries supporting copy. Teal belongs to the meteor trail and painted magic.

## Typography

Locally hosted Source Serif 4 sets the display, body and controls. Use weight and scale to distinguish headings from copy. Give project metrics tabular figures so adjacent counts read cleanly.

## Layout

The main content caps at 1440px with responsive gutters. The project windows pair on desktop and stack at 860px and below. At those widths the spellbook enters normal flow. The witch travels through the sky above the About copy across widths. The portrait and phone hero layouts reposition the crew together so the courier's destination stays in frame.

## Elevation & Depth

The hills lag behind the city as the visitor scrolls. The ridge anchors the pets while the foreground ferns travel fastest. The Work lantern hangs in the gap between windows on wide screens. The About lantern hangs between the copy and the spellbook.

Pause and reduced motion show the composed resting scene. Resume eases offsets and rotation back in over 350 ms. Keep the decorative motion clear of text and buttons throughout the scroll.

## Shapes

Buttons and form fields use softly rounded corners. Pills distinguish filters, the header contact link and the motion toggle. The lamplit experience and contact panels use a broader radius and warm light near the top edge.

## Components

- The amber button marks the primary action. The outline button pairs with it when a second action is useful.
- Project windows frame the real product screenshot. The title, live link and disclosure sit beneath the sill.
- The toolkit arranges stars around each skill group. The AWS certification is a linked star with a visible name.
- The motion toggle remains available during scroll and announces whether it will pause or resume the scene.
