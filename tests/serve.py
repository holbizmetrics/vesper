"""Local byte-range server for the browser tests."""
from pathlib import Path
from aiohttp import web

app = web.Application()
app.router.add_static('/', Path(__file__).resolve().parents[1]/'docs')
web.run_app(app, host='127.0.0.1', port=3910)
