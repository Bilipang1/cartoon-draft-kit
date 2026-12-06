import numpy as np,json,os,librosa
rng=np.random.default_rng(0)
tot=[];base=[]
for k in [f"{i:02d}" for i in range(1,18)]+["ours"]:
    if not os.path.exists(f"wav_{k}.npy"): continue
    y=np.load(f"wav_{k}.npy")
    # broadband non-speech proxy: onset strength of >3 kHz band only
    S=np.abs(librosa.stft(y,n_fft=512,hop_length=160))  # 100 Hz
    hi=S[96:].sum(0); lo=S[3:40].sum(0)
    ratio=hi/(lo+1e-6)
    o=np.r_[0,np.maximum(0,np.diff(np.log(hi+1e-4)))]
    T=np.load(f"tile_{k}.npy")[:,:28]; F=np.load(f"feat_{k}.npy")
    n=len(T); s=np.zeros(n)
    for i in range(3,n-3):
        nb=np.concatenate([T[i-3:i-1],T[i+2:i+4]]); s[i]=(T[i]-np.median(nb,0)).max()
    s[F[:n,3]>0.3]=1
    idx=[]
    for i in np.argsort(-s):
        if all(abs(i-j)>20 for j in idx): idx.append(i)
        if len(idx)>=25: break
    def score(f):
        c=int(f/30*100); return o[max(0,c-12):c+12].max()*ratio[max(0,c-12):c+12].max()
    ev=np.array([score(f) for f in idx]); rd=np.array([score(f) for f in rng.uniform(10,n-10,400)])
    thr=np.percentile(rd,80)
    print(k,"frac events with HF transient (>p80 random):",round(float(np.mean(ev>thr)),2))
    tot+=list(ev>thr)
print("all",round(float(np.mean(tot)),2),"(chance 0.20)")
