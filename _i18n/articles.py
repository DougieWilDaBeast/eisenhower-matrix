"""Translated printable page, two blog posts and the one-week planner.

The English versions are hand-written (template/index.html and blog/*.html); translations come from pages/<lang>.json.
Text in pages/*.json may contain simple markup (em, strong, cite), so it is not escaped.
Box names, buttons and footers come from strings/<lang>.json and online/<lang>.json.
"""
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = 'https://willtoforge.com/eisenhower-matrix/'
BOXES = ('do', 'sc', 'de', 'ba')
PATHS = {'template': 'template/', 'examples': 'blog/eisenhower-matrix-examples.html', 'urgent': 'blog/urgent-vs-important.html'}
PUBLISHED = '2026-12-22'


def load(kind, code):
    return json.load(open(os.path.join(HERE, kind, code + '.json'), encoding='utf-8'))


def plain(text):
    return html.escape(re.sub(r'<[^>]+>', '', text)).replace('&#x27;', "'")


def alternates(langs, path):
    alts = [f'<link rel="alternate" hreflang="{l["hreflang"]}" href="{BASE}{l["dir"]}{path}">' for l in langs]
    return '\n'.join(alts + [f'<link rel="alternate" hreflang="x-default" href="{BASE}{path}">'])


def language_links(langs, current, path, root):
    out = []
    for l in langs:
        name = load('strings', l['code'])['_name']
        out.append(f'<span lang="{l["hreflang"]}">{name}</span>' if l is current else
                   f'<a href="{root}{l["dir"]}{path}" hreflang="{l["hreflang"]}" lang="{l["hreflang"]}">{name}</a>')
    return ' '.join(out)


def play(lang, medium, campaign):
    return ('https://play.google.com/store/apps/details?id=com.willjkdouglas.eisenhower_matrix&amp;referrer=utm_source%3Dwebsite'
            f'%26utm_medium%3D{medium}%26utm_campaign%3D{campaign}-{lang["code"]}&amp;hl={lang["play_hl"]}')


def stores(lang, s, medium, campaign):
    return (f'<a class="btn" href="{play(lang, medium, campaign)}">{s["cta_play"]}</a>'
            f'<a class="btn" href="https://apps.apple.com/app/id6839258150">{s["cta_appstore"]}</a>')


def shell(langs, lang, s, o, page, title, description, headline, image, body, extra_head=''):
    path = PATHS[page]
    url = BASE + lang['dir'] + path
    data = {'@context': 'https://schema.org', '@type': 'WebPage' if page == 'template' else 'Article', 'description': plain(description),
            'image': image, 'inLanguage': lang['hreflang'], 'dateModified': PUBLISHED}
    if page == 'template':
        data.update(name=plain(headline), url=url)
    else:
        data.update(headline=plain(headline), datePublished=PUBLISHED, mainEntityOfPage=url,
                    author={'@type': 'Organization', 'name': 'Eisenhower Matrix: To-Do List'})
    ld = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    return f'''<!doctype html>
<html lang="{lang['hreflang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{plain(title)}</title>
<meta name="description" content="{plain(description)}">
<link rel="canonical" href="{url}">
{alternates(langs, path)}
<link rel="icon" href="../../img/icon-192.png">
<meta name="apple-itunes-app" content="app-id=6839258150">
<meta property="og:title" content="{plain(title)}">
<meta property="og:description" content="{plain(description)}">
<meta property="og:image" content="{image}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{lang['og_locale']}">
<meta property="og:type" content="{'website' if page == 'template' else 'article'}">
<link rel="stylesheet" href="../../blog/blog.css">
{extra_head}<script type="application/ld+json">{ld}</script>
</head>
<body>
<div class="wrap">
<nav><a href="../"><img src="../../img/icon-192.png" alt="" width="28" height="28">{s['pdf_title']}</a><span><a href="../online/">{o['nav_online']}</a> · <a href="../template/">{o['nav_print']}</a> · <a href="../../blog/" hreflang="en">{s['footer_blog']}</a></span></nav>
<article>
{body}
</article>
<footer>{s['footer_made']}<br><a href="../">{s['pdf_title']}</a> · <a href="../../blog/" hreflang="en">{s['footer_blog']}</a> · <a href="https://willtoforge.com/eisenhower_matrix_privacy_policy/">{s['footer_privacy']}</a> · <a href="mailto:eisenhower.mtrx@gmail.com">{s['footer_contact']}</a>
<div class="langs">{language_links(langs, lang, path, '../../')}</div></footer>
</div>
</body>
</html>
'''


