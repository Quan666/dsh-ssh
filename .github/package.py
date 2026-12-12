"""Build the DSH archives offline using only Node and Python's standard library."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import tarfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
NAME = 'dsh-ssh'
NUMBER = r'(?:0|[1-9][0-9]*)'
PRERELEASE = rf'(?:{NUMBER}|[0-9A-Za-z-]*[A-Za-z-][0-9A-Za-z-]*)'
TAG = re.compile(rf'v{NUMBER}\.{NUMBER}\.{NUMBER}(?:-{PRERELEASE}(?:\.{PRERELEASE})*)?')


def check_tag(manifest, tag):
    expected = 'v' + manifest['version']
    if manifest['name'] != '@local/' + NAME or not TAG.fullmatch(expected):
        raise SystemExit('Invalid package identity or version (use X.Y.Z or X.Y.Z-rc.N)')
    if tag is not None and tag != expected:
        raise SystemExit(f'Tag must match package.json: expected {expected}')
    return expected


def files_for_release(root, manifest):
    # Never walk the workspace or include a local profile, backup or SSH key.
    paths = {'package.json'}
    for pattern in manifest['files']:
        if pattern == 'vendor':
            inventory = json.loads((root / 'audit/vendor.sha512.json').read_text('utf-8'))
            paths.update(f'vendor/{item}' for item in inventory)
        elif pattern == 'terminal':
            paths.update({'terminal/LICENSE', 'terminal/xterm.css', 'terminal/xterm.js'})
        else:
            if '..' in pattern or '**' in pattern or pattern.startswith(('/', '.')) or '\\' in pattern:
                raise SystemExit(f'Unexpected manifest pattern: {pattern}')
            matches = list(root.glob(pattern))
            if not matches:
                raise SystemExit(f'No files for manifest pattern: {pattern}')
            paths.update(item.relative_to(root).as_posix() for item in matches)

    required = {'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'README.en.md',
                'docs/preview.svg', 'lib/console.js', 'lib/protocol.js', 'lib/ssh-worker.cjs', 'vendor/index.cjs'}
    for lang in ('zh', 'en'):
        locale = f'locale/{lang}.json'
        meta = json.loads((root / locale).read_text('utf-8'))['meta']
        required.update({locale, meta['detail']})
    missing = required - paths
    if missing:
        raise SystemExit(f'Missing package entries: {sorted(missing)}')

    files = {}
    for name in sorted(paths):
        parts = PurePosixPath(name).parts
        if not parts or not all(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', part) and
                                part != 'node_modules' for part in parts):
            raise SystemExit(f'Unsafe package path: {name}')
        path = root.joinpath(*parts)
        if not path.is_file() or path.resolve() != path or path.is_symlink():
            raise SystemExit(f'Expected a regular file inside the plugin: {name}')
        data = path.read_bytes()
        if name.endswith('.json'):
            json.loads(data)
        files[name] = data
    return files


def zip_bytes(files):
    output = io.BytesIO()
    with zipfile.ZipFile(output, 'w') as archive:
        for name, data in sorted(files.items()):
            # ZipInfo uses the fixed ZIP epoch rather than the current clock.
            entry = zipfile.ZipInfo(f'{NAME}/{name}')
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, zipfile.ZIP_DEFLATED, compresslevel=9)
    return output.getvalue()


def tgz_bytes(files):
    output = io.BytesIO()
    with gzip.GzipFile(fileobj=output, mode='wb', filename='', mtime=0) as gz:
        with tarfile.open(fileobj=gz, mode='w', format=tarfile.USTAR_FORMAT) as archive:
            for name, data in sorted(files.items()):
                entry = tarfile.TarInfo(f'package/{name}')
                entry.size = len(data)
                archive.addfile(entry, io.BytesIO(data))
    return output.getvalue()


def build(tag, output):
    manifest = json.loads((ROOT / 'package.json').read_text('utf-8'))
    version = check_tag(manifest, tag)
    print(f'Building {NAME} {version}', flush=True)
    for command in (['audit/verify.cjs'], ['audit/xterm-verify.cjs'], ['ui/build.mjs'],
                    ['ui/build.mjs', '--check'], ['--check', 'index.js'], ['--check', 'client.js']):
        subprocess.run(['node', *command], cwd=ROOT, check=True, timeout=90)

    files = files_for_release(ROOT, manifest)
    archives = {f'{NAME}.zip': zip_bytes(files), f'{NAME}.tgz': tgz_bytes(files)}
    output.mkdir(parents=True, exist_ok=True)
    sums = []
    for name, data in archives.items():
        (output / name).write_bytes(data)
        sums.append(f'{hashlib.sha256(data).hexdigest()}  {name}\n')
    (output / 'SHA256SUMS').write_bytes(''.join(sums).encode('ascii'))
    print(f'{len(files)} files per archive\n' + ''.join(sums), end='')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tag', help='Require this version tag to match package.json')
    parser.add_argument('--output', type=Path, default=ROOT / 'dist')
    args = parser.parse_args()
    build(args.tag, args.output)
