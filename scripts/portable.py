"""Bundle the offline browser edition from the same source as the Mac app."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
web = root / 'web'
html = (web / 'index.html').read_text(encoding='utf-8')
css = (web / 'style.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
policies = []
for file in ('core.js', 'app.js'):
    script = (web / file).read_text(encoding='utf-8')
    assert '</script' not in script.lower()
    signature = b64encode(sha256(script.encode('utf-8')).digest()).decode('ascii')
    policies.append("'sha256-" + signature + "'")
    html = html.replace(f'<script src="{file}"></script>', '<script>' + script + '</script>')
html = html.replace("script-src 'self'", 'script-src ' + ' '.join(policies))
assert 'src="app.js"' not in html and '<link rel="stylesheet"' not in html
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'Shiri.html').write_text(html, encoding='utf-8')
