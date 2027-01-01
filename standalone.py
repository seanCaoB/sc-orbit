from pathlib import Path
import base64,re
root=Path('dist')
def embed(match):
    path=root/match[1]
    mime='image/svg+xml' if path.suffix=='.svg' else 'font/woff2'
    return 'url(data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+')'
css=next(root.glob('assets/*.css')).read_text()
css=re.sub(r'url\(["\']?/([^)"\']+)["\']?\)',embed,css)
js=next(root.glob('assets/*.js')).read_text().replace('</script','<\\/script')
data=Path('src/data.json').read_text().replace('<','\\u003c')
html=re.sub(r'<(script|link).*','',(root/'index.html').read_text())
Path('dist/ORBIT.html').write_text(html.replace('</html>',f'<style>{css}</style><script type="application/json" id="demo">{data}</script><script type="module">{js}</script></html>'))
