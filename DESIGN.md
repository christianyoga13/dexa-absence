---
name: "Dexa Ledger"
description: "An editorial, sharp-ledger enterprise design system for Dexa Group's WFH Attendance and HRD Employee Monitoring web portal."
---

## Overview

Dexa Ledger is built for speed, auditability, and operational clarity across two daily workflows at Dexa Group: employee work-from-home attendance check-in (with timestamp capture and photo proof) and HRD employee master-data and attendance monitoring.

The visual direction pairs warm archival paper surfaces with deep crimson authority and clinical teal verification states. Surfaces are flat and structured with crisp `1px` hairline borders and `4px` corners—evoking a precision pharmaceutical laboratory ledger rather than a decorative consumer SaaS dashboard.

## Colors

The palette uses **Industrial Crimson** (`#780026` / `#9F1239`) for primary actions and brand authority, **Clinical Teal** (`#006A63`) for verified attendance and active status indicators, and **Warm Paper** (`#FFF8F5` / `#FCF2EB`) surfaces anchored by warm charcoal ink (`#1F1B17`).

- **Primary:** Deep crimson for primary actions, active navigation indicators, and brand identity.
- **Secondary (Teal):** Reserved for verified WFH attendance, active employee status, and live clock indicators.
- **Error:** Used strictly for validation errors, absent/late flags, and destructive confirmations.
- **Surfaces:** Flat tonal stepping from `#FFFFFF` (cards/inputs) over `#FFF8F5` (page canvas) and `#FCF2EB` / `#F6ECE6` (table headers and recessed panels).

```yaml
colors:
  light:
    primary: "#780026"
    on-primary: "#FFFFFF"
    primary-container: "#9F1239"
    on-primary-container: "#FFADB6"
    secondary: "#006A63"
    on-secondary: "#FFFFFF"
    secondary-container: "#99EFE5"
    on-secondary-container: "#006F67"
    tertiary: "#004231"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#005C45"
    on-tertiary-container: "#88D2B5"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F5"
    on-background: "#1F1B17"
    surface: "#FFF8F5"
    surface-dim: "#E2D8D2"
    surface-bright: "#FFF8F5"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FCF2EB"
    surface-container: "#F6ECE6"
    surface-container-high: "#F0E6E0"
    surface-container-highest: "#EAE1DA"
    on-surface: "#1F1B17"
    surface-variant: "#FDDADC"
    on-surface-variant: "#594143"
    outline: "#8C7072"
    outline-variant: "#E0BEC1"
    inverse-surface: "#342F2B"
    inverse-on-surface: "#F9EFE8"
    inverse-primary: "#FFB2BA"
  dark:
    primary: "#FFB2BA"
    on-primary: "#670020"
    primary-container: "#9F1239"
    on-primary-container: "#FFADB6"
    secondary: "#80D5CB"
    on-secondary: "#003733"
    secondary-container: "#007068"
    on-secondary-container: "#9AF0E5"
    tertiary: "#8BD5B8"
    on-tertiary: "#003829"
    tertiary-container: "#005C45"
    on-tertiary-container: "#88D2B5"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#17130F"
    on-background: "#EAE1DA"
    surface: "#17130F"
    surface-dim: "#17130F"
    surface-bright: "#3E3834"
    surface-container-lowest: "#110D0A"
    surface-container-low: "#1F1B17"
    surface-container: "#231F1B"
    surface-container-high: "#2E2925"
    surface-container-highest: "#393430"
    on-surface: "#EAE1DA"
    surface-variant: "#594143"
    on-surface-variant: "#E0BEC1"
    outline: "#A8898C"
    outline-variant: "#594143"
    inverse-surface: "#EAE1DA"
    inverse-on-surface: "#342F2B"
    inverse-primary: "#B32446"
```

## Typography

Three Google Fonts create clear hierarchy between interface headers, operational prose, and machine-readable identifiers:

