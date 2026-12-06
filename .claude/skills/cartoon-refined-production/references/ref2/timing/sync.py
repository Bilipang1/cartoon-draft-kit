import numpy as np,json
B=json.load(open("beats.json")); C=json.load(open("caps.json"))
def events(k):
    F=np.load(f"feat_{k}.npy"); T=np.load(f"tile_{k}.npy")[:,:28]
    n=min(len(F),len(T)); hd=F[:n,3]; d=F[:n,1]
    cuts=[i for i in range(1,n) if hd[i]>0.3 and d[i]>0.05]
    ev=[]
    for i in range(3,n-3):
        nb=np.concatenate([T[i-3:i-1],T[i+2:i+4]])  # skip i-1,i+1 (could be part of 2-frame pop)
        ex=T[i]-np.median(nb,0)
        # localized instantaneous change: >=1 tile exceeds by 0.03 (grey levels/255 ~ 8) and ratio
        if ex.max()>0.03 and T[i].max()>2.5*np.median(nb,0)[ex.argmax()]+0.01: ev.append(i)
    m=[]
    for s in ev:
        if m and s-m[-1]<=3: continue
        m.append(s)
    return cuts,m
R={}
allx=[];alls=[];allc=[];ours=None
for k in [f"{i:02d}" for i in range(1,18)]:
    cuts,ev=events(k); b=B[k]; R[k]=dict(cuts=cuts,ev=ev)
    if "snap" not in b: print(k,"no words"); continue
    on=np.array(b["snap"]); raw=np.array(b["onsets"])
    E=np.array(sorted(set(ev+cuts)))
    # cross-correlation event - word onset, lags -20..20
    lags=np.arange(-20,21)
    h=np.zeros(len(lags))
    for e in E:
        dd=e-on; dd=dd[np.abs(dd)<=20.5]
        for x in np.round(dd).astype(int): h[x+20]+=1
    allx.append(h)
    # sentence starts with nearest event at/after s-6
    ss=[on[i] for i in b["sent"]]
    for s in ss:
        cand=E[(E>=s-10)&(E<=s+45)]
        if len(cand): alls.append(cand[0]-s)
    # caption swap vs raw/snap onsets
    sw=np.array(C[k]["swaps"])
    for s in sw:
        j=np.argmin(np.abs(on-s)); 
        if abs(on[j]-s)<=6: allc.append((s-on[j], s-raw[np.argmin(np.abs(raw-s))]))
    # words per caption
    wpc=[]
    for a,bb in zip(sw[:-1],sw[1:]):
        wpc.append(int(((raw>=a-2)&(raw<bb-2)).sum()))
    wpc=np.array(wpc); wpc=wpc[wpc>0]
    R[k]["wpc"]=np.bincount(wpc,minlength=5)[:5].tolist()
    dur=b["dur"]
    R[k]["pace"]=dict(wps=round(b["wps"],2),events_per_s=round(len(E)/dur,2),cuts=len(cuts),gap_total=round(b["gap_total"],2),sent=len(ss),words=len(on))
    print(k,R[k]["pace"],"wpc",R[k]["wpc"])
H=np.sum(allx,0); lags=np.arange(-20,21)
base=np.median(np.r_[H[:6],H[-6:]])
print("xcorr (event - word onset) lag:count ratio to baseline")
print(" ".join(f"{l}:{h/base:.2f}" for l,h in zip(lags,H)))
alls=np.array(alls); print("sentence->first event offset f: med",np.median(alls),"p25",np.percentile(alls,25),"p75",np.percentile(alls,75),"n",len(alls), "frac within -3..+6", np.mean((alls>=-3)&(alls<=6)))
allc=np.array(allc); print("caption swap - snapped onset: med",np.median(allc[:,0]),"p25/75",np.percentile(allc[:,0],[25,75]),"| vs raw whisper med",np.median(allc[:,1]),np.percentile(allc[:,1],[25,75]),"n",len(allc))
json.dump(R,open("sync.json","w"))
