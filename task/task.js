// Shows the tasks carried in this page's address, after the # sign. Browsers never send that
// part to a server, so nobody but the reader's own browser sees them. The app writes the link
// (repo eisenhower_matrix, utils/taskLink.ts): change both together.
'use strict';

// "f" is the sender's name. Every text here is one of ours; everything from the link goes on
// the page with textContent, never as HTML.
const WORDS = {
  en: { one: 'A task for you', many: 'Tasks for you', from: 'From {f}', broken: 'This link did not come through whole. Ask for it to be sent again.', open: 'Open in the app', openHint: 'Works if you have Eisenhower Matrix on this phone.', calendar: 'Add to my calendar', copy: 'Copy as text', copied: 'Copied', getTitle: 'Keep it on your own list', getText: 'Eisenhower Matrix sorts tasks by urgent and important. Free, with no account.', privacy: 'The task is inside the link itself. This website does not receive it or keep it.' },
  de: { one: 'Eine Aufgabe für dich', many: 'Aufgaben für dich', from: 'Von {f}', broken: 'Dieser Link ist nicht vollständig angekommen. Bitte darum, ihn noch einmal zu schicken.', open: 'In der App öffnen', openHint: 'Geht, wenn Eisenhower Matrix auf diesem Handy ist.', calendar: 'In meinen Kalender', copy: 'Als Text kopieren', copied: 'Kopiert', getTitle: 'Setz sie auf deine eigene Liste', getText: 'Eisenhower Matrix sortiert Aufgaben nach dringend und wichtig. Kostenlos, ohne Konto.', privacy: 'Die Aufgabe steckt im Link selbst. Diese Website empfängt und speichert sie nicht.' },
  es: { one: 'Una tarea para ti', many: 'Tareas para ti', from: 'De {f}', broken: 'Este enlace no ha llegado completo. Pide que te lo envíen otra vez.', open: 'Abrir en la app', openHint: 'Funciona si tienes Eisenhower Matrix en este teléfono.', calendar: 'Añadir a mi calendario', copy: 'Copiar como texto', copied: 'Copiado', getTitle: 'Guárdala en tu propia lista', getText: 'Eisenhower Matrix ordena las tareas por urgentes e importantes. Gratis y sin cuenta.', privacy: 'La tarea va dentro del propio enlace. Este sitio no la recibe ni la guarda.' },
  fr: { one: 'Une tâche pour vous', many: 'Des tâches pour vous', from: 'De la part de {f}', broken: 'Ce lien n’est pas arrivé en entier. Demandez qu’on vous le renvoie.', open: 'Ouvrir dans l’appli', openHint: 'Fonctionne si Eisenhower Matrix est sur ce téléphone.', calendar: 'Ajouter à mon agenda', copy: 'Copier en texte', copied: 'Copié', getTitle: 'Gardez-la dans votre liste', getText: 'Eisenhower Matrix trie les tâches selon l’urgence et l’importance. Gratuit, sans compte.', privacy: 'La tâche est dans le lien lui-même. Ce site ne la reçoit pas et ne la garde pas.' },
  it: { one: 'Un’attività per te', many: 'Attività per te', from: 'Da {f}', broken: 'Questo link non è arrivato intero. Chiedi di rimandarlo.', open: 'Apri nell’app', openHint: 'Funziona se hai Eisenhower Matrix su questo telefono.', calendar: 'Aggiungi al mio calendario', copy: 'Copia come testo', copied: 'Copiato', getTitle: 'Tienila nella tua lista', getText: 'Eisenhower Matrix ordina le attività per urgenza e importanza. Gratis, senza account.', privacy: 'L’attività è dentro il link stesso. Questo sito non la riceve e non la conserva.' },
  pt: { one: 'Uma tarefa para si', many: 'Tarefas para si', from: 'De {f}', broken: 'Este link não chegou completo. Peça para o enviarem de novo.', open: 'Abrir na app', openHint: 'Funciona se tiver o Eisenhower Matrix neste telemóvel.', calendar: 'Adicionar ao meu calendário', copy: 'Copiar como texto', copied: 'Copiado', getTitle: 'Guarde-a na sua lista', getText: 'O Eisenhower Matrix ordena as tarefas por urgência e importância. Grátis e sem conta.', privacy: 'A tarefa vai dentro do próprio link. Este site não a recebe nem a guarda.' },
  nl: { one: 'Een taak voor jou', many: 'Taken voor jou', from: 'Van {f}', broken: 'Deze link is niet compleet aangekomen. Vraag of iemand hem nog eens stuurt.', open: 'Openen in de app', openHint: 'Werkt als Eisenhower Matrix op deze telefoon staat.', calendar: 'Toevoegen aan mijn agenda', copy: 'Kopiëren als tekst', copied: 'Gekopieerd', getTitle: 'Zet hem op je eigen lijst', getText: 'Eisenhower Matrix sorteert taken op dringend en belangrijk. Gratis, zonder account.', privacy: 'De taak zit in de link zelf. Deze website ontvangt en bewaart hem niet.' },
  pl: { one: 'Zadanie dla ciebie', many: 'Zadania dla ciebie', from: 'Od: {f}', broken: 'Ten link nie dotarł w całości. Poproś o wysłanie go jeszcze raz.', open: 'Otwórz w aplikacji', openHint: 'Działa, jeśli masz Eisenhower Matrix na tym telefonie.', calendar: 'Dodaj do mojego kalendarza', copy: 'Kopiuj jako tekst', copied: 'Skopiowano', getTitle: 'Zapisz je na swojej liście', getText: 'Eisenhower Matrix porządkuje zadania według pilności i ważności. Za darmo, bez konta.', privacy: 'Zadanie jest w samym linku. Ta strona go nie odbiera ani nie przechowuje.' },
  tr: { one: 'Senin için bir görev', many: 'Senin için görevler', from: 'Gönderen: {f}', broken: 'Bu bağlantı eksik geldi. Yeniden gönderilmesini iste.', open: 'Uygulamada aç', openHint: 'Bu telefonda Eisenhower Matrix varsa çalışır.', calendar: 'Takvimime ekle', copy: 'Metin olarak kopyala', copied: 'Kopyalandı', getTitle: 'Kendi listene ekle', getText: 'Eisenhower Matrix görevleri acil ve önemli oluşuna göre sıralar. Ücretsiz, hesap gerekmez.', privacy: 'Görev bağlantının içindedir. Bu site onu almaz ve saklamaz.' },
  ru: { one: 'Задача для вас', many: 'Задачи для вас', from: 'От: {f}', broken: 'Ссылка пришла не полностью. Попросите отправить её ещё раз.', open: 'Открыть в приложении', openHint: 'Работает, если на этом телефоне есть Eisenhower Matrix.', calendar: 'Добавить в мой календарь', copy: 'Скопировать как текст', copied: 'Скопировано', getTitle: 'Сохраните в своём списке', getText: 'Eisenhower Matrix делит задачи на срочные и важные. Бесплатно, без аккаунта.', privacy: 'Задача находится в самой ссылке. Этот сайт её не получает и не хранит.' },
  id: { one: 'Tugas untukmu', many: 'Tugas untukmu', from: 'Dari {f}', broken: 'Tautan ini tidak sampai dengan utuh. Minta dikirim ulang.', open: 'Buka di aplikasi', openHint: 'Bisa jika ada Eisenhower Matrix di ponsel ini.', calendar: 'Tambahkan ke kalenderku', copy: 'Salin sebagai teks', copied: 'Tersalin', getTitle: 'Simpan di daftarmu sendiri', getText: 'Eisenhower Matrix mengurutkan tugas menurut mendesak dan penting. Gratis, tanpa akun.', privacy: 'Tugasnya ada di dalam tautan itu sendiri. Situs ini tidak menerima atau menyimpannya.' },
};

