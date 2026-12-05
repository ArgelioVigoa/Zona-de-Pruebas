# Quantum Gate Designer & Oracle Library — Audit report

**Repository:** `ArgelioVigoa/Zona-de-Pruebas`  
**Audit branch:** `gate-designer-audit-fixes-2026-12-04`  
**Base:** `main`  
**Date:** 2026-12-04  
**Status:** Targeted source audit and fixes committed to this branch; GitHub Actions results pending PR execution.

## Scope inspected

The review focused on the custom-gate workbench and its adjacent oracle modules:

- `quolab-nexus-gate-designer.html`
- `quolab-nexus-oracle-library.js`
- `quolab-nexus-tool-connector.js` (source inspection)
- `quolab-nexus-architect.html` and `quolab-nexus-quantum-notebook.html` (integration references and contracts)
- `schemas/custom-gate.schema.json`
- `tests/custom-gate-math.test.js`
- `tests/oracle-library.test.js`
- `.github/workflows/validate-gate-designer.yml`

The schema and existing tests were inspected. The workflow defines a `pull_request` trigger targeting both `web-preview` and `main`, and its path filters include the gate, oracle, docs, schema and tests. Therefore, a PR to `main` changing these files should trigger the validation job; no workflow change was needed.

## Confirmed findings and fixes

### 1. High — Shor discrete-log selection crashed before showing its form

**File:** `quolab-nexus-oracle-library.js`

**Reproduction:** Open Oracle Library and select “Shor · Logaritmo discreto” before configuring its fields.

**Cause:** The `select(id)` function contained a generator block that immediately read `$('N').value`, `$('a').value` and `$('b').value` before inserting those controls into the DOM. It also attempted to return generated code using `head`, which belongs to `generate()` and is not defined in `select()`.

**Fix:** Replaced the misplaced generator block with the Shor discrete-log configuration fields for N, a and b. Code generation remains in `generate()`.

**Regression coverage:** `tests/oracle-library.test.js` checks that selection creates the fields, does not read unrendered controls, and does not return generated code.

### 2. High — Shor discrete-log work register was not initialized to |1⟩

**File:** `quolab-nexus-oracle-library.js`

**Reproduction:** Generate the Shor discrete-log circuit and inspect the work-register initialization before applying controlled modular multipliers.

**Cause:** The generated circuit applied multiplication-modulo-N permutations to a work register that remained in its default `|0...0⟩` state. The intended modular-multiplication construction requires the work register to start at `|1⟩`.

**Fix:** Added `qc.x(work[0])` before the controlled modular multiplication blocks.

**Regression coverage:** `tests/oracle-library.test.js` checks that the generated Shor discrete-log block initializes `work[0]` and uses the modular permutation gates.

**Additional confirmed issue:** The controlled exponent-register loop originally reused the same U_a and U_b for every control qubit instead of applying U_a^(2^j) and U_b^(2^j). That would encode the wrong controlled powers for phase estimation.

**Additional fix:** Each loop iteration now constructs the corresponding modular multiplier with pow(a, 2**j, N) and pow(b, 2**j, N) before appending its controlled gate.

**Regression coverage:** The Oracle Library test now checks both controlled-power expressions.

### 3. Medium — Quantum-counting export encoded literal backslash-n text

**File:** `quolab-nexus-oracle-library.js`

**Reproduction:** Configure the Conteo cuántico oracle and generate its Python/Qiskit export.

**Cause:** The JavaScript string template used doubled backslash escapes in the generated Python body. That yields literal `\n` text instead of line breaks, so the exported source is malformed.

**Fix:** Corrected the escape sequences in the count-oracle generator so JavaScript produces real line breaks in the exported Python source.

**Regression coverage:** `tests/oracle-library.test.js` checks that the generator uses the normal newline escape and no longer contains the doubled escape.

### 4. High — Stored custom-gate labels could inject HTML into the saved-gates panel

**File:** `quolab-nexus-gate-designer.html`

**Reproduction:** Enter HTML markup in the gate name or symbol, save the gate, and reopen/render the saved-gates list. The previous renderer interpolated stored values and IDs into `innerHTML`.

**Cause:** User-controlled gate metadata and imported IDs were concatenated into an HTML string. An event-bearing HTML element could execute when the saved list was rendered.

**Fix:** Rebuilt saved-gate rows with DOM nodes, `textContent`, and `dataset` attributes. User-controlled names, symbols and IDs are no longer parsed as HTML. Load errors are surfaced in the notice panel.

**Regression coverage:** `tests/custom-gate-math.test.js` verifies the saved-gate renderer uses text nodes and does not assign saved data to `innerHTML`.

### 5. High — Gate Designer / Oracle Library Qiskit handoff was not handled by Notebook

**Files:** quolab-nexus-quantum-notebook.html and tests/oracle-library.test.js

**Reproduction:** From Gate Designer or Oracle Library, use the “Send Qiskit to Notebook” action while Quantum Notebook is open.

**Cause:** The ecosystem shell already forwarded OPENQ_CUSTOM_GATE_NOTEBOOK to the Notebook iframe and waited for OPENQ_CUSTOM_GATE_NOTEBOOK_RESPONSE, but the Notebook page had no receiver for that message. The Qiskit snippet was therefore not inserted and the sender received no acknowledgement.

**Fix:** Added a same-origin, parent-source-validated Notebook message handler. It rejects empty/oversized snippets and read-only exposition mode, creates a circuit cell, preserves the full Qiskit source through syncCircuitCellFromCode, renders the cell, saves the notebook and returns an acknowledgement.

**Regression coverage:** tests/oracle-library.test.js checks the message receiver, origin/source validation, source preservation and response event.

## Preserved files and boundaries

The fixes are limited to the Oracle Library, Gate Designer saved-list rendering, regression tests and this report. The existing custom-gate schema, oracle illustrations, Architect/Notebook integration files and tool connector were not replaced or deleted. No backend, Supabase secrets/configuration, deployment workflow or `main` branch changes were made.

## Tests and validation status

The existing workflow `.github/workflows/validate-gate-designer.yml` runs:

1. JSON syntax validation for `schemas/custom-gate.schema.json`.
2. `tests/custom-gate-math.test.js`.
3. `node --check` and `tests/oracle-library.test.js`.
4. Syntax checks for inline JavaScript in root HTML files.
5. Integration-contract checks for Gate Designer, Architect and Notebook.

The new regression assertions are included in the two test files invoked by this workflow. A draft PR to `main` triggered the workflow. The run for source commit `fe73bfa7ad04c6a17ff9d3d4083c5f4cfb32dc9c` completed with **success**: schema/matrix tests, Oracle Library syntax and regression tests, all inline JavaScript syntax checks, and integration-contract checks passed. [GitHub Actions run #47474562855](https://github.com/ArgelioVigoa/Zona-de-Pruebas/actions/runs/47474562855). This validates the committed source at that SHA; any later commit must be checked separately.

## Limitations

- No browser-driven end-to-end session was completed in this audit.
- No live Qiskit backend or quantum hardware execution was performed.
- The existing matrix test exercises a standalone mathematical reference implementation; it does not directly import the browser workbench's private functions.
- Oracle regression checks are source-contract checks; CI still needs to confirm syntax and integration contracts.
- Further review of every algorithm's mathematical correctness and all cross-frame message flows remains advisable after the automated checks.

## Review outcome

The confirmed defects above were corrected on the audit branch. Review the diff and CI checks before merging. This branch is not merged into `main`.
