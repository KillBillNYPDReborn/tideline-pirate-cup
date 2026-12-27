from pathlib import Path
import base64
read=lambda f:Path(f).read_text(encoding='utf8')
s=read('game.html').replace('</style>',read('regatta.css')+'</style>')
for f in ['main.ttf','display.ttf']:
 s=s.replace(f,'data:font/ttf;base64,'+base64.b64encode(Path(f).read_bytes()).decode())
for f in ['three.min','world','yacht','game','battle','fleet','impact','chart','patrol','display']:
 code=read(f+'.js')
 if f=='three.min': code='!'+code[code.index('/**'):]
 s=s.replace('<script src="'+f+'.js"></script>','<script>\n'+code+'\n</script>')
Path('Tideline.html').write_text(s+'\n<!--\n'+read('three.txt')+'\n'+read('font.txt')+'\n-->',encoding='utf8')