const language = (navigator.languages || [navigator.language]).map(l => String(l).slice(0, 2).toLowerCase()).find(l => WORDS[l]) || 'en';
const words = WORDS[language];
const $ = id => document.getElementById(id);

const MAX = { tasks: 30, title: 500, notes: 10000, steps: 100, step: 400, name: 40 };
// No control characters, and none that turn the direction of the text around
const clean = (raw, max) => (typeof raw === 'string' ? raw.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max) : '');
const line = (raw, max) => clean(raw, max).replace(/\s+/g, ' ');

/** "2027-01-09" is a day; anything else must be a moment in time. */
function readDue(raw) {
  if (typeof raw !== 'string' || raw.length > 30) return null;
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const date = day ? new Date(+day[1], +day[2] - 1, +day[3]) : new Date(raw);
  return Number.isNaN(date.getTime()) ? null : { date, timed: !day, raw };
}

function readTasks(coded) {
  try {
    const bytes = Uint8Array.from(atob(coded.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (raw.v !== 1 || !Array.isArray(raw.t)) return null;
    const tasks = raw.t.slice(0, MAX.tasks).map(item => ({
      title: line(item && item.t, MAX.title),
      notes: clean(item && item.n, MAX.notes),
      due: readDue(item && item.d),
      steps: (item && Array.isArray(item.s) ? item.s : []).slice(0, MAX.steps)
        .map(s => (Array.isArray(s) ? { title: line(s[0], MAX.step), done: true } : { title: line(s, MAX.step), done: false }))
        .filter(s => s.title),
    })).filter(task => task.title);
    return tasks.length ? { from: line(raw.f, MAX.name), tasks } : null;
  } catch {
    return null;
  }
}

const dueText = due => new Intl.DateTimeFormat(navigator.language, {
  weekday: 'long', day: 'numeric', month: 'long',
  ...(due.date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
  ...(due.timed ? { hour: 'numeric', minute: '2-digit' } : {}),
}).format(due.date);

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) { node.textContent = text; node.dir = 'auto'; }
  return node;
};

function card(task) {
  const box = el('section', 'card');
  box.append(el('h2', '', task.title));
  if (task.due) box.append(el('p', 'due', dueText(task.due)));
  if (task.notes) box.append(el('p', 'notes', task.notes));
  if (task.steps.length) {
    const list = el('ul', 'steps');
    task.steps.forEach(step => {
      const label = el('label');
      const tick = el('input');
      tick.type = 'checkbox';
      tick.checked = step.done;
      tick.addEventListener('change', () => { step.done = tick.checked; });
      label.append(tick, el('span', '', step.title));
      const item = el('li');
      item.append(label);
      list.append(item);
    });
    box.append(list);
  }
  return box;
}

const asText = tasks => tasks.map(task => [
  task.title,
  task.due && dueText(task.due),
  task.notes,
  ...task.steps.map(s => `${s.done ? '☑' : '☐'} ${s.title}`),
].filter(Boolean).join('\n')).join('\n\n');

// ---- Calendar file ----

const pad = n => String(n).padStart(2, '0');
const icsDay = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const icsTime = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const icsText = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
/** Calendar files want lines of 75 bytes at most; the rest goes on lines that start with a space. */
function fold(text) {
  const encoder = new TextEncoder();
  let out = '', size = 0;
  for (const char of text) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 73) { out += '\r\n '; size = 1; }
    out += char;
    size += bytes;
  }
  return out;
}

