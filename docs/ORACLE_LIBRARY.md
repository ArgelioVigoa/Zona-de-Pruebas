# Quantum Oracle Library — QuOLab Nexus

## Source basis

This module is based on Renato Portugal, *Algoritmos Cuánticos Básicos* (Spanish translation, 1 October 2022). It follows the book's circuit model and keeps the oracle separate from the algorithm's preparation, post-processing and measurement.

## Algorithm modules

| Module | Book section | Oracle structure | Qubit model in the designer |
|---|---|---|---|
| Deutsch | Chapter 3, §§3.1–3.6 | Boolean oracle (U_f|x\rangle|j\rangle=|x\rangle|j\oplus f(x)\rangle); economical phase form (U'_f|x\rangle=(-1)^{f(x)}|x\rangle) | 2 qubits, or 1 in phase form |
| Deutsch–Jozsa | Chapter 4, especially §4.5 | Same reversible Boolean oracle, with a truth table satisfying the constant/balanced promise; phase form needs no ancilla | (n+1), or (n) in phase form |
| Bernstein–Vazirani | Chapter 5, §§5.1–5.6 | (f(x)=s\cdot x\pmod 2); implement with CNOTs from the secret-string positions to the target, or Z gates in phase form | (n+1), or (n) in phase form |
| Simon | Chapter 6, §6.6 | Two-register reversible function oracle for a two-to-one function with (f(x)=f(x\oplus s)); the example module uses the canonical (f(x)=\min(x,x\oplus s)) | (2n) qubits |
| Shor — factorization | Chapter 7, §7.3 | Textbook modular-exponentiation operator (U_N^{(a)}|\ell\rangle|y\rangle=|\ell\rangle|y\oplus a^\ell\bmod N\rangle) | Exponent and work registers derived from (N) |
| Shor — discrete logarithm | Chapter 8 and §10.3 | Controlled modular operators (U_a) and (U_b) acting on a shared modular work register | Two control registers plus one work register |
| Grover | Chapter 9, §§9.1–9.5 | Phase oracle (U_f=\sum_x(-1)^{f(x)}|x\rangle\langle x|); diffusion is a separate operator | (n) search qubits in phase form; (n+1) for bit-oracle form |
| Phase estimation (Kitaev) | Chapter 10, §10.1 | Controlled powers (U^{2^j}) acting on a supplied eigenstate | (m) phase qubits plus target register |
| Quantum counting | Chapter 10, §10.4 | Phase estimation of the Grover iterate, built from a marked-state oracle and controlled diffusion | (m) phase qubits plus (n) search qubits |

## Implementation notes and limits

- The user chooses (n) where the algorithm supports a variable-size input register. Deutsch is inherently a one-bit problem. Simon requires two (n)-qubit registers. Shor's register sizes are derived from the modulus (N), not chosen independently.
- Deutsch, Deutsch–Jozsa, Bernstein–Vazirani and Grover offer an economical phase-oracle form where the book permits the second register to be removed.
- The Deutsch–Jozsa module validates the truth-table length and the constant/balanced promise.
- The Simon module creates one valid canonical two-to-one function for the selected nonzero secret string; it does not enumerate every possible Simon function.
- The Shor factorization module builds the reversible modular-exponentiation oracle described in §7.3. It does not claim to implement the entire order-finding/factorization workflow.
- The Shor discrete-log module constructs controlled modular multiplication blocks for small demonstrations. Matrix-based modular multiplication is intended only for small moduli.
- The phase-estimation module is a one-qubit demonstration (U=P(2\pi\phi)) with eigenstate (|1\rangle), not an arbitrary user-supplied unitary/eigenstate interface.
- Quantum counting uses controlled Grover iterations; circuit size increases exponentially with phase-register precision. Start with small (n) and (m).
- Generated code is Qiskit source for export or sending to Quantum Notebook. This UI does not itself certify execution on quantum hardware or a speedup.
- Qiskit uses little-endian qubit indexing. The templates map bit strings to integer basis states consistently with that convention.

## Existing custom workbench

The previous matrix/circuit designer remains intact and is reachable from **Create custom oracle**. It retains complex matrix editing, unitarity validation, one/two-qubit circuit composition, Bloch visualization, Qiskit export, local saved gates, Architect/Notebook handoff and optional configured-backend matrix testing.

## Book references used

- Chapter 3, pp. 26–31: Deutsch oracle and economical phase oracle.
- Chapter 4, pp. 33–39: Deutsch–Jozsa oracle implementation.
- Chapter 5, pp. 40–45: Bernstein–Vazirani oracle.
- Chapter 6, pp. 47–55: Simon oracle circuit.
- Chapter 7, pp. 56–60: modular-exponentiation operator for Shor.
- Chapter 8, pp. 75–80 and Chapter 10, §10.3: discrete logarithm.
- Chapter 9, pp. 81–90: Grover phase oracle and economical implementation.
- Chapter 10, pp. 91–102: phase estimation and quantum counting.
- Chapter 11, pp. 103–104: common oracle framework and its limits.
