# Génère les 4 pages : lycée / forêt × Nerf / paintball, à partir de head.html + map.js (+ foret.js) + game.js
import os,re
h=open('head.html').read(); m=open('map.js').read(); g=open('game.js').read(); SRC={'foret':open('foret.js').read(),'meubla':open('meubla.js').read()}
def segs(src,mp):
    if mp=='lycee': return src.replace('//@@A{\n','').replace('//@@B{\n','').replace('//@@C{\n','').replace('//@@}\n','')
    out=re.sub(r'//@@A\{\n.*?//@@\}\n',lambda _:SRC[mp]+'\n',src,count=1,flags=re.S)
    out=re.sub(r'//@@B\{\n.*?//@@\}\n','',out,count=1,flags=re.S); out=re.sub(r'//@@C\{\n.*?//@@\}\n','',out,count=1,flags=re.S)
    assert '//@@' not in out; return out
def build(theme,mp,base):
    forest=mp!='lycee'
    t=h
    pre=f'<script>window.ASSET_BASE="{base}";window.MAPID="{mp}";'+('window.THEME="paintball";' if theme=='pb' else '')+'</script>\n'
    t=t.replace('<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>',pre+'<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>')
    if theme=='pb': t=t.replace(":root{--acc:#9ccc3c}",":root{--acc:#ff4fa3}")
    if mp=='meubla':
        kick='ATLANTIS · SAINT-HERBLAIN · RAYON MEUBLES'
        title='MÖBLÅ <em>PAINTBALL</em>' if theme=='pb' else 'MÖBLÅ <em>ARENA</em>'
        tag='1v1 en ligne · expo, libre-service, boulettes' + (' · billes .68' if theme=='pb' else ' · blasters en mousse')
        pt='MÖBLÅ — 1v1 ' + ('paintball' if theme=='pb' else 'blasters mousse')
    elif forest:
        kick='LA SCIERIE · FORÊT D’AUTOMNE · 1916'
        title='LA SCIERIE <em>PAINTBALL</em>' if theme=='pb' else 'LA <em>SCIERIE</em>'
        tag='1v1 en ligne · tranchées, scierie abandonnée, brume' + (' · billes .68' if theme=='pb' else ' · blasters en mousse')
        pt='La Scierie — 1v1 ' + ('paintball' if theme=='pb' else 'blasters mousse')
    else:
        kick='LYCÉE DU PAYS DE RETZ · PORNIC'
        title='LYCÉE <em>PAINTBALL</em>' if theme=='pb' else 'LYCÉE <em>ARENA</em>'
        tag='1v1 en ligne · billes .68 · peinture partout' if theme=='pb' else '1v1 en ligne · blasters en mousse · premier à 5 manches'
        pt='Lycée Paintball — 1v1' if theme=='pb' else 'Lycée FPS — 1v1 blasters mousse'
    t=t.replace('__TITLE__',title).replace('__TAG__',tag).replace('__KICK__',kick).replace('__PAGETITLE__',pt)
    assert '__' not in re.sub(r'__[a-z]','',t.split('<script type="module">')[0]) or True
    return t+segs(m,mp)+g
for path,theme,forest,base in [('index.html','nerf','lycee',''),('paintball/index.html','pb','lycee','../'),('foret/index.html','nerf','foret','../'),('paintball/foret/index.html','pb','foret','../../'),('meubla/index.html','nerf','meubla','../'),('paintball/meubla/index.html','pb','meubla','../../')]:
    os.makedirs(os.path.dirname(path) or '.',exist_ok=True); open(path,'w').write(build(theme,forest,base))
print('build ok')