- **Sora** (`headline`): Geometric clarity for page titles, section headers, and live clock readouts.
- **Work Sans** (`body`): Neutral, open-counter legibility for forms, table cells, and Indonesian operational copy.
- **Fira Code** (`mono`): Tabular precision for NIP (`DX-2024-0142`), WIB timestamps (`08:24:15 WIB`), and coordinates.

```yaml
typography:
  display-md:
    fontFamily: "Sora"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Sora"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Sora"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Sora"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Sora"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Work Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Work Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Work Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Work Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Work Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Work Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Fira Code"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.25px
  mono-md:
    fontFamily: "Fira Code"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a **1280px max-width centered operational grid** with `32px` outer horizontal padding and `24px` section gaps. Employee WFH Attendance uses an **asymmetric two-column split** (7/12 primary check-in & photo capture on the left, 5/12 daily status & recent log on the right). HRD screens use a **full-width ledger table** with a single-row filter toolbar above it.

All spacing adheres to a `4px` / `8px` base rhythm. Component internal padding (`8px`, `12px`, `16px`) stays strictly distinct from section-level gaps (`24px`, `32px`, `48px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Dexa Ledger is a **flat, hairline-structured system** with zero drop shadows on cards, tables, or navigation bars. Hierarchy is communicated through:

1. **Tonal surface stepping:** `#FFF8F5` canvas behind `#FFFFFF` active work surfaces and `#FCF2EB` table headers/sub-panels.
2. **Crisp 1px borders:** `outline-variant` (`#E0BEC1`) for structural dividers and card boundaries; `outline` (`#8C7072`) for focused inputs.
3. **Modal overlay:** Only floating modals/drawers use a dark `scrim` backdrop (`bg-light-on-surface/40`) and a crisp `1px` border.

## Shapes

Sharp ledger geometry: `4px` (`DEFAULT`) for buttons, inputs, cards, and table containers; `2px` (`sm`) for status badges and inline code tags; `9999px` (`full`) reserved exclusively for circular user avatars.

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 6px
  lg: 8px
  full: 9999px
```

## Motion & Micro-interaction

Motion is mechanical, crisp, and restrained. Interactive state changes (button hover, row highlight, focus ring) respond in `100ms` with `ease-out`. Modals and inline row expansions transition in `200ms`. Nothing bounces, pulses decoratively, or loops.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, operational, polite Indonesian corporate language—clear and respectful without fluff or exclamation marks.
- **Capitalisation:** Sentence case for headings, form labels, and buttons (`Catat Absen Masuk`, `Tambah Karyawan`, `Simpan Perubahan`).
- **Terminology:** Consistently use *Karyawan* (not *Pegawai*), *Absensi WFH*, *NIP*, *Divisi*, and *Bukti Foto*.
- **Button Labels:** Action-oriented Indonesian verb phrases (`Masuk ke Portal`, `Catat Absen Masuk`, `Simpan Data Karyawan`, `Lihat Bukti Foto`).
- **Numbers & Dates:** Indonesian date format (`05 Des 2026`), 24-hour WIB time (`08:24:15 WIB`), always rendered with `tabular-nums` and `font-mono`.

## Components

Component implementations live as individual HTML sticker sheet files in `components/`.

- **Badge** → `badge-success`, `badge-status`, `badge-error`, `badge-numeric`
- **Button** → `button-primary`, `button-secondary`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- **Input Field** → `input-field-text`, `input-field-error`, `input-field-icon`
- **Modal** → `modal-standard`
- **Table** → `table-standard`, `table-interactive`

## Do's and Don'ts

- **Do** use flat `#FFFFFF` cards on `#FFF8F5` paper with `1px` `outline-variant` borders and `4px` (`rounded`) corners.
- **Do** use `tabular-nums` on all timestamps, dates, NIPs, and row counts.
- **Don't** use gradients, glowing blobs, glassmorphism (`backdrop-blur`), drop shadows on cards, or `border-l-4` accent stripes.
- **Don't** add decorative `01 / 02 / 03` badges, generic icon-title-description grids, or fake marketing buzzwords.
- **Don't** invent unrequested KPI cards or extra charts on HRD tables when a clean, scannable ledger is clearer.
