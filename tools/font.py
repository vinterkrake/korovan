"""Build the original heading font. Development dependency: fonttools."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# One hex mask per row. Capitals and lowercase share the baseline.
letters = {
'А':'0e 1b 1b 1f 1b 1b 1b','Б':'1f 18 18 1e 1b 1b 1e','В':'1e 1b 1b 1e 1b 1b 1e',
'Г':'1f 18 18 18 18 18 18','Д':'1e 1a 1a 1a 1a 32 3f 21','Е':'1f 18 18 1e 18 18 1f',
'Ё':'12 00 1e 18 1e 18 1e','Ж':'6b 6b 3e 1c 3e 6b 6b','З':'1e 03 03 0e 03 03 1e',
'И':'1b 1b 1b 1f 1f 1b 1b','Й':'0c 00 33 37 3f 3b 33','К':'1b 1b 1e 1c 1e 1b 1b',
'Л':'0f 1b 1b 1b 1b 1b 1b','М':'63 77 7f 6b 63 63 63','Н':'1b 1b 1b 1f 1b 1b 1b',
'О':'0e 1b 1b 1b 1b 1b 0e','П':'1f 1b 1b 1b 1b 1b 1b','Р':'1e 1b 1b 1e 18 18 18',
'С':'0f 18 18 18 18 18 0f','Т':'3f 0c 0c 0c 0c 0c 0c','У':'1b 1b 1b 0f 03 03 1e',
'Ф':'08 3e 6b 6b 6b 3e 08','Х':'1b 1b 0e 04 0e 1b 1b','Ц':'36 36 36 36 36 36 3f 03',
'Ч':'1b 1b 1b 0f 03 03 03','Ш':'6b 6b 6b 6b 6b 6b 7f','Щ':'d6 d6 d6 d6 d6 d6 ff 03',
'Ъ':'38 18 18 1e 1b 1b 1e','Ы':'62 62 62 7a 6a 6a 7a','Ь':'18 18 18 1e 1b 1b 1e',
'Э':'1e 03 03 0f 03 03 1e','Ю':'6e 7b 7b 7b 7b 7b 6e','Я':'0f 1b 1b 0f 07 0f 1b',
'а':'0e 03 0f 1b 0f','б':'07 1c 18 1e 1b 1b 0e','в':'1e 1b 1e 1b 1e','г':'0f 0c 0c 0c 0c',
'д':'1e 1a 1a 32 3f 21','е':'0e 1b 1f 18 0f','ё':'0a 00 0e 1b 1f 18 0f','ж':'6b 3e 1c 3e 6b',
'з':'1e 03 0e 03 1e','и':'33 37 3f 3b 33','й':'1e 00 33 37 3f 3b 33','к':'1b 1e 1c 1e 1b',
'л':'0f 1b 1b 1b 1b','м':'63 77 7f 6b 63','н':'1b 1b 1f 1b 1b','о':'0e 1b 1b 1b 0e',
'п':'1f 1b 1b 1b 1b','р':'1e 1b 1b 1b 1e 18 18','с':'0f 18 18 18 0f','т':'3f 0c 0c 0c 0c',
'у':'1b 1b 1b 1b 0f 03 1e','ф':'08 08 3e 6b 6b 6b 3e 08 08','х':'1b 0e 04 0e 1b',
'ц':'36 36 36 36 3f 03','ч':'1b 1b 0f 03 03','ш':'6b 6b 6b 6b 7f','щ':'d6 d6 d6 d6 ff 03',
'ъ':'38 1e 1b 1b 1e','ы':'62 7a 6a 6a 7a','ь':'18 1e 1b 1b 1e','э':'1e 03 0f 03 1e',
'ю':'66 6b 7b 6b 66','я':'0f 1b 0f 0b 1b',
'0':'0e 1b 1b 1b 1b 1b 0e','1':'04 0c 1c 0c 0c 0c 1e','2':'0e 1b 03 06 0c 18 1f',
'3':'1e 03 03 0e 03 03 1e','4':'03 07 0b 1b 1f 03 03','5':'1f 18 18 1e 03 03 1e',
'6':'0e 18 18 1e 1b 1b 0e','7':'1f 03 03 06 0c 0c 0c','8':'0e 1b 1b 0e 1b 1b 0e','9':'0e 1b 1b 0f 03 03 0e',
'!':'3 3 3 3 3 0 3','?':'e 1b 3 6 c 0 c','-':'0 0 f 0 0','/':'1 1 2 2 4 4 8',' ':'0',
'×':'11 0a 04 0a 11','+':'0 4 4 1f 4 4 0','.':'3 3',',':'3 3 2',':':'3 3 0 3 3',
}
letters['И']='33 33 37 3f 3b 33 33'
letters['Ю']='66 69 69 79 69 69 66'
glyphs={}; widths={}; cmap={}
for ch,mask in {'.notdef':'0',**letters}.items():
    rows=[int(r,16) for r in mask.split()]
    width=max(rows).bit_length() or 2
    y=7 if len(rows)>=7 and ch not in 'ру' else min(5,len(rows))
    if ch==',': y=2
    name=ch if len(ch)>1 else 'uni%04X'%ord(ch)
    if len(ch)==1: cmap[ord(ch)]=name
    pen=TTGlyphPen(None)
    # Remove edges shared by adjacent pixels, then trace the outlines.
    edges=set()
    for row in rows:
        for x in range(width):
            if row & (1 << (width-x-1)):
                corners=[(x,y-1),(x,y),(x+1,y),(x+1,y-1)]
                for a,b in zip(corners,corners[1:]+corners[:1]):
                    if (b,a) in edges: edges.remove((b,a))
                    else: edges.add((a,b))
        y-=1
    while edges:
        start,b=min(edges)
        pen.moveTo(tuple(i*100 for i in start))
        edges.remove((start,b))
        while b!=start:
            pen.lineTo(tuple(i*100 for i in b))
            a,b=min(e for e in edges if e[0]==b)
            edges.remove((a,b))
        pen.closePath()
    glyphs[name]=pen.glyph()
    widths[name]=((width+1)*100,0)
fb=FontBuilder(1200,isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(widths)
fb.setupHorizontalHeader(ascent=900,descent=-300)
fb.setupNameTable(dict(familyName='Korovan',styleName='Regular'))
fb.setupOS2(sTypoAscender=900,sTypoDescender=-300,usWinAscent=900,usWinDescent=300)
fb.setupPost()
fb.save('art/korovan.ttf')
