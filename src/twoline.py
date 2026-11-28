"""Typography pass run on every built page.

1. Section headings break onto two balanced lines at their most natural point
   (an author can force the break with " | ").
2. No heading, paragraph or list item ends with a single orphaned word.
"""
import re

TAG = re.compile(r'<(h1|h2|p)(\s[^>]*class="(?:[^"]*\b(?:display|h2|strip__title)\b[^"]*)"[^>]*)>(.*?)</\1>', re.S)
SKIP = ('hero__title', 'gate__title', 'bigword', 'scard__t', 'dcard__t', 'h3')
WEAK = ('of', 'the', 'a', 'an', 'to', 'with', 'for', 'and', 'by', 'in', 'who', 'its', 'our', 'your', 'at', 'on')


def plain(s):
    return re.sub(r'<[^>]+>', '', s).replace('&amp;', '&').replace('&nbsp;', ' ')


def nowidow(html, maxlen=14):
    """Glue the final word to the one before it with a non-breaking space."""
    if len(plain(html).split()) < 3:
        return html
    depth, i = 0, len(html) - 1
    # walk backwards to the last plain space outside of any tag
    while i >= 0:
        ch = html[i]
        if ch == '>':
            depth += 1
        elif ch == '<':
            depth -= 1
        elif ch == ' ' and depth == 0:
            tail = plain(html[i + 1:]).strip()
            if not tail:
                i -= 1
                continue
            if len(tail) <= maxlen:
                return html[:i] + '&nbsp;' + html[i + 1:]
            return html
        i -= 1
    return html


def split_at(inner):
    if ' | ' in inner:
        a, b = inner.split(' | ', 1)
        return a, b
    toks = inner.split(' ')
    if len(toks) < 2:
        return None
    lens = [len(plain(t)) + 1 for t in toks]
    total = sum(lens)
    best, bi, left = 9, None, 0
    for i in range(1, len(toks)):
        left += lens[i - 1]
        prev = plain(toks[i - 1])
        score = abs(left - (total - left)) / total
        if re.search(r'[.,;:?!]$', prev):
            score -= .28
        if toks[i].startswith('<em>') or (toks[i - 1].endswith('</em>') and '<em>' not in toks[i]):
            score -= .14
        lhs = ' '.join(toks[:i])
        if lhs.count('<em>') > lhs.count('</em>'):
            score += .12
        if prev.lower() in WEAK:
            score += .12
        if score < best:
            best, bi = score, i
    return ' '.join(toks[:bi]), ' '.join(toks[bi:])


def two(inner):
    parts = split_at(inner)
    if not parts:
        return inner
    a, b = parts
    if a.count('<em>') > a.count('</em>'):        # break falls inside an italic phrase
        a, b = a + '</em>', '<em>' + b
    return f'<span class="tl-l">{nowidow(a, 15)}</span> <span class="tl-l">{nowidow(b, 15)}</span>'


def twoline(html):
    def rep(m):
        attrs, inner = m.group(2), m.group(3)
        if any(k in attrs for k in SKIP) or '<br' in inner or 'class="line"' in inner:
            return m.group(0)
        return f'<{m.group(1)}{attrs}>{two(re.sub(r"\s+", " ", inner).strip())}</{m.group(1)}>'
    html = TAG.sub(rep, html)

    def body(m):
        tag, attrs, inner = m.group(1), m.group(2), m.group(3)
        if 'tl-l' in inner or 'class="line"' in inner or re.search(r'<(p|li|ul|ol|div)[\s>]', inner):
            return m.group(0)
        return f'<{tag}{attrs}>{nowidow(inner)}</{tag}>'
    for tag in ('h2', 'h3', 'h4', 'figcaption', 'blockquote', 'dd', 'p', 'li'):
        rx = re.compile(r'<(' + tag + r')(\s[^>]*)?>((?:(?!</?' + tag + r'[\s>]).)*?)</' + tag + '>', re.S)
        html = rx.sub(lambda m: body(type('M', (), {'group': lambda s, i: (m.group(0), m.group(1), m.group(2) or '', m.group(3))[i]})()), html)
    return html
