"""Initialize the existing application's local config using Python's secure RNG."""
import argparse
import json
import os
import re
import secrets
import tempfile
from pathlib import Path
from urllib.parse import urlsplit


def init_config(path, origin):
    parsed = urlsplit(origin)
    if (parsed.scheme != 'https' or not parsed.hostname or parsed.username or
            parsed.password or parsed.path not in ('', '/') or parsed.query or parsed.fragment):
        raise ValueError('Nur eine HTTPS-Origin ohne Pfad erlaubt.')
    origin = f'https://{parsed.netloc}'
    path = Path(path)
    old = json.loads(path.read_text(encoding='utf-8-sig')) if path.exists() else {}
    if not isinstance(old, dict):
        raise ValueError('Vorhandene Konfiguration ist ungueltig.')
    token = old.get('token')
    if not isinstance(token, str) or not re.fullmatch(r'[A-Za-z0-9_-]{32,128}', token):
        token = secrets.token_urlsafe(32)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp = tempfile.mkstemp(prefix='bridge-', suffix='.tmp', dir=path.parent)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump({'origin': origin, 'port': 8765, 'token': token}, f)
        os.replace(temp, path)
    finally:
        if os.path.exists(temp):
            os.unlink(temp)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config')
    parser.add_argument('origin')
    args = parser.parse_args()
    init_config(args.config, args.origin)
