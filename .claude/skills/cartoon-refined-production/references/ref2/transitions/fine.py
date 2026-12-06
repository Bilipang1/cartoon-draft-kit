# 540x960 phase-corr speed (px/f at 1080 wide) + sharpness for a frame range. Usage: fine.py NN start end
import sys, glob, subprocess, numpy as np
nn,s,e=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
vid=sorted(glob.glob(r'.\Reference videos (2 channels)\*.mp4'))[int(nn)-1] if nn!='ours' else r'.\out\churchill\jack_churchill_final_2k.mp4'
W,H=540,960
raw=subprocess.run(['ffmpeg','-v','error','-ss',f'{s/30:.4f}','-i',vid,'-frames:v',str(e-s),'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32)
band=np.r_[0:int(.6*H), int(.84*H):H]
win=np.outer(np.hanning(len(band)),np.hanning(W))
def F(g): x=g[band]; return np.fft.fft2((x-x.mean())*win)
out=[]
pF=None
for i,g in enumerate(fr):
    sh=np.abs(np.diff(g[band],axis=1)).mean()+np.abs(np.diff(g[band],axis=0)).mean()
    f=F(g)
    if pF is None: out.append((s+i,0,0,sh)); pF=f; continue
    R=f*np.conj(pF); R/=np.abs(R)+1e-6; c=np.fft.ifft2(R).real; h,w=c.shape
    iy,ix=np.unravel_index(c.argmax(),c.shape)
    def sub(a,b,cc): d=(a-2*cc+b); return 0 if d==0 else 0.5*(a-b)/d
    dx=ix+sub(c[iy,(ix-1)%w],c[iy,(ix+1)%w],c[iy,ix]); dy=iy+sub(c[(iy-1)%h,ix],c[(iy+1)%h,ix],c[iy,ix])
    dx=dx-w if dx>w/2 else dx; dy=dy-h if dy>h/2 else dy
    out.append((s+i,dx*2,dy*2,sh)); pF=f
sh0=max(o[3] for o in out)
print(nn,s,e)
print("spd",*[f"{np.hypot(o[1],o[2]):.0f}" for o in out]); print("dir",*[f"{np.degrees(np.arctan2(o[2],o[1])):.0f}" for o in out]); print("shp",*[f"{o[3]/sh0:.2f}" for o in out])
