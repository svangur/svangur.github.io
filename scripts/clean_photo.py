#!/usr/bin/env python3
"""Remove location and other private details from JPEG and PNG photos.

The picture data itself is copied byte for byte, so the photo looks the same.
Kept: colour profile, JFIF/Adobe colour markers, and the rotation flag.

  clean_photo.py --check FILE...   list photos that still carry private details
  clean_photo.py FILE...           clean the files in place
  clean_photo.py --staged          clean the photos about to be committed
  clean_photo.py --history REF     check every version of every photo behind REF
"""
import os, struct, subprocess, sys

PNG = b'\x89PNG\r\n\x1a\n'
PNG_KEEP = {b'IHDR', b'PLTE', b'IDAT', b'IEND', b'tRNS', b'gAMA', b'cHRM', b'sRGB',
            b'iCCP', b'cICP', b'sBIT', b'bKGD', b'pHYs', b'acTL', b'fcTL', b'fdAT'}


def rotation(tiff):
    """The orientation number in an EXIF block, or 1 when there is none."""
    try:
        e = {b'II': '<', b'MM': '>'}[tiff[:2]]
        at = struct.unpack(e + 'I', tiff[4:8])[0]
        for i in range(struct.unpack(e + 'H', tiff[at:at + 2])[0]):
            tag, _, _, val = struct.unpack(e + 'HHIH', tiff[at + 2 + i * 12:at + 12 + i * 12])
            if tag == 0x0112:
                return val if 1 <= val <= 8 else 1
    except (KeyError, struct.error):
        pass
    return 1


def rotation_segment(n):
    tiff = b'MM\0*\0\0\0\x08' + struct.pack('>HHHIHHI', 1, 0x0112, 3, 1, n, 0, 0)
    return b'\xff\xe1' + struct.pack('>H', len(tiff) + 8) + b'Exif\0\0' + tiff


def clean_jpeg(d):
    head, body, turn, i = [], [], 1, 2
    while True:
        if d[i] != 0xFF:
            raise ValueError('damaged JPEG')
        while d[i + 1] == 0xFF:
            i += 1
        m = d[i + 1]
        if m == 0xD9:                       # end of picture: drop anything after it
            body.append(b'\xff\xd9')
            break
        size = struct.unpack('>H', d[i + 2:i + 4])[0]
        seg = d[i:i + 2 + size]
        data = seg[4:]
        i += 2 + size
        if m == 0xDA:                       # a scan: copy up to the next real marker
            j = i
            while True:
                j = d.index(b'\xff', j)
                if d[j + 1] == 0 or 0xD0 <= d[j + 1] <= 0xD7:
                    j += 2
                elif d[j + 1] == 0xFF:
                    j += 1
                else:
                    break
            body.append(seg + d[i:j])
            i = j
        elif m == 0xE0 and data[:5] == b'JFIF\0':
            head.append(b'\xff\xe0\0\x10' + data[:12] + b'\0\0')   # without thumbnail
        elif m == 0xE1 and data[:6] == b'Exif\0\0':
            if turn == 1:
                turn = rotation(data[6:])
        elif m == 0xE2 and data[:12] == b'ICC_PROFILE\0' or m == 0xEE and data[:5] == b'Adobe':
            body.append(seg)
        elif 0xE0 <= m <= 0xEF or m == 0xFE:
            pass                            # XMP, IPTC, maker data, comments
        else:
            body.append(seg)
    if turn != 1:
        head.append(rotation_segment(turn))
    return b'\xff\xd8' + b''.join(head + body)


def clean_png(d):
    out, i = [PNG], 8
    while True:
        size, kind = struct.unpack('>I4s', d[i:i + 8])
        if kind in PNG_KEEP:
            out.append(d[i:i + 12 + size])
        elif not kind[0] & 32:
            raise ValueError('unknown PNG part')
        i += 12 + size
        if kind == b'IEND':
            return b''.join(out)


def clean(d):
    """Cleaned bytes for a JPEG or PNG. None when it is another kind of file."""
    if d[:2] == b'\xff\xd8':
        return clean_jpeg(d)
    if d[:8] == PNG:
        return clean_png(d)
    return None


IMAGES = ('.jpg', '.jpeg', '.png', '.heic', '.heif', '.webp', '.avif', '.tif', '.tiff',
          '.gif', '.dng', '.mov', '.mp4', '.m4v')


def git(*args, data=None):
    return subprocess.run(('git',) + args, input=data, stdout=subprocess.PIPE, check=True).stdout


def try_clean(d):
    try:
        return clean(d)
    except (ValueError, IndexError, struct.error):
        return None


def staged():
    """Clean photos in the commit being made, and the same files in the folder."""
    bad = 0
    names = git('diff', '--cached', '--name-only', '--diff-filter=d', '-z').split(b'\0')[:-1]
    for path in map(os.fsdecode, names):
        if not path.lower().endswith(IMAGES):
            continue
        old = git('cat-file', 'blob', ':' + path)
        new = try_clean(old)
        if new is None:
            print(f'{path}: cannot be cleaned; save it as a JPEG first')
            bad = 1
        elif new != old:
            blob = git('hash-object', '-w', '--stdin', data=new).decode().strip()
            mode = git('ls-files', '-s', '-z', '--', ':(literal)' + path).split()[0].decode()
            git('update-index', '--cacheinfo', mode, blob, path)
            if os.path.exists(path):
                with open(path, 'rb') as f:
                    here = f.read()
                if here == old:
                    with open(path, 'wb') as f:
                        f.write(new)
            print(f'{path}: removed location and other private details')
    return bad


def history(ref):
    bad = 0
    lines = git('rev-list', '--objects', ref).splitlines()
    files = [l.split(b' ', 1) for l in lines if b' ' in l]
    files = [(h, os.fsdecode(p)) for h, p in files if os.fsdecode(p).lower().endswith(IMAGES)]
    out = git('cat-file', '--batch', data=b''.join(h + b'\n' for h, _ in files))
    at = 0
    for h, path in files:
        end = out.index(b'\n', at)
        size = int(out[at:end].split()[2])
        d = out[end + 1:end + 1 + size]
        at = end + 2 + size
        if try_clean(d) != d:
            print(f'{path} (version {h.decode()[:8]}): carries private details, or cannot be checked')
            bad = 1
    if not bad:
        print(f'{len(files)} photo versions checked, all clean')
    return bad


def main(args):
    if args == ['--staged']:
        return staged()
    if args[:1] == ['--history']:
        return history(args[1])
    check = args[:1] == ['--check']
    bad = 0
    for path in args[check:]:
        with open(path, 'rb') as f:
            old = f.read()
        new = try_clean(old)
        if new is None:
            print(f'{path}: not a JPEG or PNG I can clean; save it as a JPEG first')
            bad = 1
        elif new != old:
            if check:
                print(f'{path}: carries private details')
                bad = 1
            else:
                with open(path, 'wb') as f:
                    f.write(new)
                print(f'{path}: cleaned')
    return bad


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
