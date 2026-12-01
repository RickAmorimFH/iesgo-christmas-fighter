from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
PROJECT_PATH = '/iesgo-christmas-fighter/'

# Capture the active fight before the entry point loads. When used, fixtures can
# seed or place fighters without adding test hooks to the production game.
CAPTURE_FIGHT = """
Object.defineProperty(window, 'CF', {
    configurable: true,
    set(game) {
        Object.defineProperty(window, 'CF', {value: game, writable: true, configurable: true});
        Object.defineProperty(game, 'Combat', {
            configurable: true,
            set(Combat) {
                class FixtureCombat extends Combat {
                    constructor(...args) {
                        if (window.testRandom) args[2] = window.testRandom;
                        super(...args);
                        window.testFight = this;
                    }
                }
                Object.defineProperty(game, 'Combat', {value: FixtureCombat, writable: true});
            }
        });
    }
});
"""


@contextmanager
def static_site(root=ROOT):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)

        def log_message(self, *args):
            pass

        def do_GET(self):
            path = urlsplit(self.path).path
            if not path.startswith(PROJECT_PATH):
                self.send_error(404)
                return
            self.path = '/' + path.removeprefix(PROJECT_PATH)
            super().do_GET()

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}{PROJECT_PATH}'
        finally:
            server.shutdown()
            worker.join()


def browser_options():
    executable = os.environ.get('IESGO_CHROMIUM')
    channel = os.environ.get('IESGO_BROWSER')
    if executable:
        return {'executable_path': executable}
    if channel:
        return {'channel': channel}
    if os.name == 'nt':
        return {'channel': 'chrome'}
    system_chromium = Path('/usr/bin/chromium')
    return {'executable_path': str(system_chromium)} if system_chromium.exists() else {}


def button(page, name):
    return page.get_by_role('button', name=name, exact=True)


def enter_arena(page):
    button(page, 'INICIAR CAMPANHA').click()
    button(page, 'ENTRAR NA ARENA').click()
    page.wait_for_function("CF.inspect().combat.ready === 0")
