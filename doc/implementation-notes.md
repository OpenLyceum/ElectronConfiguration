# Electron Configuration — Implementation Notes

Developer notes on the occupancy model, immutable state transitions, accessibility and testing.
Chemistry rules, ground-state overrides and ion scope are in [model.md](./model.md).

## Architecture

```
src/
  main.ts                     Sim, shared PreferencesModel, four screens, portrait screen selector
  common/model/               Configurations.ts, ConfigurationModel.ts, TableExtent.ts
  common/view/                ConfigurationScreenView, OrbitalBoardNode, ConfigurationSummary,
                              ConfigurationNode, ChargeTallyNode, ShellNode, ElementLeftControls,
                              ResponsiveScreenView, ElectronConfigurationKeyboardHelpContent
  fill-orbitals/              FillTheOrbitalsScreen, FillTheOrbitalsModel, view, keyboard help
  periodic-patterns/          PatternsInTheTableScreen, PatternsInTheTableModel, view, keyboard help
  ions/                       MakeAnIonScreen, MakeAnIonModel, view, keyboard help
  configuration-detective/    ConfigurationDetectiveScreen, ConfigurationDetectiveModel, view, help
  preferences/                ElectronConfigurationPreferencesModel / Node, query parameters
  i18n/                       StringManager + strings_{en,fr,es}.json
```

Four independent screen models share `ConfigurationModel` and the Scenery-free reference tables in
`Configurations.ts`. `ElectronConfigurationPreferencesModel` owns the shared
`tableExtentProperty` (`H–Kr` / `H–Xe` / `H–Rn`), seeded from `?maxZ=36|54|86`; `?z=1..86` seeds
the initial element on Fill the Orbitals and Patterns in the Table.

## Key design decisions

- **Immutable orbital arrays and read-only public Properties.** `ConfigurationModel` exposes
  `diagramProperty`, `marksProperty` and `solvedProperty` as `TReadOnlyProperty` views over private
  Properties. Every edit replaces the occupancy array rather than mutating boxes in place, so undo
  history stores plain array snapshots and no-op actions (Clear on an empty board, Remove on an
  empty box) push no undo entry.
- **Element changes preserve manual work on Fill the Orbitals.** Stepping `Z` up on Fill the
  Orbitals keeps the current diagram and undo stack so students can build across a period one
  electron at a time, whereas Patterns in the Table loads each element's NIST reference
  configuration immediately.
- **Extent clamping across `reset()`.** Narrowing `tableExtentProperty` clamps `Z` and the ion
  index via `setValueAndRange`, rebuilds and disposes the orbital board, neutral-comparison inset
  and periodic table, and clears Fill the Orbitals diagrams (and drops undo entries) that used subshells
  outside the smaller extent (Detective always keeps the `H–Kr` diagram). Because `NumberProperty.reset()` restores
  initial construction ranges, `reset()` re-applies the current `TableExtent` afterward.
- **Fixed-bounds `OrbitalBoardNode` and leaf-only PDOM paragraphs.** `OrbitalBoardNode` freezes its
  layout bounds so Pauli-shake, arrow pop-in and flying-electron ion animations never shift sibling
  panels. `accessibleParagraph` is placed only on leaf nodes (never on a container that also owns
  focusable buttons, which would trip Scenery's `PDOMInstance.sortChildren` assertion when sibling
  content updates).

## Accessibility

- Orbital boxes are custom PDOM buttons (`Space`/`Enter` cycles `empty → ↑ → ↑↓ → empty`, `U` adds
  `↑`, `D` adds `↓`, `Delete`/`Backspace` removes), paired with pointer click-to-cycle and tray/box
  `DragListener`s (separate from PDOM `click` because `DragListener` ignores PDOM clicks).
- Non-interactive reference diagrams (the neutral comparison on Make an Ion) expose a single
  summary paragraph rather than duplicate focusable boxes; Detective masks element identity in
  `ConfigurationSummary` until solved.
- `ConfigurationModel.feedbackEmitter` fires for every feedback message, including repeats, and drives the
  live-region feedback; `diagramText` and `ConfigurationSummary` leave out the electron count on identify
  and isoelectronic challenges, where it is the answer.
- `ResponsiveScreenView` provides a scrollable portrait column with `focusin` auto-scrolling and a
  keyboard-operable `VSlider` scrollbar.

## Testing

- `tests/Configurations.test.ts` — independent spectroscopic-notation fixtures across `Z = 1–86`
  (all 13 Aufbau overrides, regular neighbors, noble-gas cores and curated main-group, `d`-block
  and post-transition ions), electron conservation for all 86 neutral atoms, Hund/Pauli grading,
  undo invariants and `TableExtent` clamping.
- `tests/memory-leak.test.ts` — WeakRef/GC disposal across all four screen models (owned and shared
  `tableExtentProperty`), rebuilt Make an Ion surroundings trays, `OrbitalBoardNode`, chips,
  `ShellNode`, `ChargeTallyNode` and `ConfigurationSummary`.
- `tests/browser/` (`npm run test:browser`) — Playwright keyboard, orbital-box interaction and
  responsive layout checks.
