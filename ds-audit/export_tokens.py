#!/usr/bin/env python3
"""export_tokens.py — write design-system/tokens.json from tokens.css (decision D-165).

tokens.css stays the only place token values are edited (D-007). This exports them in the
W3C Design Tokens Community Group format so tools and AI can read them as data:
  { "color": { "primary": { "$value": "#1D3557", "$type": "color", "$extensions": {"css": "--primary"} } }, ... }

- Groups come from the token's name (color, space, text, leading, weight, radius, shadow, z, duration, ease,
  font, plus a few component groups); anything else goes under "other".
- A token that points at another (var(--x)) is written as a reference "{group.name}", as the format asks.
- Comments next to a token become its "$description".
- Dark-theme overrides go under "$extensions.modes.dark".

Run from the project folder:  python3 ds-audit/export_tokens.py
"""
import json, re

SRC, OUT = 'tokens.css', 'design-system/tokens.json'
css = open(SRC, encoding='utf-8').read()

def block(sel):
    i = css.find(sel)
    if i < 0: return ''
    j = css.index('{', i); depth = 0
    for k in range(j, len(css)):
        depth += css[k] == '{'; depth -= css[k] == '}'
        if depth == 0: return css[j + 1:k]
    return ''

def parse(body):
    out = {}
    # token, value, then an optional same-line comment
    for m in re.finditer(r'--([A-Za-z0-9_-]+)\s*:\s*([^;]+);[ \t]*(?:/\*(.*?)\*/)?', body):
        name, val, note = m.group(1), m.group(2).strip(), (m.group(3) or '').strip()
        out.setdefault(name, (val, note))
    return out

light = parse(re.sub(r'/\*(?![^*]*\*/[ \t]*\n)', '/*', block(':root, [data-theme="light"]')))
dark = parse(block('[data-theme="dark"]'))

PREFIX = [('space-', 'space', 'dimension'), ('text-', 'font-size', 'dimension'), ('leading-', 'line-height', 'dimension'),
          ('weight-', 'font-weight', 'fontWeight'), ('radius', 'radius', 'dimension'), ('shadow', 'shadow', 'shadow'),
          ('z-', 'z-index', 'number'), ('duration-', 'duration', 'duration'), ('ease-', 'easing', 'cubicBezier'),
          ('font-', 'font-family', 'fontFamily'), ('cat-', 'color-categorical', 'color'), ('btn-', 'button', None),
          ('card-', 'card', None), ('chart-', 'chart', None)]

def place(name):
    for p, group, typ in PREFIX:
        if name.startswith(p):
            key = name[len(p):] if p.endswith('-') else (name[len(p):].lstrip('-') or 'default')
            return group, key or 'default', typ
    return None, name, None

def guess(val):
    if re.fullmatch(r'#[0-9a-fA-F]{3,8}|rgba?\(.*\)|hsla?\(.*\)|oklch\(.*\)|transparent', val): return 'color'
    if re.fullmatch(r'-?[\d.]+(px|rem|em|%|vw|vh)', val): return 'dimension'
    if re.fullmatch(r'[\d.]+m?s', val): return 'duration'
    if re.fullmatch(r'-?[\d.]+', val): return 'number'
    return None

def resolve(val, d=0):
    m = re.fullmatch(r'var\(\s*--([A-Za-z0-9_-]+)\s*(?:,[^)]*)?\)', val)
    return resolve(light[m.group(1)][0], d + 1) if m and m.group(1) in light and d < 8 else val

where = {}
for n, (v, _) in light.items():
    g, k, t = place(n)
    if g == 'font-size' and guess(resolve(v)) == 'color': g, t = 'color-text', 'color'   # --text-primary etc. are text colours
    if g is None: g = 'color' if guess(v) == 'color' or (v.startswith('var(') and n not in ('maxw',)) else 'other'
    where[n] = (g, k, t)

def ref(val):
    m = re.fullmatch(r'var\(\s*--([A-Za-z0-9_-]+)\s*(?:,[^)]*)?\)', val)
    if m and m.group(1) in where:
        g, k, _ = where[m.group(1)]
        return '{' + g + '.' + k + '}'
    return None

tree = {'$description': 'IMIN design tokens. Generated from tokens.css by ds-audit/export_tokens.py; edit tokens.css, not this file.'}
for n, (v, note) in light.items():
    g, k, t = where[n]
    t = t or guess(resolve(v))
    tok = {'$value': ref(v) or v}
    if t: tok['$type'] = t
    if note: tok['$description'] = note
    ext = {'css': '--' + n}
    if n in dark and dark[n][0] != v: ext['modes'] = {'dark': ref(dark[n][0]) or dark[n][0]}
    tok['$extensions'] = {'imin': ext}
    tree.setdefault(g, {})[k] = tok

open(OUT, 'w', encoding='utf-8').write(json.dumps(tree, indent=2, ensure_ascii=False) + '\n')
print(f'{OUT}: {len(light)} tokens in {len(tree) - 1} groups, {sum(1 for n in light if n in dark)} with a dark value')
