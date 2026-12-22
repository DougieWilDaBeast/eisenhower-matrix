// The online matrix, shared by every language: the page holds its text in #strings. Tasks live in localStorage only; nothing is sent anywhere.
(function () {
  'use strict';
  var KEY = 'eisenhower-matrix-online';
  var T = JSON.parse(document.getElementById('strings').textContent);
  var NAMES = { do: T.do, sc: T.sc, de: T.de, ba: T.ba };
  var ORDER = ['do', 'sc', 'de', 'ba'];
  var DO_LIMIT = 6;
  var EXAMPLE_BOXES = ['do', 'do', 'sc', 'sc', 'sc', 'de', 'de', 'ba', 'ba'];
  function $(id) { return document.getElementById(id); }
  function fill(s, vals) { return s.replace(/\{(\w+)\}/g, function (m, k) { return vals[k]; }); }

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
    tick.setAttribute('aria-label', fill(T.done_x, { task: t.text }));
    tick.onchange = function () { t.done = tick.checked; commit(); focusIn(t.id, 'input'); };
    var words = el('button', 'words', t.text);
    words.type = 'button';
    words.title = T.edit;
    words.onclick = function () { edit(words.closest('li'), t); };
    var move = el('select', 'move');
    move.setAttribute('aria-label', fill(T.move_x, { task: t.text }));
    var hint = el('option', '', T.move);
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
    del.setAttribute('aria-label', fill(T.delete_x, { task: t.text }));
    del.onclick = function () {
      remember();
      tasks = tasks.filter(function (x) { return x.id !== t.id; });
      commit();
      toast(T.t_deleted, true);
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
    input.setAttribute('aria-label', T.edit_task);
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
      li.querySelector('input[type=checkbox]').setAttribute('aria-label', fill(T.done_x, { task: t.text }));
      li.querySelector('.move').setAttribute('aria-label', fill(T.move_x, { task: t.text }));
      li.querySelector('.del').setAttribute('aria-label', fill(T.delete_x, { task: t.text }));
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
    if ($('ny')) $('ny').hidden = !newYear() || tasks.some(function (t) { return T.ny.indexOf(t.text) >= 0; });
    $('copy').hidden = $('reset').hidden = !any;
    $('cleardone').hidden = !tasks.some(function (t) { return t.done; });
  }
  // The New Year reset shows from 20 December to the end of January, or any time from a link to #new-year.
  function newYear() {
    var d = new Date(), m = d.getMonth();
    return location.hash === '#new-year' || m === 0 || (m === 11 && d.getDate() >= 20);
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
    toast(T.t_back, false);
  };

  // Adding
  function on(id) { return $(id).getAttribute('aria-pressed') === 'true'; }
  function target() { return on('important') ? (on('urgent') ? 'do' : 'sc') : (on('urgent') ? 'de' : 'ba'); }
  function label() { $('go').textContent = fill(T.add_to, { box: NAMES[target()] }); }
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
    toast(fill(T.t_added, { n: lines.length, box: NAMES[target()] }), true);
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
    tasks = T.ex.map(function (x, i) { return { id: newId(), text: x, box: EXAMPLE_BOXES[i], done: false }; });
    commit();
    toast(T.t_examples, true);
  };
  // Adds to the tasks already there, so nobody loses a list by pressing it.
  if ($('ny')) $('ny-go').onclick = function () {
    remember();
    T.ny.forEach(function (x, i) { tasks.push({ id: newId(), text: x, box: EXAMPLE_BOXES[i], done: false }); });
    commit();
    toast(T.t_ny, true);
    $('undo').focus();
  };
  window.addEventListener('hashchange', render);
  $('copy').onclick = function () {
    var out = ORDER.map(function (q) {
      var mine = tasks.filter(function (t) { return t.box === q; });
      return NAMES[q] + '\n' + (mine.map(function (t) { return (t.done ? '[x] ' : '[ ] ') + t.text; }).join('\n') || T.empty_box);
    }).join('\n\n');
    var fail = function () { toast(T.t_copyfail, false); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(out).then(function () { toast(T.t_copied, false); }, fail);
  };
  $('print').onclick = function () { window.print(); };
  $('cleardone').onclick = function () {
    remember();
    tasks = tasks.filter(function (t) { return !t.done; });
    commit();
    toast(T.t_cleared, true);
  };
  $('reset').onclick = function () {
    remember();
    tasks = [];
    commit();
    toast(T.t_reset, true);
  };

  // Keep two open tabs in step.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) { tasks = load(); undoState = null; $('toast').className = ''; render(); }
  });

  $('tool').hidden = false;
  render();
})();
