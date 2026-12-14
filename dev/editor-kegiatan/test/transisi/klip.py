import subprocess, glob, os
from PIL import Image, ImageDraw, ImageFont
W, H, FPS, DUR = 1080, 1920, 30, 5
MONT = [p for p in glob.glob('/usr/share/fonts/**/Montserrat*wght*.ttf', recursive=True) if 'Italic' not in p][0]
def font(s, w='Bold'): f = ImageFont.truetype(MONT, s); f.set_variation_by_name(w); return f
CFG = {
 'A': dict(bg=(242,242,242), grid=(205,205,205), major=(150,150,150), ink=(20,20,20), letter=(21,101,192),
           corners=[(229,57,53),(67,160,71),(253,216,53),(216,27,96)], names=['MERAH','HIJAU','KUNING','UNGU'], chk=((20,20,20),(242,242,242))),
 'B': dict(bg=(20,22,28), grid=(48,52,64), major=(95,100,115), ink=(240,240,240), letter=(255,109,0),
           corners=[(0,188,212),(255,152,0),(250,250,250),(118,255,3)], names=['TOSKA','JINGGA','PUTIH','LIME'], chk=((240,240,240),(20,22,28))),
}
def base(k):
    c = CFG[k]; im = Image.new('RGB', (W, H), c['bg']); d = ImageDraw.Draw(im)
    for x in range(0, W + 1, 60): d.line([(x, 0), (x, H)], fill=c['major'] if x % 540 == 0 else c['grid'], width=4 if x % 540 == 0 else 1)
    for y in range(0, H + 1, 60): d.line([(0, y), (W, y)], fill=c['major'] if y % 960 == 0 else c['grid'], width=4 if y % 960 == 0 else 1)
    for y0 in (150, H - 230):   # strip kotak-kotak halus: kelihatan jelas saat ada blur
        for i in range(0, W, 20):
            for j in range(4): d.rectangle([i, y0 + j * 20, i + 19, y0 + j * 20 + 19], fill=c['chk'][(i // 20 + j) % 2])
    for r in (300, 420): d.ellipse([W/2 - r, H/2 - r, W/2 + r, H/2 + r], outline=c['ink'], width=6)
    d.line([(W/2 - 60, H/2), (W/2 + 60, H/2)], fill=c['ink'], width=6); d.line([(W/2, H/2 - 60), (W/2, H/2 + 60)], fill=c['ink'], width=6)
    f = font(620, 'Black'); bb = d.textbbox((0, 0), k, font=f); d.text(((W - bb[2] - bb[0]) / 2, (H - bb[3] - bb[1]) / 2 - bb[1] / 2 + 10), k, font=f, fill=c['letter'])
    s = 170; pos = [(0, 0), (W - s, 0), (0, H - s), (W - s, H - s)]
    for (x, y), col, nm in zip(pos, c['corners'], c['names']):
        d.rectangle([x, y, x + s, y + s], fill=col)
        fn = font(30, 'ExtraBold'); tb = d.textbbox((0, 0), nm, font=fn); tc = (0, 0, 0) if sum(col) > 380 else (255, 255, 255)
        d.text((x + (s - tb[2]) / 2, y + (s - tb[3]) / 2), nm, font=fn, fill=tc)
    for i, t in enumerate(['KIRI', 'KANAN']):   # tanda arah supaya geser kiri/kanan langsung terbaca
        fn = font(44, 'ExtraBold'); tb = d.textbbox((0, 0), t, font=fn)
        d.text((40 if i == 0 else W - 40 - tb[2], H / 2 - 30), t, font=fn, fill=c['ink'])
    fn = font(44, 'ExtraBold'); tb = d.textbbox((0, 0), 'ATAS', font=fn); d.text(((W - tb[2]) / 2, 260), 'ATAS', font=fn, fill=c['ink'])
    tb = d.textbbox((0, 0), 'BAWAH', font=fn); d.text(((W - tb[2]) / 2, H - 330), 'BAWAH', font=fn, fill=c['ink'])
    return im
def render(k):
    c = CFG[k]; b = base(k); out = f'Klip-{k}.mp4'; tmp = f'Klip-{k}.tmp.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-f', 'lavfi', '-i', f'anullsrc=r=48000:cl=stereo', '-t', str(DUR),
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-g', '15', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
    fn = font(64, 'ExtraBold')
    for i in range(FPS * DUR):
        im = b.copy(); d = ImageDraw.Draw(im)
        t = f'{k}  ·  frame {i:03d}  ·  {i // FPS}.{(i % FPS) * 100 // FPS:02d} dtk'
        tb = d.textbbox((0, 0), t, font=fn); x = (W - tb[2]) / 2; y = 1560
        d.rounded_rectangle([x - 24, y - 14, x + tb[2] + 24, y + tb[3] + 18], 16, fill=c['ink']); d.text((x, y), t, font=fn, fill=c['bg'])
        p.stdin.write(im.tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, out)
    b.save(f'Klip-{k}.png')
for k in 'AB': render(k)