def points(pairs):
    return '\n'.join(f'<li><strong>{b}</strong> {t}</li>' for b, t in pairs)


def template_page(langs, lang, s, o, d):
    t = d['template']
    buttons = lambda a4, letter: f'<a class="btn" href="{a4}">{s["tpl_a4"]}</a><a class="btn ghost" href="{letter}">{s["tpl_letter"]}</a>'
    body = f'''<h1>{t['h1']}</h1>
<p class="lead">{t['lead']}</p>

<div class="dl">
<figure>
<img src="preview-matrix.jpg" alt="{plain(t['alts'][0])}" width="1000" height="707" loading="lazy">
<figcaption><b>{t['classic'][0]}</b>{t['classic'][1]}<br>
{buttons('../eisenhower-matrix-template.pdf', '../eisenhower-matrix-template-letter.pdf')}</figcaption>
</figure>
<figure>
<img src="preview-weekly.jpg" alt="{plain(t['alts'][1])}" width="640" height="905" loading="lazy">
<figcaption><b>{t['weekly'][0]}</b>{t['weekly'][1]}<br>
{buttons('eisenhower-matrix-weekly.pdf', 'eisenhower-matrix-weekly-letter.pdf')}</figcaption>
</figure>
</div>

<h2>{t['how']}</h2>
<ol class="steps">
{points(t['steps'])}
</ol>

<h2>{t['why']}</h2>
<p>{t['why_p'][0]}</p>
<p>{t['why_p'][1]}</p>
<p><a href="../blog/eisenhower-matrix-examples.html">{s['b1']}</a></p>

<h2>{s['faq_h2']}</h2>
<p><strong>{t['q'][0][0]}</strong> {t['q'][0][1]}</p>
<p><strong>{t['q'][1][0]}</strong> {t['q'][1][1]} <a href="../online/">{o['h1']}</a></p>
<p><strong>{o['q5']}</strong> {o['a5']}</p>

<h2>{o['app_h2']}</h2>
<p>{o['app_p']}</p>
<p>{stores(lang, s, 'template', 'template-page')}</p>'''
    style = '''<style>
.dl{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0}
.dl figure{margin:0;border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--card)}
.dl img{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:6px}
.dl figcaption{margin-top:10px}
.dl figcaption b{display:block;margin-bottom:4px}
@media (max-width:620px){.dl{grid-template-columns:1fr}}
</style>
'''
    image = BASE + lang['dir'] + 'template/preview-matrix.jpg'
    return shell(langs, lang, s, o, 'template', t['title'], t['description'], t['h1'], image, body, style)


def closing(lang, s, campaign):
    return (f'<p><a class="btn" href="../online/">{s["cta_online"]}</a><a class="btn ghost" href="../template/">{s["cta_template"]}</a></p>\n'
            f'<p>{stores(lang, s, "post", campaign)}</p>')


