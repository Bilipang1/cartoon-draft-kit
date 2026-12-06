import numpy as np,json,os,subprocess,sys
import librosa
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
caps=json.load(open("caps.json"))
def onset_env(k):
    fn=f"aud_{k}.npy"
    if os.path.exists(fn): return np.load(fn)
    r=subprocess.run(["ffmpeg","-v","error","-i",os.path.join(V,fs[int(k)-1]),"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True)
    y=np.frombuffer(r.stdout,np.float32)
    np.save(f"wav_{k}.npy",y)
    o=librosa.onset.onset_strength(y=y,sr=16000,hop_length=160)  # 100 Hz
    np.save(fn,o); return o
def detect(F):
    d=F[:,1]; hd=F[:,3]; T=F[:,10:28]
    n=len(d)
    cuts=[i for i in range(1,n) if hd[i]>0.35 and d[i]>0.06]
    # spikes: tile diff frame i much larger than neighbours (excluding cuts)
    sp=[]
    for i in range(3,n-3):
        nb=np.concatenate([T[i-3:i],T[i+2:i+4]])
        base=np.median(nb,0)
        ex=T[i]-base-2*np.std(nb,0)
        if ex.max()>0.035 and T[i].max()>0.05 and i not in cuts: sp.append(i)
    m=[]
    for s in sp:
        if m and s-m[-1]<=2: continue
        m.append(s)
    return cuts,m
out={}
for k in [f"{i:02d}" for i in range(1,18)]:
    wf=f"../words/{k}.json"
    F=np.load(f"feat_{k}.npy"); cuts,sp=detect(F)
    rec=dict(cuts=cuts,spikes=sp,n=len(F))
    if os.path.exists(wf):
        W=json.load(open(wf))["words"]
        on=np.array([w["s"] for w in W])*30
        o=onset_env(k)  # 100 Hz
        # snap each word onset to strongest acoustic onset within +-0.1 s
        sn=[]
        for t in on:
            c=int(round(t/30*100)); a,b=max(0,c-10),min(len(o),c+11)
            sn.append((a+np.argmax(o[a:b]))/100*30 if b>a else t)
        sn=np.array(sn)
        rec["onsets"]=on.tolist(); rec["snap"]=sn.tolist()
        rec["sent"]=[i for i,w in enumerate(W) if i==0 or W[i-1]["w"][-1] in ".?!"]
        rec["words"]=[w["w"] for w in W]
        dur=W[-1]["e"]-W[0]["s"]; rec["wps"]=len(W)/dur
        gaps=np.array([W[i+1]["s"]-W[i]["e"] for i in range(len(W)-1)])
        rec["gap_total"]=float(gaps[gaps>0.25].sum()); rec["dur"]=len(F)/30
    out[k]=rec
    print(k,len(cuts),"cuts",len(sp),"spikes", "wps" ,round(rec.get("wps",0),2),flush=True)
json.dump(out,open("beats.json","w"))
