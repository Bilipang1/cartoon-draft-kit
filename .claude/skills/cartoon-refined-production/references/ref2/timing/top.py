import numpy as np,json,subprocess,os,sys
from PIL import Image
B=json.load(open("beats.json")); C=json.load(open("caps.json"))
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
def strength(k):
    T=np.load(f"tile_{k}.npy")[:,:28]; F=np.load(f"feat_{k}.npy")
    n=len(T); s=np.zeros(n)
    for i in range(3,n-3):
        nb=np.concatenate([T[i-3:i-1],T[i+2:i+4]]); s[i]=(T[i]-np.median(nb,0)).max()
    s[F[:n,3]>0.3]=0  # drop cuts
    return s
ks=sys.argv[1].split(","); per=int(sys.argv[2]); out=sys.argv[3]
rows=[];info=[]
for k in ks:
    s=strength(k); idx=[]
    for i in np.argsort(-s):
        if all(abs(i-j)>30 for j in idx): idx.append(i)
        if len(idx)>=per: break
    W=json.load(open(f"../words/{k}.json"))["words"] if os.path.exists(f"../words/{k}.json") else []
    for e in sorted(idx):
        f0=e-5
        r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(f0+0.01)/30:.4f}","-i",os.path.join(V,fs[int(k)-1]),"-vf","scale=120:213","-frames:v","11","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
        a=np.frombuffer(r.stdout,np.uint8).reshape(-1,213,120,3)
        rows.append(np.concatenate(list(a),1))
        near=[f"{w['w']}@{w['s']*30:.0f}" for w in W if abs(w['s']*30-e)<20]
        sw=[x for x in C[k]["swaps"] if abs(x-e)<20]
        info.append(f"{k} ev{e} ({f0}..{f0+10}) str{s[e]:.2f} words {' '.join(near)} swaps {sw}")
I=Image.fromarray(np.concatenate(rows,0)); I.save(out,quality=85)
print("\n".join(info))
