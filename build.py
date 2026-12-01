from pathlib import Path
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text(encoding='utf-8')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(root/'style.css').read_text(encoding='utf-8')+'\n</style>')
for n in ['config','voices','audio','art','combat','game']:
    html=html.replace(f'<script src="src/{n}.js"></script>','<script>\n'+(root/'src'/f'{n}.js').read_text(encoding='utf-8')+'\n</script>')
(root/'jogar.html').write_text(html,encoding='utf-8')
