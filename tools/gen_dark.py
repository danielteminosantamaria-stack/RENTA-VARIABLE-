import re, colorsys, sys, glob
SRC='/home/claude/renta-variable-/styles.css'
OUT='/home/claude/renta-variable-/dark.css'
BG='#0d1017'
def parse(tok):
    t=tok.strip().lower()
    m=re.fullmatch(r'#([0-9a-f]{3})',t)
    if m: h=m.group(1); return tuple(int(c*2,16) for c in h)+(1.0,)
    m=re.fullmatch(r'#([0-9a-f]{6})([0-9a-f]{2})?',t)
    if m: h=m.group(1); a=int(m.group(2),16)/255 if m.group(2) else 1.0; return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
    m=re.fullmatch(r'rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)',t)
    if m:
        a=m.group(4); a=1.0 if a is None else (float(a[:-1])/100 if a.endswith('%') else float(a))
        return (float(m.group(1)),float(m.group(2)),float(m.group(3)),a)
    return None
def hexs(r,g,b): return '#%02x%02x%02x'%(round(r),round(g),round(b))
def hls(c):
    h,l,s=colorsys.rgb_to_hls(c[0]/255,c[1]/255,c[2]/255); return h*360,l,s
def mix(c,bg,a):
    b=parse(bg); return hexs(*(c[i]*a+b[i]*(1-a) for i in range(3)))
def lighten(c,L):
    h,l,s=hls(c); r,g,b=colorsys.hls_to_rgb(h/360,L,min(1,s)); return hexs(r*255,g*255,b*255)
def kind_of(prop):
    p=prop.lower()
    if p.startswith('background'): return 'bg'
    if p.startswith('border') or p in('outline','outline-color','column-rule'): return 'bd'
    if p in('color','fill','stroke','text-decoration-color','caret-color'): return 'fg'
    return None
def mapc(tok,kind):
    c=parse(tok)
    if not c: return tok
    r,g,b,a=c
    if a==0: return tok
    h,l,s=hls((r,g,b))
    neutral = s<0.22
    if kind=='bg':
        if a<1 and l<0.2: return tok            # sombras/velos oscuros
        if a<1 and l>0.9: return tok if False else 'rgba(255,255,255,%.2f)'%min(a,.08)
        if l>=0.97: return '#11151d'
        if neutral:
            if l>=0.9: return '#151a23'
            if l>=0.78: return '#1b202a'
            if l>=0.6: return '#262b36'
            return tok
        if l>0.82: return mix((r,g,b),BG,0.14)       # tintes claros -> tinte tenue
        return tok
    if kind=='bd':
        if l>=0.88: return '#1e222a'
        if l>=0.68: return '#2f3239'
        return tok
    if kind=='fg':
        if neutral:
            if l<0.2: return '#e6e8ec'
            if l<0.45: return '#c9cdd6'
            if l<0.72: return '#9ca3af'
            return tok
        if 85<=h<=175: return '#4ade80' if l<0.55 else tok
        if h>=350 or h<=14: return '#c9cdd6' if l<0.55 else tok      # negativos: neutro, sin rojo
        if 322<=h<350: return '#ec7d95' if l<0.5 else tok           # granate de marca
        if l<0.62: return lighten((r,g,b),0.66)
        return tok
    return tok
COLOR=re.compile(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)')
def mapval(prop,val):
    k=kind_of(prop)
    if not k: return None
    if k=='bd' and not re.search(r'(color|^border$|^border-(top|right|bottom|left)$|^outline$)',prop.lower()): return None
    new=COLOR.sub(lambda m: mapc(m.group(0),k),val)
    return new if new!=val else None
def split_blocks(css):
    i=0;n=len(css);out=[]
    while i<n:
        j=css.find('{',i)
        if j<0: break
        depth=1;k=j+1
        while k<n and depth:
            if css[k]=='{':depth+=1
            elif css[k]=='}':depth-=1
            k+=1
        out.append((css[i:j].strip(),css[j+1:k-1])); i=k
    return out
def decls(body):
    return [d.strip() for d in re.split(r';(?![^(]*\))',body) if d.strip()]
def prefix(sel):
    parts=[]
    for s in sel.split(','):
        s=s.strip()
        if not s or '#deck' in s or '.dk-' in s: continue
        if s in(':root','html','body'): s2='html.dark'+('' if s!='body' else ' body')
        elif s.startswith('html.dark'): continue
        elif s.startswith(':root'): s2='html.dark'+s[5:]
        elif s.startswith('html'): s2='html.dark'+s[4:]
        elif s.startswith('body'): s2='html.dark '+s
        else: s2='html.dark '+s
        parts.append(s2)
    return ', '.join(parts)