function calendarFile(tasks) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WillToForge//Eisenhower Matrix//EN'];
  tasks.filter(task => task.due).forEach((task, i) => {
    const { date, timed } = task.due;
    const end = timed ? new Date(date.getTime() + 30 * 60000) : new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    const details = [task.notes, ...task.steps.map(s => `- ${s.title}`)].filter(Boolean).join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${Date.now()}-${i}@willtoforge.com`,
      `DTSTAMP:${icsTime(new Date())}`,
      timed ? `DTSTART:${icsTime(date)}` : `DTSTART;VALUE=DATE:${icsDay(date)}`,
      timed ? `DTEND:${icsTime(end)}` : `DTEND;VALUE=DATE:${icsDay(end)}`,
      `SUMMARY:${icsText(task.title)}`,
      ...(details ? [`DESCRIPTION:${icsText(details)}`] : []),
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR', '');
  return lines.map(fold).join('\r\n');
}

// ---- The page ----

function show() {
  const coded = location.hash.slice(1);
  const shared = readTasks(coded);
  document.documentElement.lang = language;
  $('get-title').textContent = words.getTitle;
  $('get-text').textContent = words.getText;
  $('private').textContent = words.privacy;
  $('tasks').replaceChildren();
  $('actions').hidden = !shared;
  $('broken').hidden = !!shared;
  $('broken').textContent = words.broken;
  const phone = /android|iphone|ipod/i.test(navigator.userAgent);
  const apple = /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent);
  if (phone) $(apple ? 'play' : 'appstore').hidden = true;
  if (!shared) { $('heading').textContent = words.one; return; }

  const { from, tasks } = shared;
  $('heading').textContent = tasks.length > 1 ? words.many : words.one;
  if (from) $('tasks').append(el('p', 'hint', words.from.replace('{f}', () => from)));
  $('tasks').append(...tasks.map(card));

  // Versions before 1.7.0 read one task from title and dueDate; newer ones read d
  const first = tasks[0];
  const query = new URLSearchParams({ d: coded, title: first.title });
  if (first.notes) query.set('description', first.notes.slice(0, 1000));
  if (first.due) { query.set('dueDate', first.due.raw); query.set('hasTime', String(first.due.timed)); }
  $('open').href = `eisenhower-matrix://share-task?${query.toString().replace(/\+/g, '%20')}`;
  $('open').textContent = words.open;
  $('open-hint').textContent = words.openHint;
  $('open').hidden = $('open-hint').hidden = !phone;

  $('calendar').textContent = words.calendar;
  $('calendar').hidden = !tasks.some(task => task.due);
  $('calendar').onclick = () => {
    const url = URL.createObjectURL(new Blob([calendarFile(tasks)], { type: 'text/calendar' }));
    const link = el('a');
    link.href = url;
    link.download = 'task.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  $('copy').textContent = words.copy;
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(asText(tasks));
      $('copy').textContent = words.copied;
      setTimeout(() => { $('copy').textContent = words.copy; }, 2000);
    } catch {
      // The browser refused: the text on the page can still be selected by hand
    }
  };
}

window.addEventListener('hashchange', show);
show();
