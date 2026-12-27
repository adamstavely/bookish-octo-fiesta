#!/usr/bin/env python3
"""tokenize_colors.py: replace hard-coded colours in styles.css with tokens (D-168).

Safe to run again, for example after merging someone else's changes to styles.css. It only touches hex
colours outside comments, and it reports what it changed and what it left alone.

  python3 ds-audit/tokenize_colors.py            # rewrite styles.css
  python3 ds-audit/tokenize_colors.py --check    # report only; exit 1 if anything is left to change

Rules
- White is replaced by property: text (color, fill on text) -> var(--text-inverse); a surface, ring or line ->
  var(--card). So in the dark theme a white card becomes a dark card, and white text on a dark fill stays white.
- Fallbacks inside var(--token, #hex) are dropped: every token is always defined in tokens.css.
- Near-matches of a token (within a few RGB steps) use the token. The rest map to the closest token
  or a color-mix of tokens, listed in MAP below with the reason.
- Left as they are (KEEP): the pictures of paper documents in the task editor (.lew-sheet*, .lew-image__frame,
  the highlight on a sheet). They show a printed page, which stays white with black ink in either theme, so
  they are not UI colours. And the high-contrast preference, which defines token values itself.
"""
import re, sys

PATH = 'styles.css'
KEEP_SELECTORS = re.compile(r'\.lew-sheet|\.lew-image__frame|::highlight\(lew-hl|\.pref-contrast')

MAP = {  # hex -> replacement (and why)
    '#0f172a': 'var(--neutral-900)',          # exact
    '#e2e8f0': 'var(--neutral-200)',          # exact
    '#e9edf2': 'var(--border)',               # was a hand-mixed border, 3 steps from --border
    '#eef2f7': 'var(--secondary)',            # hover fill, 3 steps from --secondary
    '#eef1f5': 'var(--secondary)',
    '#fafbfc': 'var(--background)',           # 2 steps from --background
    '#f4f7fc': 'var(--background)',           # the mesh behind the dashboard
    '#f7fafe': 'var(--background)',           # Ask Donovan's panel gradient, top
    '#f4f8fe': 'color-mix(in srgb, var(--accent-subtle) 60%, var(--card))',  # Ask Donovan open, a hint of accent
    '#fffcf4': 'color-mix(in srgb, var(--warning-tint) 35%, var(--card))',   # gate card, warm white
    '#f0dca8': 'color-mix(in srgb, var(--brand-gold) 40%, var(--card))',     # gate card border
    '#f1a7a7': 'color-mix(in srgb, var(--destructive) 45%, var(--card))',    # error card border
    '#9dc2ff': 'color-mix(in srgb, var(--accent) 45%, var(--card))',         # light accent on the dark overview tip
    '#fef3c7': 'var(--warning-subtle)',
    '#f5b700': 'var(--warning)',
    '#8a6100': 'var(--warning-foreground)',
}
TEXT_PROPS = {'color', '-webkit-text-fill-color', 'caret-color'}

def strip_fallbacks(css):
    # var(--token, #abc) -> var(--token)
    return re.sub(r'var\((--[\w-]+)\s*,\s*#[0-9a-fA-F]{3,8}\s*\)', r'var(\1)', css)

def run(check=False):
    src = open(PATH, encoding='utf-8').read()
    out, changed, kept = [], [], []
    pos = 0
    # walk rule by rule so we know the selector and can skip comments
    for m in re.finditer(r'/\*.*?\*/|([^{}]+)\{([^{}]*)\}', src, flags=re.S):
        out.append(src[pos:m.start()]); pos = m.end()
        if m.group(0).startswith('/*') or m.group(1) is None:
            out.append(m.group(0)); continue
        sel, body = m.group(1), m.group(2)
        if KEEP_SELECTORS.search(sel):
            for h in re.findall(r'#[0-9a-fA-F]{3,8}\b', body): kept.append((sel.strip()[:40], h))
            out.append(m.group(0)); continue
        new_body = strip_fallbacks(body)
        def decl(dm):
            prop, val = dm.group(1), dm.group(2)
            def hexrep(hm):
                h = hm.group(0).lower()
                if h in ('#fff', '#ffffff'):
                    r = 'var(--text-inverse)' if prop.strip().lower() in TEXT_PROPS else 'var(--card)'
                elif h in MAP: r = MAP[h]
                else:
                    kept.append((sel.strip()[:40], h)); return hm.group(0)
                changed.append((sel.strip()[:40], prop.strip(), h, r)); return r
            return prop + ':' + re.sub(r'#[0-9a-fA-F]{3,8}\b', hexrep, val)
        new_body = re.sub(r'([\w-]+)\s*:([^;]*)', decl, new_body)
        out.append(sel + '{' + new_body + '}')
    out.append(src[pos:])
    result = ''.join(out)
    print(f'{len(changed)} colours replaced, {len(kept)} left as they are (paper documents, high contrast, or unmapped)')
    unmapped = [k for k in kept if not KEEP_SELECTORS.search(k[0])]
    if unmapped: print('UNMAPPED (add to MAP):', unmapped)
    if check: return 1 if changed or unmapped else 0
    if result != src: open(PATH, 'w', encoding='utf-8').write(result)
    return 0

if __name__ == '__main__':
    sys.exit(run(check='--check' in sys.argv))
