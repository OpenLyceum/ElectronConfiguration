# Electron Configuration — Model

Educator-facing guide to the occupancy representation, neutral ground-state rules, curated ions and
table extents. Architecture and UI design choices are in
[implementation-notes.md](./implementation-notes.md).

## Overview

Electron Configuration supports first-semester general chemistry across four screens — **Fill the
Orbitals** (guided or manual building with Check feedback), **Patterns in the Table** (block
colouring, noble-gas cores and ground-state exceptions across `Z = 1–86`), **Make an Ion**
(stepwise electron removal and addition on curated main-group, transition-metal and post-transition
species) and **Configuration Detective** (identifying atoms and ions from orbital diagrams or
notations within `H–Kr`). It complements QuantumAtom3D's hydrogenic wavefunctions with a symbolic
many-electron occupancy model.

## Representation and optional shell view

Each orbital holds two spin-projection bits (at most one `↑` and one `↓` per box). Empty, singly
occupied and paired orbitals are explicit; orbitals within a subshell have no preferred spatial
orientation, and displayed `m_l` labels are one conventional basis.

Subshells sit on a schematic energy staircase ordered by the introductory filling sequence (`1s` at
the bottom, `4s` just below `3d`, `6s` below `4f` below `5d`) up to the extent's highest `p`
subshell (`4p`, `5p` or `6p`) plus the next `s` subshell (`5s`, `6s` or `7s`) for promoted states,
arranged in columns by `l` (`s, p, d, f`). The vertical axis is labelled **Energy (schematic)**:
heights encode filling order only, not quantitative orbital energies or the `3d < 4s` ordering in
bound transition-metal ions.

**Show electrons by shell** draws a `+Z` nucleus surrounded by evenly spaced rings grouped by
principal quantum number `n` as a valence-electron counting aid ("a counting view, not orbits"; off
by default).

## Neutral atoms, exceptions and checking

The default extent covers `H–Rn` (`Z = 1–86`, with `La–Lu` in a detached `f` row and a `57–71`
placeholder in group 3 of period 6). That row has 15 elements although an `f` subshell holds 14
electrons; the screen's info dialog notes that `La` or `Lu` is often placed in the `d` block. Preferences → Simulation or `?maxZ=36|54|86` narrows the sim
to `H–Kr`, `H–Xe` or `H–Rn`, and `?z=1..86` sets the starting element on the neutral exploration
screens.

Capacity-filling Aufbau predictions are shown separately from observed NIST ground states. Thirteen
neutral ground states through `Rn` override the simple rule:

- Period 4: `Cr [Ar] 3d⁵ 4s¹`, `Cu [Ar] 3d¹⁰ 4s¹`
- Period 5: `Nb [Kr] 4d⁴ 5s¹`, `Mo [Kr] 4d⁵ 5s¹`, `Ru [Kr] 4d⁷ 5s¹`, `Rh [Kr] 4d⁸ 5s¹`,
  `Pd [Kr] 4d¹⁰`, `Ag [Kr] 4d¹⁰ 5s¹`
- Period 6: `La [Xe] 5d¹ 6s²`, `Ce [Xe] 4f¹ 5d¹ 6s²`, `Gd [Xe] 4f⁷ 5d¹ 6s²`,
  `Pt [Xe] 4f¹⁴ 5d⁹ 6s¹`, `Au [Xe] 4f¹⁴ 5d¹⁰ 6s¹`

These are tabulated experimental overrides rather than consequences of a universal "half-filled /
full-filled" rule (`Nb`, `Ru`, `Rh`, `Pd` and `Pt` do not fit that slogan). Written spectroscopic
notation orders subshells by increasing `n` then `l`, and noble-gas shorthand always uses a
strictly smaller core (`Ne` is `[He] 2s² 2p⁶`, `Kr` is `[Ar] 3d¹⁰ 4s² 4p⁶`, and `O²⁻` / `Al³⁺` are
`[He] 2s² 2p⁶`).

On **Fill the Orbitals**, **Next electron** steps through simple Aufbau intermediates and lands on
the observed reference at the final electron (highlighting the `Cr`/`Cu` rearrangement). **Check**
distinguishes wrong electron count, nonreference subshell occupation and Hund-rule spin mismatches
(while blocking Pauli violations immediately), accepting any permutation of degenerate orbitals.
Hund's rule is graded one subshell at a time: the unpaired arrows within a subshell must be parallel,
but a whole subshell may point either way relative to another. Atoms with two open subshells are
therefore graded leniently: `Cr` with five `3d ↑` and `4s ↓` is accepted, although its observed ground
state (`⁷S`) has all six spins parallel. **Next electron** leaves a diagram alone once it holds the
target's electrons, and says so when it has to rearrange a hand-built diagram.

## Curated ions

**Make an Ion** exposes only a curated list of common ions (through `Rn`, including `Rb⁺`, `Sr²⁺`,
`Ag⁺`, `Cd²⁺`, `Sn²⁺`, `Sn⁴⁺`, `I⁻`, `Cs⁺`, `Ba²⁺` and `Pb²⁺`, ordered so each `maxZ` extent offers
a prefix). Cation steps remove electrons by descending `n` then `l` (`4s` before `3d`, `5p` before
`5s`), while anions fill the lowest open orbitals at fixed nuclear charge `Z`.

## Simplifications and assumptions

- **Symbolic occupancy, not a quantum solver.** No orbital energies, radial shapes, term symbols
  (`²S+1 L_J`), spin–orbit splittings or electron–electron correlations are computed.
- **No arbitrary gas-phase ion predictor.** Ion steps apply only to the curated species list; real
  multiply charged anions (such as `O²⁻`) are stabilised by crystal or solvation environments, not
  in isolation in vacuum.
- **Configuration Detective stays within `H–Kr` (`Z ≤ 36`)** regardless of `maxZ`, keeping
  identification prompts focused on introductory `1s–4p` species.

## References

- [OpenStax *Chemistry 2e*, §6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations)
  — Aufbau principle, Pauli exclusion, Hund's rule, periodic blocks, ions and exceptions.
- [NIST Atomic Spectra Database — Ground Levels and Ionization Energies](https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html)
  (including the NIST [Cr](https://physics.nist.gov/PhysRefData/Handbook/Tables/chromiumtable1.htm)
  and [Cu](https://physics.nist.gov/PhysRefData/Handbook/Tables/coppertable1.htm) tables) —
  reference neutral ground configurations for `Z = 1–86`.
