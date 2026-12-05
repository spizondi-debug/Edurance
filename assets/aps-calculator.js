/* Public baseline APS calculator, shared by the page and school embed. Marks stay in the browser. */
(function () {
  'use strict';
  var SUBJECTS = ["English Home Language","English First Additional Language","Afrikaans Home Language","Afrikaans First Additional Language","isiZulu Home Language","isiXhosa Home Language","Sesotho Home Language","Setswana Home Language","Sepedi Home Language","Xitsonga Home Language","Tshivenda Home Language","siSwati Home Language","isiNdebele Home Language","isiZulu First Additional Language","isiXhosa First Additional Language","Mathematics","Mathematical Literacy","Technical Mathematics","Physical Sciences","Technical Sciences","Life Sciences","Accounting","Business Studies","Economics","Geography","History","Agricultural Sciences","Computer Applications Technology","Information Technology","Engineering Graphics and Design","Tourism","Consumer Studies","Hospitality Studies","Visual Arts","Dramatic Arts","Music","Religion Studies","Life Orientation"];
  var defaults = ['English Home Language', '', 'Mathematics', 'Life Orientation', '', '', ''];
  var rows = document.getElementById('rows');
  if (!rows) return;
  var completed = false;
  function level(mark) { return mark >= 80 ? 7 : mark >= 70 ? 6 : mark >= 60 ? 5 : mark >= 50 ? 4 : mark >= 40 ? 3 : mark >= 30 ? 2 : 1; }
  function addRow(name) {
    var n = rows.children.length + 1;
    var row = document.createElement('div'); row.className = 'calc-row';
    var select = document.createElement('select'); select.setAttribute('aria-label', 'Subject ' + n);
    var blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choose a subject'; select.appendChild(blank);
    SUBJECTS.forEach(function (subject) { var option = document.createElement('option'); option.value = subject; option.textContent = subject; option.selected = subject === name; select.appendChild(option); });
    var input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = '100'; input.step = 'any'; input.inputMode = 'decimal'; input.placeholder = '%'; input.setAttribute('aria-label', 'Mark in percent for subject ' + n);
    var status = document.createElement('span'); status.className = 'calc-level'; status.id = 'subject-status-' + n;
    input.setAttribute('aria-describedby', status.id); select.setAttribute('aria-describedby', status.id);
    row.appendChild(select); row.appendChild(input); row.appendChild(status); rows.appendChild(row);
    select.addEventListener('change', calculate); input.addEventListener('input', calculate);
  }
  function calculate() {
    var items = [], seen = Object.create(null), errors = 0;
    Array.prototype.forEach.call(rows.children, function (row) {
      var select = row.querySelector('select'), input = row.querySelector('input'), status = row.querySelector('.calc-level');
      var subject = select.value, raw = input.value;
      row.classList.remove('lo', 'counted', 'invalid'); status.textContent = '';
      select.removeAttribute('aria-invalid'); input.removeAttribute('aria-invalid');
      function invalid(message, field) { errors++; row.classList.add('invalid'); status.textContent = message; field.setAttribute('aria-invalid', 'true'); }
      if (input.validity.badInput) { invalid('Enter a number from 0 to 100.', input); return; }
      if (raw === '') return;
      if (!subject) { invalid('Choose a subject for this mark.', select); return; }
      var mark = Number(raw);
      if (!Number.isFinite(mark) || mark < 0 || mark > 100) { invalid('Use a mark from 0 to 100.', input); return; }
      if (seen[subject]) { invalid('This subject is already entered.', select); return; }
      seen[subject] = true;
      items.push({ row: row, level: level(mark), lo: subject === 'Life Orientation' });
    });
    var pool = items.filter(function (item) { return !item.lo; }).sort(function (a, b) { return b.level - a.level; });
    var best = pool.slice(0, 6), total = best.reduce(function (sum, item) { return sum + item.level; }, 0);
    items.forEach(function (item) { var counted = best.indexOf(item) !== -1; item.row.classList.toggle('lo', item.lo); item.row.classList.toggle('counted', counted); item.row.querySelector('.calc-level').textContent = item.lo ? 'Not counted: Life Orientation' : 'Level ' + item.level + (counted ? '' : ' · not in best 6'); });
    document.getElementById('aps').textContent = total;
    var summary;
    if (errors) summary = 'Fix the highlighted ' + (errors === 1 ? 'entry' : 'entries') + '. The number shown is a partial score from valid, distinct subjects.';
    else if (!pool.length) summary = 'Choose your subjects and add marks to see your APS. Life Orientation is excluded.';
    else if (pool.length < 6) summary = 'Partial score: ' + pool.length + ' distinct subject' + (pool.length === 1 ? '' : 's') + ' entered. Add ' + (6 - pool.length) + ' more for a full baseline APS.';
    else summary = "Baseline APS from your best six distinct subjects, excluding Life Orientation. Check the institution's own scoring method and subject requirements; admission is not guaranteed.";
    document.getElementById('summary').textContent = summary;
    if (!errors && pool.length >= 6 && !completed && location.protocol === 'https:') {
      completed = true;
      try { fetch('https://eduranceapp.com/api/public/stats/aps-calculated', { method: 'POST', mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (error) { /* Completion counts never block the calculator. */ }
    }
  }
  defaults.forEach(addRow);
  document.getElementById('add').addEventListener('click', function () { addRow(''); });
})();