def examples_page(langs, lang, s, o, d):
    e = d['examples']
    parts = []
    for heading, *boxes in e['sections']:
        cells = ''.join(f'<div class="q {q}"><b>{s[q]}</b><ul>{"".join(f"<li>{x}</li>" for x in items)}</ul></div>' for q, items in zip(BOXES, boxes))
        parts.append(f'<h2>{heading}</h2><div class="grid">{cells}</div>')
    body = f'''<h1>{s['b1']}</h1>
<p class="meta">{d['date']}</p>

<p class="lead">{e['lead']}</p>
<p>{e['remind']}</p>
{chr(10).join(parts)}
<h2>{e['common']}</h2>
<ul>
{points(e['points'])}
</ul>
<h2>{e['move'][0]}</h2>
<p>{e['move'][1]}</p>
<p>{e['move'][2]}</p>
<h2>{e['try'][0]}</h2>
<p>{e['try'][1]}</p>
{closing(lang, s, 'eisenhower-matrix-examples')}
<p><a href="urgent-vs-important.html">{s['b2']}</a></p>'''
    return shell(langs, lang, s, o, 'examples', e['title'], e['description'], s['b1'], BASE + lang['dir'] + 'online/preview.png', body)


def urgent_page(langs, lang, s, o, d):
    u = d['urgent']
    feels, better = u['labels']
    cards = '\n'.join(f'<div class="card"><h3>{i}. {h}</h3><p class="pair"><span>{feels} <strong>{s[box]}</strong></span>'
                      f'<span>{better} <strong>{to}</strong></span></p><p>{text}</p></div>'
                      for i, (h, box, to, text) in enumerate(u['tasks'], 1))
    body = f'''<h1>{u['h1']}</h1>
<p class="meta">{d['date']}</p>

<p class="lead">{u['lead']}</p>
<h2>{u['tests']}</h2>
<p><strong>{u['urgent'][0]}</strong> {u['urgent'][1]}</p>
<p><strong>{u['important'][0]}</strong> {u['important'][1]}</p>
<p>{u['gap']}</p>
<h2>{u['ten']}</h2>
{cards}
<h2>{u['three']}</h2>
<ol>
{points(u['questions'])}
</ol>
<h2>{u['rule'][0]}</h2>
<p>{u['rule'][1]}</p>
<p>{u['more']} <a href="eisenhower-matrix-examples.html">{s['b1']}</a></p>
{closing(lang, s, 'urgent-vs-important')}'''
    return shell(langs, lang, s, o, 'urgent', u['title'], u['description'], u['h1'], BASE + lang['dir'] + 'online/preview.png', body)


def link_english(root, langs):
    """Keep the hreflang tags and language links in the hand-written English pages up to date."""
    for path in PATHS.values():
        name = os.path.join(root, path + 'index.html' if path.endswith('/') else path)
        text = open(name, encoding='utf-8').read()
        text = re.sub(r'<link rel="alternate" hreflang=[^>]*>\n', '', text)
        text = re.sub(r'(<link rel="canonical"[^>]*>\n)', lambda m: m.group(1) + alternates(langs, path) + '\n', text)
        text = re.sub(r'<div class="wrap langs">.*?</div>\n', '', text)
        text = text.replace('</body>', f'<div class="wrap langs">{language_links(langs, langs[0], path, "../")}</div>\n</body>')
        open(name, 'w', encoding='utf-8').write(text)


def build(root, langs):
    for lang in langs:
        if not lang['dir']:
            continue
        s, o, d = load('strings', lang['code']), load('online', lang['code']), load('pages', lang['code'])
        for page, make in (('template', template_page), ('examples', examples_page), ('urgent', urgent_page)):
            name = os.path.join(root, lang['dir'], PATHS[page] + ('index.html' if page == 'template' else ''))
            os.makedirs(os.path.dirname(name), exist_ok=True)
            open(name, 'w', encoding='utf-8').write(make(langs, lang, s, o, d))
    link_english(root, langs)


