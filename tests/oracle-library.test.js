const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('quolab-nexus-oracle-library.js', 'utf8');
const designer = fs.readFileSync('quolab-nexus-gate-designer.html', 'utf8');
const notebook = fs.readFileSync('quolab-nexus-quantum-notebook.html', 'utf8');
for (const id of ['deutsch','dj','bv','simon','shorf','shord','grover','qpe','count']) {
  assert(source.includes("id:'" + id + "'") || source.includes("id===' " + id), 'missing algorithm module: ' + id);
}
for (const name of ['Deutsch–Jozsa','Bernstein–Vazirani','Simon','Grover','Estimación de fase (Kitaev)','Conteo cuántico']) {
  assert(source.includes(name), 'missing display name: ' + name);
}
for (const contract of ['qc.diagonal','mcx_pattern','QuantumCircuit(2*n)','pow(a, 2**j, N)','controlled_mcz']) {
  assert(source.includes(contract), 'missing oracle implementation contract: ' + contract);
}
assert(designer.includes('quolab-nexus-oracle-library.js'), 'oracle library script is not loaded');
assert(source.includes('OPENQ_CUSTOM_GATE_NOTEBOOK'), 'Notebook handoff missing');
assert(source.includes('olcustom'), 'custom-oracle entry point missing');
assert.match(notebook, /d\.type==='OPENQ_CUSTOM_GATE_NOTEBOOK'/, 'Notebook must receive the Gate Designer Qiskit handoff');
assert.match(notebook, /e\.source!==window\.parent\|\|e\.origin!==location\.origin/, 'Notebook handoff must validate its parent and origin');
assert.match(notebook, /syncCircuitCellFromCode\(cell,d\.code\)/, 'Notebook must preserve the Qiskit source in a circuit cell');
assert.match(notebook, /OPENQ_CUSTOM_GATE_NOTEBOOK_RESPONSE/, 'Notebook must acknowledge the handoff');


// Regression: selecting Shor discrete-log must build its configuration form.
// The previous implementation read N/a/b before those controls existed and
// returned generated code from the UI-selection function.
const selectStart = source.indexOf('function select(id)');
const selectEnd = source.indexOf('function updateTotal()', selectStart);
assert.ok(selectStart >= 0 && selectEnd > selectStart, 'oracle selection function must exist');
const selectSource = source.slice(selectStart, selectEnd);
assert.match(selectSource, /if\(id==='shord'\)f=field\('N'/);
assert.match(selectSource, /field\('b','Base b coprima con N'/);
assert.doesNotMatch(selectSource, /\$\('N'\)\.value/, 'selection must not read unrendered Shor fields');
assert.doesNotMatch(selectSource, /return head\+/, 'selection must not generate code');

const generateStart = source.indexOf('function generate()');
const shordStart = source.indexOf("if(id==='shord')", generateStart);
const qpeStart = source.indexOf("if(id==='qpe')", shordStart);
assert.ok(shordStart >= 0 && qpeStart > shordStart, 'Shor discrete-log generator must exist');
const shordGenerator = source.slice(shordStart, qpeStart);
assert.match(shordGenerator, /qc\.x\(work\[0\]\)/, 'Shor discrete-log work register must start in |1>');
assert.match(shordGenerator, /PermutationGate/, 'Shor discrete-log must construct modular permutation gates');
assert.match(shordGenerator, /multiply_mod\(pow\(a, 2\*\*j, N\), N, n_work\)/, 'each exponent control must apply U_a^(2^j)');
assert.match(shordGenerator, /multiply_mod\(pow\(b, 2\*\*j, N\), N, n_work\)/, 'each exponent control must apply U_b^(2^j)');

const countStart = source.indexOf("if(id==='count')", generateStart);
const buildStart = source.indexOf('\n}\nfunction build', countStart);
assert.ok(countStart >= 0 && buildStart > countStart, 'quantum counting generator must exist');
const countGenerator = source.slice(countStart, buildStart);
assert.ok(countGenerator.includes('\\n'), 'generated Python must use newline escapes');
assert.ok(!countGenerator.includes('\\\\n'), 'generated Python must not contain literal backslash-n text');

console.log('Oracle library contracts OK');
