"""Check both installation archives and the release contract without network access."""
import argparse
import hashlib
import json
from pathlib import Path
import posixpath
import re
import tarfile
import xml.etree.ElementTree as ET
import zipfile

from package import NAME, ROOT, check_tag, files_for_release, tgz_bytes, zip_bytes


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def check_action_pins(workflow):
    # Keep release.yml's uses entries in simple, single-line form; this is not a YAML parser.
    expected = {'actions/checkout', 'actions/setup-node',
                'actions/upload-artifact', 'actions/download-artifact'}
    for number, line in enumerate(workflow.splitlines(), 1):
        code = re.sub(r'(^|\s)#.*', '', line).strip()
        if not re.search(r"\buses['\"]?\s*:", code, re.IGNORECASE):
            continue
        match = re.fullmatch(r'(?:-\s+)?uses:\s+(actions/[a-z-]+)@[0-9a-fA-F]{40}', code)
        require(match, f'release.yml:{number}: expected uses: actions/<name>@<full 40-hex commit SHA>')
        require(match[1] in expected, f'release.yml:{number}: unexpected or repeated action {match[1]}')
        expected.remove(match[1])
    require(not expected, f'release.yml: missing actions: {sorted(expected)}')
    print('OK: release actions pinned to full commit SHAs')


def check_docs(files, manifest):
    repo = manifest['homepage'].split('#')[0]
    download = f'{repo}/releases/latest/download/{NAME}.zip'
    for path in ['README.md', 'README.en.md', 'docs/guide.md', 'docs/releasing.md',
                 'docs/DETAIL.md', 'docs/DETAIL.zh.md']:
        text = files[path].decode('utf-8')
        links = re.findall(r'(?:\]\(|(?:href|src)=")([^\s)"]+)', text)
        if path.startswith('README'):
            require(download in links, f'{path}: missing stable ZIP link')
            require(all(url == download for url in links if '/download/' in url),
                    f'{path}: use the latest stable release, not a specific tag')
            require(not re.search(r'(?<![\w.])v?\d+\.\d+\.\d+(?![\w.])', text),
                    f'{path}: keep version numbers in the manifest')
        for url in links:
            if url.startswith('https://'):
                continue
            target, _, anchor = url.partition('#')
            name = posixpath.normpath(posixpath.join(posixpath.dirname(path), target)) if target else path
            require(name in files, f'{path}: missing link target {url}')
            if anchor:
                headings = re.findall(r'^#+ (.+)$', files[name].decode('utf-8'), re.MULTILINE)
                require(anchor in {h.lower().replace(' ', '-') for h in headings},
                        f'{path}: missing section {url}')
    for lang in ('zh', 'en'):
        meta = json.loads(files[f'locale/{lang}.json'])['meta']
        detail = files[meta['detail']].decode('utf-8').strip()
        require(re.fullmatch(r'!\[[^\n\]]+\]\(preview\.svg\)', detail), f'{lang}: invalid detail image')
    for path in ('icon.svg', 'docs/preview.svg'):
        svg = ET.fromstring(files[path])
        require(svg.tag == '{http://www.w3.org/2000/svg}svg', f'{path}: SVG root expected')
        ids = {n.get('id') for n in svg.iter() if n.get('id')}
        for node in svg.iter():
            require(node.tag.split('}')[-1] not in {'script', 'image', 'style', 'foreignObject', 'text'},
                    f'{path}: use self-contained artwork')
            for attr, value in node.attrib.items():
                require(not attr.lower().startswith('on'), f'{path}: event handler not allowed')
                if attr.endswith('href'):
                    require(value.startswith('#') and value[1:] in ids, f'{path}: invalid SVG reference')


def check(output):
    manifest = json.loads((ROOT / 'package.json').read_text('utf-8'))
    check_tag(manifest, 'v' + manifest['version'])
    for tag in ('wrong', 'v1.2.3-rc.01', 'v01.2.3', 'v1.2.3-', 'v1.2.3.4'):
        try:
            check_tag({**manifest, 'version': tag.removeprefix('v')}, tag)
        except SystemExit:
            continue
        raise SystemExit(f'Accepted invalid tag: {tag}')
    check_tag({**manifest, 'version': '1.2.3-rc.1'}, 'v1.2.3-rc.1')
    try:
        check_tag(manifest, 'v' + manifest['version'] + '-mismatch')
    except SystemExit:
        pass
    else:
        raise SystemExit('Accepted a tag that differs from the manifest')

    files = files_for_release(ROOT, manifest)
    check_docs(files, manifest)
    sums = []
    for name, encode in [(f'{NAME}.zip', zip_bytes), (f'{NAME}.tgz', tgz_bytes)]:
        path = output / name
        data = path.read_bytes()
        require(data == encode(files), f'{name}: artifact differs from a clean rebuild')
        sums.append(f'{hashlib.sha256(data).hexdigest()}  {name}\n')
    require((output / 'SHA256SUMS').read_bytes() == ''.join(sums).encode('ascii'), 'Unexpected SHA256SUMS')
    with zipfile.ZipFile(output / f'{NAME}.zip') as archive:
        require(archive.namelist() == [f'{NAME}/{name}' for name in files], 'Unexpected ZIP layout')
        for name, content in files.items():
            require(archive.read(f'{NAME}/{name}') == content, f'ZIP mismatch: {name}')
    with tarfile.open(output / f'{NAME}.tgz', 'r:gz') as archive:
        require(archive.getnames() == [f'package/{name}' for name in files], 'Unexpected TGZ layout')
        for name, content in files.items():
            item = archive.getmember(f'package/{name}')
            require(item.isfile() and archive.extractfile(item).read() == content, f'TGZ mismatch: {name}')
    print(f'OK: release tags, stable links, docs, artwork, SHA-256 and {len(files)} identical files per archive')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist')
    parser.add_argument('--actions-only', action='store_true', help='Check action pins without requiring archives')
    args = parser.parse_args()
    check_action_pins((ROOT / '.github/workflows/release.yml').read_text('utf-8'))
    if not args.actions_only:
        check(args.output)
