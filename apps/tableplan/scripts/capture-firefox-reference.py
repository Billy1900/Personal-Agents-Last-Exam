"""Capture live public ezCater menu/configuration with Firefox + geckodriver.

Usage: python3 capture-firefox-reference.py OUTPUT_DIRECTORY
Requires Firefox, geckodriver on PATH; saves outside the repository.
No account sign-in, cart mutation, purchase or order changes are performed.
"""
import base64
import json
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import runpy

ROOT = Path(__file__).resolve().parents[3]
URL = 'https://www.ezcater.com/catering/meal-new-york'


def main():
    if len(sys.argv) != 2 or sys.argv[1] == '--help':
        print(__doc__)
        return
    out = Path(sys.argv[1]).resolve()
    if out == ROOT or ROOT in out.parents:
        raise ValueError('Capture to a directory outside the repository.')
    out.mkdir(parents=True, exist_ok=False, mode=0o700)
    driver = shutil.which('geckodriver')
    if not driver:
        raise RuntimeError('Install geckodriver and add it to PATH.')
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    log = (out / 'geckodriver.log').open('w')
    process = subprocess.Popen([driver, '--host', '127.0.0.1', '--port', str(port)], stdout=log, stderr=log)
    session = None
    reference = {name: {'facts_version': 9, 'url': URL, 'measurement_error': 'Not captured by this public-page run.'}
                 for name in ['menu', 'draft', 'quote', 'orders', 'detail', 'amendment', 'cancellation']}

    def call(method, route, data=None):
        request = urllib.request.Request(f'http://127.0.0.1:{port}' + route,
            data=None if data is None else json.dumps(data).encode(),
            headers={'Content-Type': 'application/json'}, method=method)
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                value = json.load(response)['value']
        except urllib.error.HTTPError as error:
            value = json.load(error)['value']
        if isinstance(value, dict) and value.get('error'):
            raise RuntimeError(value.get('message', value['error']))
        return value

    def js(code):
        return call('POST', session + '/execute/sync', {'script': code, 'args': []})

    def settle():
        # Wait for real fonts, styles and rendered controls, not just HTML.
        for _ in range(30):
            ready = js('return document.fonts.status === "loaded" && '
                       'getComputedStyle(document.body).fontFamily.toLowerCase().indexOf("times") < 0 && '
                       '[...document.querySelectorAll("button")].some(b => b.innerText === "Edit")')
            if ready:
                time.sleep(2)
                return
            time.sleep(1)
        raise RuntimeError('Styled interactive menu did not settle; no valid layout capture.')

    def capture(name):
        for _ in range(4):
            d = js('return {w:innerWidth,h:innerHeight,ow:outerWidth,oh:outerHeight}')
            if (d['w'], d['h']) == (1280, 900):
                break
            call('POST', session + '/window/rect', {'width': d['ow'] + 1280 - d['w'], 'height': d['oh'] + 900 - d['h']})
            time.sleep(1)
        assert js('return innerWidth===1280 && innerHeight===900'), 'Viewport mismatch'
        assert 'Just a moment' not in js('return document.title'), 'Access challenge'
        facts_code = runpy.run_path(str(ROOT / 'skills/env/skills/gui-layout-compare/scripts/layout_facts.py'))['FACTS']
        facts = js('return (' + facts_code + ')();')
        # These states use an inner scroll container. Do not silently capture
        # only the viewport if a future site release changes that structure.
        assert facts['scroll_h'] == 900, 'Page scrolling changed; full-page capture required'
        file = name + '.png'
        (out / file).write_bytes(base64.b64decode(call('GET', session + '/screenshot')))
        reference[name] = dict(facts, shot=file, title=js('return document.title'),
            browser='Firefox ' + version, viewport_height=900,
            captured_at=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()))

    try:
        for _ in range(50):
            try:
                call('GET', '/status')
                break
            except Exception:
                time.sleep(.2)
        created = call('POST', '/session', {'capabilities': {'alwaysMatch': {
            'browserName': 'firefox', 'pageLoadStrategy': 'eager',
            'moz:firefoxOptions': {'args': ['-headless']}}}})
        session = '/session/' + created['sessionId']
        version = created['capabilities']['browserVersion']
        call('POST', session + '/timeouts', {'pageLoad': 45000, 'script': 30000})
        call('POST', session + '/url', {'url': URL})
        time.sleep(12)
        if 'Just a moment' in js('return document.title'):
            call('POST', session + '/refresh', {})
            time.sleep(12)  # One ordinary refresh, no challenge bypass.
        settle()
        capture('menu')
        js('const b=[...document.querySelectorAll("button")].find(b=>b.innerText==="Edit" && b.getBoundingClientRect().width>0); b.click(); return true')
        time.sleep(2)
        assert js('return [...document.querySelectorAll("[role=dialog]")].some(d=>d.innerText.includes("Add event details"))'), 'Wrong draft state'
        capture('draft')
    finally:
        (out / 'reference.json').write_text(json.dumps(reference, indent=2) + '\n')
        if session:
            try:
                call('DELETE', session)
            except Exception:
                pass
        process.terminate()
        try:
            process.wait(10)
        except subprocess.TimeoutExpired:
            process.kill()
        log.close()
    print('Captured menu and draft; five remaining states are explicitly unscored.')


if __name__ == '__main__':
    main()