def process(css):
    res=[]
    for head,body in split_blocks(css):
        if head.startswith('@media'):
            if 'print' in head: continue
            inner=process(body)
            if inner: res.append(head+' {\n'+inner+'\n}')
        elif head.startswith('@'): continue
        else:
            ds=[]
            for d in decls(body):
                if ':' not in d: continue
                p,v=d.split(':',1); p=p.strip(); v=v.strip()
                imp=' !important' if v.endswith('!important') else ''
                v0=v[:-10].strip() if imp else v
                if 'var(' in v0 and not COLOR.search(v0): continue
                nv=mapval(p,v0)
                if nv: ds.append('%s: %s%s'%(p,nv,imp))
            if ds:
                sel=prefix(head)
                if sel: res.append(sel+' { '+'; '.join(ds)+'; }')
    return '\n'.join(res)
css=re.sub(r'/\*.*?\*/','',open(SRC).read(),flags=re.S)
auto=process(css)
# SVG inline en JS (atributos fill/stroke)
svg=set()
for f in glob.glob('/home/claude/renta-variable-/*.js'):
    for m in re.finditer(r'(fill|stroke)=\\?"(#[0-9a-fA-F]{3,6})\\?"',open(f).read()): svg.add((m.group(1),m.group(2).lower()))
svgr=[]
for p,c in sorted(svg):
    nc=mapc(c,'fg' if p=='fill' else 'bd') if p=='stroke' and False else None
    h,l,s=hls(parse(c)[:3])
    if p=='fill': nc=mapc(c,'fg')
    else: nc=mapc(c,'bd') if l>0.68 else mapc(c,'fg')
    if nc!=c: svgr.append('html.dark svg [%s="%s" i] { %s: %s; }'%(p,c,p,nc))
head='''/* Modo oscuro: paleta plana (fondo #0D1017, líneas finas, texto blanco/gris, positivos en verde, negativos en neutro).
   Archivo generado: ver tools/gen_dark.py. Se aplica solo en pantalla con html.dark. */
@media screen {
html.dark { color-scheme: dark; background: #0d1017; --bg: #0d1017; --soft: #151a23; --card: #11151d; --card-hi: #151a23; --line: #1e222a; --line-strong: #2f3239; --text: #ffffff; --body: #d5d9e0; --muted: #9ca3af; --brand-soft: #151a23; --pos: #4ade80; --neg: #c9cdd6; --navy-soft: #151a23; --teal-soft: #151a23; --gold-soft: #151a23; --shadow: none; --shadow-hi: none; --glow: none; --rb1: #1e222a; --rb2: #3a4150; }
html.dark body { background: #0d1017; color: #d5d9e0; }
html.dark .site { background: #0d1017; color: #fff; box-shadow: none; }
html.dark .site .sbar { border-bottom: 1px solid #2f3239; }
html.dark .site .logo b { color: #fff; }
html.dark ::selection { background: #7a1d3a; color: #fff; }
html.dark input, html.dark select, html.dark textarea { background: #11151d; color: #fff; border-color: #2f3239; }
html.dark input::placeholder, html.dark textarea::placeholder { color: #6b7280; }
html.dark table { border-color: #1e222a; }
html.dark th { color: #9ca3af; }
html.dark svg text { fill: #9ca3af; }
html.dark .skel i { background: linear-gradient(90deg, #151a23 25%, #1b202a 50%, #151a23 75%); background-size: 200% 100%; }
html.dark .tbtn { background: #11151d; color: #fff; border-color: #2f3239; }
html.dark .tbtn:hover { border-color: #fff; }
html.dark img.flogo, html.dark .flogo img { background: #fff; border-radius: 4px; }
'''
fix='''
html.dark .site .logo b { background: none !important; -webkit-background-clip: border-box; background-clip: border-box; color: #fff !important; -webkit-text-fill-color: #fff; }
html.dark .site .logo .lmark rect { fill: url(#lg); }
html.dark .flogo, html.dark .flogo * { color: #ec7d95; }
'''
open(OUT,'w').write(head+auto+'\n'+'\n'.join(svgr)+fix+'}\n')
print(len(auto.splitlines()),'rules;',len(svgr),'svg rules')
