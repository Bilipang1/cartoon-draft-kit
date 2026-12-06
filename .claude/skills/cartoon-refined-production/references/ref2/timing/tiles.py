import os,subprocess,sys,numpy as np
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
P={f"{i+1:02d}":os.path.join(V,f) for i,f in enumerate(fs)}
P["ours"]=r".\out\churchill\jack_churchill_final_2k.mp4"
W,H=180,320
y0,y1=int(.62*H),int(.78*H)
rows=[(0,40),(40,80),(80,120),(120,160),(160,198),(250,285),(285,320)]
def run(k):
    p=subprocess.Popen(["ffmpeg","-v","error","-i",P[k],"-vf",f"fps=30,scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
    prev=None; out=[]
    while True:
        b=p.stdout.read(W*H)
        if len(b)<W*H: break
        L=np.frombuffer(b,np.uint8).reshape(H,W).astype(np.float32)/255
        D=np.abs(L-prev) if prev is not None else np.zeros_like(L)
        out.append([D[a:b_,c*45:(c+1)*45].mean() for a,b_ in rows for c in range(4)]+[L[a:b_,c*45:(c+1)*45].mean() for a,b_ in rows for c in range(4)])
        prev=L
    np.save(f"tile_{k}.npy",np.array(out,np.float32)); print(k,len(out),flush=True)
for k in sys.argv[1:]: run(k)
