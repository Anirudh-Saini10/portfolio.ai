"""Pre-render the dithered portrait for /life: yellow wall -> paper, S-curve centred on the face, 4x4 Bayer."""
import colorsys, sys
from PIL import Image, ImageFilter
BAY = [(v + .5) / 16 for v in [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]]
INK, PAPER = (0x14, 0x14, 0x14), (0xeb, 0xe9, 0xe3)

def make(src, W, H, k, sharp, out, scale=1):
    im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
    px = im.load()
    L = Image.new('L', (W, H)); lp = L.load(); bg = {}
    for y in range(H):
        for x in range(W):
            r, g, b = px[x, y]; h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            bg[x, y] = 0.09 < h < 0.17 and s > 0.5 and v > 0.55
            lp[x, y] = int(.299 * r + .587 * g + .114 * b)
    bl = L.filter(ImageFilter.GaussianBlur(1.6)).load()
    face = sorted(lp[x, y] for y in range(int(H * .36), int(H * .6)) for x in range(int(W * .38), int(W * .62)) if not bg[x, y])
    m = face[len(face) // 2] / 255
    o_im = Image.new('RGB', (W, H)); o = o_im.load()
    for y in range(H):
        for x in range(W):
            if bg[x, y]: t = 1.0
            else:
                l = lp[x, y] / 255 + sharp * (lp[x, y] - bl[x, y]) / 255
                t = max(0.0, min(1.0, 0.56 + (l - m) * k))
            o[x, y] = PAPER if t > BAY[((y & 3) << 2) | (x & 3)] else INK
    if scale > 1: o_im = o_im.resize((W * scale, H * scale), Image.NEAREST)
    o_im.save(out)

if __name__ == '__main__':
    # usage (from frontend/): python scripts/dither-portrait.py public/me/portrait.jpg public/me/portrait-dither.png
    # portrait.jpg is a 4:5 crop (640x800). The background test assumes a saturated yellow wall; change it for another photo.
    make(sys.argv[1], 160, 200, 2.0, 1.1, sys.argv[2])
