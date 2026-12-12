"""Produce a standalone page and a redistributable, unbundled frontend."""
import base64
import json
import mimetypes
import re
import subprocess
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("release")
out.mkdir(exist_ok=True)
root=Path("public")
def data(path):
    mime=mimetypes.guess_type(str(path))[0]
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')
html=(root/'index.html').read_text(encoding='utf-8')
for name,qty,rate,total,benefits in (
    ('基本套餐',3,'0.12','3,600','社区支持'),
    ('标准套餐',6,'0.10','6,000','优先客服支持'),
    ('高量套餐',10,'0.09','9,000','专属客服支持'),
    ('海量套餐',15,'0.08','12,000','支持对公转账')):
    row=next(line for line in html.splitlines() if '<h3>'+name in line)
    assert all(term in row for term in [f'{qty} 万条', '¥'+rate+'/条','¥'+total,benefits,'https://datafixai.com/fix/profile'])
    assert round(float(rate)*qty*10000)==int(total.replace(',',''))
    print(name,qty,rate,total,benefits)
assert all(p in html for p in ['按需定价','私有化部署','7×24 技术支持','专属算力服务器','符合信创要求','定制接口集成','百万级数据清洗能力','2,000 条','无自动续费','永久有效','不支持按实际使用量退款'])
for file in re.findall(r'(?:src|href)="(\./[^"]+)"',html):
    assert (root/file).is_file()
assert len(re.findall(' id="([^"]+)"',html))==len(set(re.findall(' id="([^"]+)"',html)))
css=(root/'style.css').read_text(encoding='utf-8')
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>'+css+'</style>')
html=re.sub('<link rel="preload".*?>|<script defer.*?</script>','',html)
inline={p.stem:data(p) for p in (root/'assets').glob('*.webp')}
html=html.replace('src="./assets/bearing.webp"','')
for f in (root/'assets').iterdir():
    if f.suffix in ['.woff','.svg','.png']:
        html=html.replace('./assets/'+f.name,data(f))
code='const pictures='+json.dumps(inline)+';\n'
code+="document.querySelector('.fallback').src=pictures.bearing;\n"
code+=(root/'art.js').read_text(encoding='utf-8')+'\n'+(root/'app.js').read_text(encoding='utf-8')
code=code.replace("'./assets/'+key+'.webp'","pictures[key]").replace("'./assets/'+part.key+'.webp'","pictures[part.key]").replace("./assets/'+part.key+'.webp","'+pictures[part.key]+'")
assert './assets/' not in html+code
subprocess.run(['node','--check'],input=code,text=True,check=True)
licenses='\n'.join(f.read_text(encoding='utf-8') for f in (root/'assets').glob('*OFL*'))
html=html.replace('</body>','<script>'+code+'</script>\n<!--\n'+licenses+'\n-->\n</body>')
zip_path=out/'DataFix-Web.zip'
with ZipFile(zip_path,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    z.writestr('DataFix.html',html)
    z.write('README.md')
    for file in sorted(root.rglob('*')):
        if file.is_file():z.write(file,'public/'+str(file.relative_to(root)))
    for file in Path('studio').glob('*.py'):z.write(file)
with ZipFile(zip_path) as z:
    assert not z.testzip()
    print(len(z.namelist()), 'files verified')

