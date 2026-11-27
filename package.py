from pathlib import Path
import hashlib, zipfile, json
root = Path(__file__).resolve().parent
ext = root / 'extension'
dist = root / 'dist'
dist.mkdir(exist_ok=True)
manifest = json.loads((ext / 'manifest.json').read_text(encoding='utf-8'))
name = 'BookmarkSteward-Browser-v' + manifest['version_name']
archive = dist / (name + '.zip')
files = [p for p in sorted(ext.rglob('*')) if p.is_file()]
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in files:
        info = zipfile.ZipInfo(p.relative_to(ext).as_posix(), (2026,1,1,0,0,0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        z.writestr(info,p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for p in files:
        assert z.read(p.relative_to(ext).as_posix()) == p.read_bytes()
sha = hashlib.sha256(archive.read_bytes()).hexdigest()
(dist / (name + '-SHA256.txt')).write_text(f'{sha}  {archive.name}\n',encoding='utf-8')
print(archive, sha)
