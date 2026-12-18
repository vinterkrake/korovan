"""Create an offline page and static-host archive from the same source modules."""
import base64
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
chunks = {}

def bundle(path):
    """Wrap the game's named imports and exports in dependency order."""
    if path in chunks:
        return chunks[path][0]
    def include(m):
        module = bundle((path.parent / m[2]).resolve())
        return 'const {' + m[1] + '} = ' + module + ';'
    code = path.read_text()
    code = re.sub(r"^import \{([^}]+)\} from '([^']+)';?",include,code,flags=re.M)
    names = re.findall(r'^export (?:const|function) (\w+)',code,re.M)
    code = re.sub('^export ', '', code, flags=re.M)
    if re.search('^(import|export) ', code, re.M):
        raise ValueError('Unsupported module syntax in '+str(path))
    name = 'module'+str(len(chunks))
    chunks[path] = name, 'const '+name+'=(()=>{\n'+code+'\nreturn {'+','.join(names)+'}\n})();\n'
    return name

bundle(root/'js/main.js')
script = ''.join(code for name,code in chunks.values())
font = base64.b64encode((root/'art/korovan.ttf').read_bytes()).decode()
css = (root/'style.css').read_text().replace('art/korovan.ttf','data:font/ttf;base64,'+font)
page = (root/'index.html').read_text()
page = re.sub('<link rel="preload".*?>','',page)
page = page.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
page = page.replace('<script type="module" src="js/main.js"></script>','<script type="module">\n'+script+'</script>')
(root/'korovan.html').write_text(page)
with ZipFile(root/'korovan.zip','w',ZIP_DEFLATED) as z:
    z.write(root/'korovan.html','index.html')
print('korovan.html and korovan.zip are ready')
