import os,subprocess,sys,numpy as np
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
P={f"{i+1:02d}":os.path.join(V,f) for i,f in enumerate(fs)}
P["ours"]=r".\out\churchill\jack_churchill_final_2k.mp4"
W,H=270,480
def run(k):
    p=subprocess.Popen(["ffmpeg","-v","error","-i",P[k],"-vf",f"fps=30,scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    y0,y1=int(.62*H),int(.78*H)
    pic=np.ones(H,bool); pic[y0:y1]=False
    prev=None; prevm=None; prevh=None; rows=[]; caps=[]
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255
        L=f@np.array([.2126,.7152,.0722],np.float32)
        Lp=L[pic]
        band=f[y0:y1]
        m=(band.min(2)>.86)
        q=(f[pic].reshape(-1,3)*7.99).astype(int); h=np.bincount(q[:,0]*64+q[:,1]*8+q[:,2],minlength=512)/q.shape[0]
        d=np.abs(L-prev)[pic].mean() if prev is not None else 0
        tiles=(np.abs(L-prev) if prev is not None else np.zeros_like(L))
        tl=[tiles[r*80:(r+1)*80, c*90:(c+1)*90].mean() for r in range(6) for c in range(3)]
        cx=np.logical_xor(m,prevm).mean() if prevm is not None else 0
        hd=np.abs(h-prevh).sum()/2 if prevh is not None else 0
        ys,xs=np.nonzero(m)
        bb=(ys.min()+y0,ys.max()+y0,xs.min(),xs.max(),len(ys)) if len(ys)>20 else (-1,-1,-1,-1,len(ys))
        white=(Lp>.93).mean()
        rows.append([Lp.mean(),d,cx,hd,white,*bb,*tl])
        prev=L; prevm=m; prevh=h
    np.save(f"feat_{k}.npy",np.array(rows,np.float32)); print(k,len(rows),flush=True)
for k in sys.argv[1:]: run(k)
