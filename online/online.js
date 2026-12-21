// The online matrix. Tasks live in localStorage only; nothing is sent anywhere.
(function () {
  'use strict';
  var KEY = 'eisenhower-matrix-online';
  var NAMES = { do: 'Do', sc: 'Schedule', de: 'Delegate', ba: 'Backlog' };
  var ORDER = ['do', 'sc', 'de', 'ba'];
  var DO_LIMIT = 6;
  var EXAMPLES = [
    ['do', 'Send the invoice due today'], ['do', 'Call the plumber about the leak'],
    ['sc', 'Book a dentist check-up'], ['sc', 'Plan next month\'s budget'], ['sc', 'Walk for 30 minutes'],
    ['de', 'Reply to the meeting invite'], ['de', 'Pick up a parcel'],
    ['ba', 'Sort old photos'], ['ba', 'Compare phone cases']
  ];
  function $(id) { return document.getElementById(id); }

  var tasks = load();
  var undoState = null, toastTimer = null, dragId = null;

  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (t) { return t && typeof t.text === 'string' && NAMES.hasOwnProperty(t.box); })
      .map(function (t) { return { id: newId(), text: t.text, box: t.box, done: t.done === true }; });
  }
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); $('saveerr').hidden = true; }
    catch (e) { $('saveerr').hidden = false; }
  }
  function newId() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
  function find(id) { return tasks.filter(function (t) { return t.id === id; })[0]; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function row(t) {
    var li = el('li', t.done ? 'done' : '');
    li.dataset.id = t.id;
    li.draggable = true;
    var tick = el('input');
    tick.type = 'checkbox';
    tick.checked = t.done;
    tick.setAttribute('aria-label', 'Done: ' + t.text);
    tick.onchange = function () { t.done = tick.checked; commit(); focusIn(t.id, 'input'); };
    var words = el('button', 'words', t.text);
    words.type = 'button';
    words.title = 'Edit';
    words.onclick = function () { edit(words.closest('li'), t); };
    var move = el('select', 'move');
    move.setAttribute('aria-label', 'Move: ' + t.text);
    var hint = el('option', '', 'Move');
    hint.value = '';
    hint.hidden = true;
    move.appendChild(hint);
    ORDER.forEach(function (q) {
      if (q === t.box) return;
      var o = el('option', '', NAMES[q]);
      o.value = q;
      move.appendChild(o);
    });
    move.onchange = function () { place(t.id, move.value, null); focusIn(t.id, '.move'); };
    var del = el('button', 'del', '×');
    del.type = 'button';
    del.setAttribute('aria-label', 'Delete: ' + t.text);
    del.onclick = function () {
      remember();
      tasks = tasks.filter(function (x) { return x.id !== t.id; });
      commit();
      toast('Task deleted', true);
      $('undo').focus();
    };
    [tick, words, move, del].forEach(function (n) { li.appendChild(n); });
    return li;
  }

  function edit(li, t) {
    var input = el('input', 'edit'), closed = false;
    input.type = 'text';
    input.maxLength = 300;
    input.value = t.text;
    input.setAttribute('aria-label', 'Edit task');
    li.draggable = false;
    li.replaceChild(input, li.querySelector('.words'));
    input.focus();
    // Swap only this field back: redrawing the list would swallow a click on another task.
    function close(keep, refocus) {
      if (closed) return;
      closed = true;
      var v = input.value.trim();
      if (keep && v && v !== t.text) { t.text = v; save(); }
      if (!li.isConnected) return;
      var fresh = row(t);
      li.replaceChild(fresh.querySelector('.words'), input);
      li.querySelector('input[type=checkbox]').setAttribute('aria-label', 'Done: ' + t.text);
      li.querySelector('.move').setAttribute('aria-label', 'Move: ' + t.text);
      li.querySelector('.del').setAttribute('aria-label', 'Delete: ' + t.text);
      li.draggable = true;
      if (refocus) li.querySelector('.words').focus();
    }
    input.onkeydown = function (e) {
      if (e.isComposing) return;
      if (e.key === 'Enter') close(true, true);
      if (e.key === 'Escape') close(false, true);
    };
    input.onblur = function () { close(true, false); };
  }

  function focusIn(id, sel) {
    var n = document.querySelector('li[data-id="' + id + '"] ' + sel);
    if (n) n.focus();
  }

  function render() {
    document.querySelectorAll('.box').forEach(function (box) {
      var mine = tasks.filter(function (t) { return t.box === box.dataset.q; });
      var open = mine.filter(function (t) { return !t.done; }).length;
      box.querySelector('ul').replaceChildren.apply(box.querySelector('ul'), mine.map(row));
      box.querySelector('.empty').hidden = mine.length > 0;
      box.querySelector('.n').textContent = open ? '(' + open + ')' : '';
      if (box.dataset.q === 'do') $('full').hidden = open <= DO_LIMIT;
    });
    var any = tasks.length > 0;
    $('examples').hidden = any;
    $('copy').hidden = $('reset').hidden = !any;
    $('cleardone').hidden = !tasks.some(function (t) { return t.done; });
  }
  function commit() { save(); render(); }

  // Move a task to a box, before another task or at the end.
  function place(id, box, beforeId) {
    var t = find(id);
    if (!t || beforeId === id) return;
    tasks = tasks.filter(function (x) { return x.id !== id; });
    t.box = box;
    var at = tasks.findIndex(function (x) { return x.id === beforeId; });
    if (at < 0) tasks.push(t); else tasks.splice(at, 0, t);
    commit();
  }

  function remember() { undoState = JSON.stringify(tasks); }
  function toast(msg, canUndo) {
    $('toast').firstElementChild.textContent = msg;
    $('undo').hidden = !canUndo;
    $('toast').className = 'on';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').className = ''; }, canUndo ? 8000 : 3000);
  }
  $('undo').onclick = function () {
    if (undoState) tasks = clean(JSON.parse(undoState));
    undoState = null;
    commit();
    toast('Put back', false);
  };

  // Adding
  function on(id) { return $(id).getAttribute('aria-pressed') === 'true'; }
  function target() { return on('important') ? (on('urgent') ? 'do' : 'sc') : (on('urgent') ? 'de' : 'ba'); }
  function label() { $('go').textContent = 'Add to ' + NAMES[target()]; }
  ['important', 'urgent'].forEach(function (id) {
    $(id).onclick = function () { $(id).setAttribute('aria-pressed', String(!on(id))); label(); };
  });
  function addAll(lines, box) {
    lines.forEach(function (s) { tasks.push({ id: newId(), text: s.slice(0, 300), box: box, done: false }); });
    commit();
  }
  $('add').onsubmit = function (e) {
    e.preventDefault();
    var v = $('text').value.trim();
    if (v) { addAll([v], target()); $('text').value = ''; }
    $('text').focus();
  };
  $('text').onpaste = function (e) {
    var raw = e.clipboardData ? e.clipboardData.getData('text') : '';
    var lines = raw.split(/\r?\n/).map(function (s) {
      return s.replace(/^\s*(?:[-*•]\s+|\d+[.)]\s+)?(?:\[[ xX]?\]\s*)?/, '').trim();
    }).filter(Boolean);
    if (lines.length < 2) return;
    e.preventDefault();
    remember();
    addAll(lines, target());
    toast(lines.length + ' tasks added to ' + NAMES[target()], true);
  };

  // Dragging
  function dropBefore(ul, y) {
    var rows = Array.prototype.filter.call(ul.children, function (li) { return li.dataset.id !== dragId; });
    return rows.filter(function (li) { var r = li.getBoundingClientRect(); return y < r.top + r.height / 2; })[0];
  }
  function unmark() {
    document.querySelectorAll('.over,.before').forEach(function (n) { n.classList.remove('over', 'before'); });
  }
  document.querySelectorAll('.box').forEach(function (box) {
    var ul = box.querySelector('ul');
    box.addEventListener('dragstart', function (e) {
      var li = e.target.closest && e.target.closest('li');
      if (!li) return;
      dragId = li.dataset.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', find(dragId).text);
      setTimeout(function () { li.classList.add('dragging'); }, 0);
    });
    box.addEventListener('dragend', function () { dragId = null; unmark(); render(); });
    box.addEventListener('dragover', function (e) {
      if (!dragId) return;
      e.preventDefault();
      unmark();
      box.classList.add('over');
      var li = dropBefore(ul, e.clientY);
      if (li) li.classList.add('before');
    });
    box.addEventListener('drop', function (e) {
      if (!dragId) return;
      e.preventDefault();
      var li = dropBefore(ul, e.clientY);
      place(dragId, box.dataset.q, li ? li.dataset.id : null);
      unmark();
    });
  });

  // Buttons under the matrix
  $('examples').onclick = function () {
    remember();
    tasks = EXAMPLES.map(function (x) { return { id: newId(), text: x[1], box: x[0], done: false }; });
    commit();
    toast('Examples added', true);
  };
  $('copy').onclick = function () {
    var out = ORDER.map(function (q) {
      var mine = tasks.filter(function (t) { return t.box === q; });
      return NAMES[q] + '\n' + (mine.map(function (t) { return (t.done ? '[x] ' : '[ ] ') + t.text; }).join('\n') || '(empty)');
    }).join('\n\n');
    var fail = function () { toast('Your browser blocked copying. Print still works.', false); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(out).then(function () { toast('Copied', false); }, fail);
  };
  $('print').onclick = function () { window.print(); };
  $('cleardone').onclick = function () {
    remember();
    tasks = tasks.filter(function (t) { return !t.done; });
    commit();
    toast('Done tasks cleared', true);
  };
  $('reset').onclick = function () {
    remember();
    tasks = [];
    commit();
    toast('All tasks cleared', true);
  };

  // Keep two open tabs in step.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) { tasks = load(); undoState = null; $('toast').className = ''; render(); }
  });

  $('tool').hidden = false;
  render();
})();
