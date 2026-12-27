from pathlib import Path
s=Path('Tideline.html').read_bytes()
Path('sea-trials.html').write_bytes(s+b'<script>'+Path('cup-test.js').read_bytes()+b'</script>')
Path('wide.html').write_text('<style>body{margin:0}iframe{border:none;transform:scale(.585);transform-origin:0 0}</style><iframe src="Tideline.html" width="1280" height="720"></iframe>')
import html
p=Path('wide.html');p.write_text(p.read_text().replace('src="Tideline.html"','srcdoc="'+html.escape(s.decode())+'"'),encoding='utf8')