def planner_html(s, d, letter):
    """The one-week planner (portrait), the same layout as the English template/eisenhower-matrix-weekly.pdf."""
    p = d['planner']
    lines = lambda n, labels=('',): ''.join(f'<div class="ln">{labels[i % len(labels)]}</div>' for i in range(n))
    box = lambda q, note, inner: f'<div class="box"><b>{s[q]}</b><small>{note}</small><div class="lines">{inner}</div></div>'
    return f'''<!doctype html><html lang="{d['lang']}"><meta charset="utf-8"><style>
@page{{size:{'letter' if letter else 'A4'} portrait;margin:0}}*{{box-sizing:border-box}}
html,body{{margin:0;height:100%}}body{{font-family:Inter,sans-serif;color:#111;padding:11mm 12mm 8mm;display:flex;flex-direction:column;height:100vh;gap:3mm}}
.top{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #111;padding-bottom:9px}}
.top h1{{margin:0;font-size:26px}}.top span{{font-size:12px;white-space:nowrap}}
.box{{border:1.2px solid #111;border-radius:10px;padding:10px 14px 11px;display:flex;flex-direction:column}}
.box b{{font-size:16px}}.box small{{font-size:10px;margin-top:3px;color:#444;min-height:26px}}
.lines{{flex:1;display:flex;flex-direction:column}}.ln{{flex:1;border-bottom:1px solid #888;font-size:10.5px;color:#555;display:flex;align-items:flex-end;padding-bottom:3px;min-height:22px}}
.first{{flex:none}}.first small{{min-height:0}}.cols{{display:grid;grid-template-columns:1fr 1fr;gap:3mm;text-transform:uppercase;text-align:center;font-size:9.5px;font-weight:700;letter-spacing:1.2px}}
.grid{{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3mm}}
.foot{{display:flex;justify-content:space-between;gap:20px;font-size:9px;color:#444}}
</style><body>
<div class="top"><h1>{p['title']}</h1><span>{p['week']} ____________________</span></div>
<div class="box first"><b>{p['top3']}</b><small>{p['pick']}</small><div class="lines">{lines(3, ('1.', '2.', '3.'))}</div></div>
<div class="cols"><span>{s['pdf_urgent']}</span><span>{s['pdf_not_urgent']}</span></div>
<div class="grid">
{box('do', s['pdf_do'], lines(10))}
{box('sc', p['schedule'], lines(10, (p['when'], p['will'])))}
{box('de', s['pdf_de'], lines(10))}
{box('ba', s['pdf_ba'], lines(10))}
</div>
<div class="foot"><span>{p['rows']}</span><span>{p['free']}</span></div>
</body></html>'''


def build_planners(root, langs):
    """Planner PDFs and the two preview pictures (needs node + Playwright, and pdftoppm)."""
    import subprocess, tempfile
    tmp = tempfile.mkdtemp()
    jobs = []
    for lang in langs[1:]:
        s, d = load('strings', lang['code']), dict(load('pages', lang['code']), lang=lang['hreflang'])
        for letter, name in ((False, 'eisenhower-matrix-weekly.pdf'), (True, 'eisenhower-matrix-weekly-letter.pdf')):
            src = os.path.join(tmp, lang['code'] + '-' + name + '.html')
            open(src, 'w', encoding='utf-8').write(planner_html(s, d, letter))
            jobs.append({'src': src, 'out': os.path.join(root, lang['dir'], 'template', name)})
    jobfile = os.path.join(tmp, 'jobs.json')
    json.dump(jobs, open(jobfile, 'w'))
    subprocess.run(['node', os.path.join(HERE, 'pdf.js'), jobfile], check=True)
    for lang in langs[1:]:
        folder = os.path.join(root, lang['dir'])
        for pdf, out, width in (('eisenhower-matrix-template.pdf', 'preview-matrix', 1000), ('template/eisenhower-matrix-weekly.pdf', 'preview-weekly', 640)):
            subprocess.run(['pdftoppm', '-jpeg', '-singlefile', '-f', '1', '-scale-to-x', str(width), '-scale-to-y', '-1',
                            os.path.join(folder, pdf), os.path.join(folder, 'template', out)], check=True)
