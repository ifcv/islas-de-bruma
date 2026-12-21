"""Regenera los botones de copia después de editar src. Solo usa la biblioteca estándar."""
from pathlib import Path
from html import escape

root = Path(__file__).resolve().parents[1]
html = """<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Instalar Islas de Bruma</title>
<style>
body{background:#0e1b30;color:#fff8e6;font:16px/1.5 system-ui;margin:auto;max-width:760px;padding:24px}
h1,small{color:#ffdc76}small{font:bold 14px monospace;letter-spacing:2px}h2{font-size:20px;margin-top:0}
section{background:#1b304a;padding:20px;border-radius:12px;margin-block:16px}
button,a{cursor:pointer;background:#9bedc5;color:#14263e;border:0;border-radius:6px;padding:10px 15px;font-weight:bold;font-size:15px;display:inline-block}
textarea{width:100%;height:100px;border:0;border-radius:6px;background:#0e1b30;color:#cbdbef;margin-bottom:12px;font:12px monospace}span{margin:8px;font-size:14px}
</style>
<small>ISLAS DE BRUMA / 2.0</small><h1>Tu aventura en una hoja nueva</h1>
<p>Desde un ordenador, abre una hoja de cálculo en blanco y elige <b>Extensiones → Apps Script</b>. Los botones de esta guía copian el código de cada archivo para que lo pegues en el editor.</p>
<a target="_blank" rel="noopener" href="https://sheets.new">Crear hoja vacía ↗</a>"""
for i, (name, info) in enumerate([
    ('Codigo.gs','Sustituye la función de ejemplo del archivo .gs por este código.'),
    ('Plantilla.gs','Pulsa + junto a Archivos y añade una secuencia de comandos llamada <b>Plantilla</b>. Sustituye todo su contenido.'),
    ('Juego.html','Pulsa + junto a Archivos, elige HTML y escribe <b>Juego</b>. Reemplaza la plantilla completa.')
], 1):
    code = escape((root/'src'/name).read_text(encoding="utf-8"))
    html += f'<section><h2>{i} · {name}</h2><p>{info}</p><textarea aria-label="{name}" readonly>{code}</textarea><button onclick="copiar(this)">Copiar {name}</button><span role="status"></span></section>'
html += """<section><h2>4 · Guarda y recarga la hoja</h2>En el menú <b>Islas de Bruma</b> elige <b>Preparar libro vacío</b>. Revisa los permisos. Una vez creadas las 15 pestañas, selecciona <b>Comprobar el libro</b> y luego <b>Jugar</b>.</section>
<script>async function copiar(b){const t=b.previousElementSibling;t.focus();t.select();let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}b.nextElementSibling.textContent=ok?'✓ Copiado':'Texto seleccionado. Pulsa Ctrl+C o ⌘C.'}</script></html>"""
(root/'Instalar.html').write_text(html, encoding="utf-8")
