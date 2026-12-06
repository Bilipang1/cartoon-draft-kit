# per-frame stats: colour-hist jump, MAD, global shift (phase corr), sharpness. Usage: scan.py out.npz video [W H]
import sys, subprocess, numpy as np
out, vid = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (270, 480)
p = subprocess.Popen(['ffmpeg','-v','error','-i',vid,'-vf',f'fps=30,scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
mask = np.ones(H, bool); mask[int(.62*H):int(.82*H)] = False   # caption band out
win = np.outer(np.hanning(H), np.hanning(W))
prev = None; rows = []
while True:
    b = p.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    q = (f[mask] // 32).astype(np.int32).reshape(-1, 3)
    h = np.bincount(q[:,0]*64+q[:,1]*8+q[:,2], minlength=512) / len(q)
    g = f.astype(np.float32).mean(2)
    gm = g.copy(); gm[~mask] = g[mask].mean()
    gx = np.abs(np.diff(g[mask],axis=1)).mean(); gy = np.abs(np.diff(g, axis=0)[mask[1:]]).mean()
    F = np.fft.fft2((gm - gm.mean()) * win)
    if prev is None:
        rows.append([0,0,0,0,0,gx,gy, f.mean()]); 
    else:
        ph, pF, pg = prev
        R = F * np.conj(pF); R /= np.abs(R) + 1e-6
        c = np.fft.ifft2(R).real
        iy, ix = np.unravel_index(c.argmax(), c.shape)
        dy = iy if iy < H//2 else iy - H; dx = ix if ix < W//2 else ix - W
        rows.append([np.abs(h-ph).sum(), np.abs(g-pg)[mask].mean(), dx*1080/W, dy*1080/W, c.max(), gx, gy, f.mean()])
    prev = (h, F, g)
np.save(out, np.array(rows, np.float32))
