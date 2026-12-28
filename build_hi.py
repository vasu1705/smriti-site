"""Generates the static Hindi pages (hi/index.html, hi/test.html) from the English pages and js/lang.js.

  python -X utf8 build_hi.py

Why: the English pages swap in Hindi with JavaScript, so search engines only ever read English.
These generated pages carry the Hindi text in the HTML itself, so Google can index and rank them for
Hindi searches. Run this after editing index.html, test.html or any Hindi string in js/lang.js, then commit hi/.
The pages are never edited by hand.
"""
import html
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BASE = 'https://smriti.mevalabs.in'

# page file -> (English URL path, Hindi URL path, Hindi meta key prefix)
PAGES = {
    'index.html': ('/', '/hi/', 'meta'),
    'test.html': ('/test.html', '/hi/test.html', 'metaTest'),
}


def strings():
    js = (ROOT / 'js' / 'lang.js').read_text(encoding='utf-8')
    out = subprocess.run(['node', '-e', 'global.window={};eval(require("fs").readFileSync(0,"utf8"));console.log(JSON.stringify(window.SMRITI_I18N))'],
                         input=js, capture_output=True, text=True, encoding='utf-8', check=True).stdout
    return json.loads(out)


def esc(s):
    return html.escape(s, quote=False)


def attr(s):
    return html.escape(s, quote=True)


def root_url(u):
    """Make a relative URL absolute-from-root, and point page links at the Hindi versions."""
    if re.match(r'^(https?:|mailto:|#|/|data:)', u):
        return u
    if u.startswith('index.html'):
        return '/hi/' + u[len('index.html'):]
    if u.startswith('test.html'):
        return '/hi/' + u
    return '/' + u


def build(src, en_path, hi_path, meta_prefix, d):
    hi, en = d['hi'], d['en']
    t = (ROOT / src).read_text(encoding='utf-8')

    # 1. visible text
    def text(m):
        key = m.group('key')
        return m.group('open') + esc(hi[key]) + m.group('close') if key in hi else m.group(0)
    t = re.sub(r'(?P<open><(?P<tag>[a-zA-Z0-9]+)\b[^>]*?\bdata-i18n="(?P<key>[^"]+)"[^>]*>)(?P<inner>.*?)(?P<close></(?P=tag)>)',
               lambda m: text(m) if m.group('key') in hi else m.group(0), t, flags=re.S)

    # 2. alt / aria-label / swapped image sources, tag by tag
    def tag_fix(m):
        tag = m.group(0)
        for kind, name in (('alt', 'alt'), ('aria', 'aria-label')):
            k = re.search(rf'data-i18n-{kind}="([^"]+)"', tag)
            if k and k.group(1) in hi:
                if re.search(rf'\b{name}="[^"]*"', tag):
                    tag = re.sub(rf'\b{name}="[^"]*"', f'{name}="{attr(hi[k.group(1)])}"', tag, count=1)
                else:
                    tag = tag[:-1].rstrip('/ ').rstrip() + f' {name}="{attr(hi[k.group(1)])}">'
        s = re.search(r'data-src-hi="([^"]+)"', tag)
        if s:
            tag = re.sub(r'(?<![-\w])src="[^"]*"', f'src="{s.group(1)}"', tag, count=1)
        return tag
    t = re.sub(r'<[a-zA-Z][^>]*\bdata-(?:i18n-(?:alt|aria)|src-hi)=[^>]*>', tag_fix, t)

    # 3. relative URLs -> root-absolute (the page now lives in /hi/)
    t = re.sub(r'\b(href|src|data-src-en|data-src-hi|data-img-en|data-img-hi)="([^"]*)"',
               lambda m: f'{m.group(1)}="{root_url(m.group(2))}"', t)

    # 4. head: title, description, social tags, canonical, language
    title = hi[f'{meta_prefix}Title'] if f'{meta_prefix}Title' in hi else hi['meta.title']
    desc = hi[f'{meta_prefix}Desc'] if f'{meta_prefix}Desc' in hi else hi['meta.desc']
    if src == 'index.html':
        title, desc = hi['meta.title'], hi['meta.desc']
    else:
        title, desc = hi['meta.testTitle'], hi['meta.testDesc']
    t = re.sub(r'<title>.*?</title>', f'<title>{esc(title)}</title>', t, flags=re.S)
    t = re.sub(r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + attr(desc) + m.group(2), t)
    t = re.sub(r'(<meta property="og:title" content=")[^"]*(")', lambda m: m.group(1) + attr(title) + m.group(2), t)
    t = re.sub(r'(<meta property="og:description" content=")[^"]*(")', lambda m: m.group(1) + attr(desc) + m.group(2), t)
    t = re.sub(r'(<meta name="twitter:title" content=")[^"]*(")', lambda m: m.group(1) + attr(title) + m.group(2), t)
    t = re.sub(r'(<meta name="twitter:description" content=")[^"]*(")', lambda m: m.group(1) + attr(desc) + m.group(2), t)
    t = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + BASE + hi_path + m.group(2), t)
    t = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + BASE + hi_path + m.group(2), t)
    t = t.replace('<meta property="og:locale" content="en_IN" />', '<meta property="og:locale" content="hi_IN" />')
    t = t.replace('<meta property="og:locale:alternate" content="hi_IN" />', '<meta property="og:locale:alternate" content="en_IN" />')
    t = t.replace('<html lang="en">', '<html lang="hi" data-fixed-lang="hi">')
    t = t.replace('data-lang="en" aria-pressed="true"', 'data-lang="en" aria-pressed="false"')
    t = t.replace('data-lang="hi" aria-pressed="false"', 'data-lang="hi" aria-pressed="true"')
    t = t.replace('"inLanguage":["en","hi"]', '"inLanguage":["hi","en"]')
    t = t.replace('<!-- GENERATED -->', '')
    t = t.replace('<head>', '<head>\n  <!-- Generated by build_hi.py from ' + src + ' and js/lang.js. Do not edit by hand. -->', 1)
    return t


def main():
    d = strings()
    for src, (en_path, hi_path, prefix) in PAGES.items():
        out = ROOT / hi_path.strip('/')
        out = out / 'index.html' if hi_path.endswith('/') else out
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(build(src, en_path, hi_path, prefix, d), encoding='utf-8', newline='\n')
        print('wrote', out.relative_to(ROOT))


if __name__ == '__main__':
    main()
