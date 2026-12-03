const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('quolab-nexus-oracle-library.js', 'utf8');
const designer = fs.readFileSync('quolab-nexus-gate-designer.html', 'utf8');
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
console.log('Oracle library contracts OK');
