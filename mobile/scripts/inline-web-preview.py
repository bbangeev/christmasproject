import base64, glob, re, sys, os
dist = sys.argv[1]; out = sys.argv[2]
html = open(f"{dist}/index.html", encoding="utf-8").read()
def inline_js(m):
    path = dist + m.group(1)
    js = open(path, encoding="utf-8").read()
    def asset(a):
        p = dist + a.group(1)
        if not os.path.exists(p): return a.group(0)
        mime = "font/ttf" if p.endswith(".ttf") else "image/png"
        return '"data:' + mime + ';base64,' + base64.b64encode(open(p,'rb').read()).decode() + '"'
    # Images and icon fonts (Ionicons) go inside the page too.
    js = re.sub(r'"(/assets/[^"]+\.(?:png|ttf))"', asset, js)
    js = js.replace("</script", "<\\/script")
    return "<script>" + js + "</script>"
# Start at "/" so the router opens the home screen whatever URL the page is served from.
boot = "<script>try{if(location.pathname!=='/')history.replaceState(null,'','/'+location.hash)}catch(e){}</script>"
html = re.sub(r'<script src="([^"]+)" defer></script>', lambda m: boot + inline_js(m), html, count=1)
html = html.replace('<link rel="icon" href="/favicon.ico"/>', '')
html = html.replace('<title>Коледни подаръци</title>', '<title>Коледни подаръци</title>\n<meta name="claude:search" content="Preview of a Christmas gift-suggestion mobile app in Bulgarian. Add people, describe them and get sample gift ideas, track a Christmas budget and count down to Christmas Eve. Red and pine-green festive look with falling snow and twinkling lights.">')
html = html.replace('<html lang="en">', '<html lang="bg">')
open(out, "w", encoding="utf-8").write(html)
print(len(html))
