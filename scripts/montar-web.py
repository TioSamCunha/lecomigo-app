#!/usr/bin/env python3
"""Gera web/index.html (versão app) a partir do jogo original.
Uso: python3 scripts/montar-web.py ../lecomigo/index.html web/index.html"""
import sys, re, hashlib, pathlib
src, dst = sys.argv[1], sys.argv[2]
h = pathlib.Path(src).read_text(encoding='utf-8')
def sub(old, new, count=1):
    global h
    if old not in h: sys.exit('Trecho não encontrado: ' + old[:80])
    h = h.replace(old, new, count)
sub('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<meta name="theme-color" content="#3346D3">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
    '<meta name="apple-mobile-web-app-title" content="Lê Comigo">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n'
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">')
h = re.sub(r'<link rel="preconnect" href="https://fonts\.g[^>]*>\n', '', h)
h = re.sub(r'<link href="https://fonts\.googleapis\.com/css2[^>]*>', '<link rel="stylesheet" href="vendor/fonts/fonts.css">', h)
sub("const LIBS={pdf:[", "const LIBS={pdf:[['vendor/pdf.min.js','vendor/pdf.worker.min.js'],")
sub("  docx:[", "  docx:[['vendor/mammoth.browser.min.js'],")
# margens do entalhe e da barra do celular
sub('</style>', 'body{padding:max(env(safe-area-inset-top),var(--safe-area-inset-top,0px)) max(env(safe-area-inset-right),var(--safe-area-inset-right,0px)) max(env(safe-area-inset-bottom),var(--safe-area-inset-bottom,0px)) max(env(safe-area-inset-left),var(--safe-area-inset-left,0px))}\n'
    '.toast{top:calc(84px + env(safe-area-inset-top))}\n'
    'html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n'
    'input,textarea{-webkit-user-select:text;user-select:text}\n</style>')
# ponte com o celular (só age dentro do app)
first = h.index('<script>')
h = h[:first] + '<script src="vendor/capacitor.js"></script>\n<script src="native.js"></script>\n' + h[first:]
# funciona sem internet depois da primeira visita (só no navegador)
sub('</body>', '<script>if(\'serviceWorker\' in navigator&&/^https?:$/.test(location.protocol)&&!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))'
    'addEventListener(\'load\',()=>navigator.serviceWorker.register(\'sw.js\').catch(()=>{}));</script>\n</body>')
assert 'fonts.googleapis' not in h
pathlib.Path(dst).write_text(h, encoding='utf-8')
print('ok', dst, len(h), hashlib.sha256(h.encode()).hexdigest()[:10])
