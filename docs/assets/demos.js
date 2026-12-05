// Interface das demonstrações independentes com exemplos fictícios incorporados.
import { examples } from './examples.mjs';

const main = document.querySelector('[data-demo]');
const example = examples[main.dataset.demo];
const option = document.querySelector('#option');
const message = document.querySelector('#message');
const result = document.querySelector('#result');

function createTable(headers, rows, label) {
  const wrapper = document.createElement('div');
  wrapper.className = 'table-wrap';
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', label);

  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  for (const name of headers) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = name;
    header.append(cell);
  }

  const body = table.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    for (const value of row) line.insertCell().textContent = String(value);
  }

  wrapper.append(table);
  return wrapper;
}

document.querySelector('#input').append(createTable(example.inputHeaders, example.input, 'Dados de entrada fictícios'));
option?.addEventListener('change', () => {
  result.replaceChildren();
  message.textContent = 'Seleção alterada. Processe o exemplo para atualizar o resultado.';
});
document.querySelector('#run').addEventListener('click', () => {
  const parseXml = (source) => new DOMParser().parseFromString(source, 'application/xml');
  const rows = example.run(option?.value, parseXml);
  message.textContent = rows.length === 1 ? '1 linha no resultado.' : `${rows.length} linhas no resultado.`;
  result.replaceChildren(createTable(example.outputHeaders, rows, 'Resultado do processamento'));
});
