"""Архив приложения для Mac без самого Mac: имена в UTF-8, права и ссылки сохраняются.
python3 tools/zip_app.py "dist/mac-arm64/Roots of the Void.app" архив.zip"""
import os, stat, sys, time, zipfile

src, out = os.path.abspath(sys.argv[1]), sys.argv[2]
base = os.path.dirname(src)

def add(z, p):
    st = os.lstat(p)
    link, folder = stat.S_ISLNK(st.st_mode), stat.S_ISDIR(st.st_mode)
    i = zipfile.ZipInfo(os.path.relpath(p, base) + ('/' if folder else ''), time.localtime(st.st_mtime)[:6])
    i.create_system, i.external_attr = 3, st.st_mode << 16
    i.compress_type = zipfile.ZIP_STORED if link or folder else zipfile.ZIP_DEFLATED
    if folder:
        i.external_attr |= 0x10
    data = os.readlink(p).encode() if link else b'' if folder else open(p, 'rb').read()
    z.writestr(i, data, compresslevel=9)

with zipfile.ZipFile(out, 'w') as z:
    add(z, src)
    for d, dirs, files in os.walk(src):
        for n in sorted(dirs + files):
            add(z, os.path.join(d, n))
