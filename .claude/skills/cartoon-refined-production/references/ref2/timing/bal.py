import numpy as np,json,os,subprocess
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
def wav(k):
    fn=f"wav_{k}.npy"
    if os.path.exists(fn): return np.load(fn)
    p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
    r=subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True)
    y=np.frombuffer(r.stdout,np.float32); np.save(fn,y); return y
OURW=r".\public\churchill\words.json"
out={}
for k in [f"{i:02d}" for i in range(1,18)]+["ours"]:
    wf=OURW if k=="ours" else f"../words/{k}.json"
    if not os.path.exists(wf): continue
    W=json.load(open(wf)); W=W["words"] if isinstance(W,dict) else W
    y=wav(k); sr=16000; hop=400  # 25 ms
    rms=np.sqrt(np.convolve(y**2,np.ones(800)/800,"same")[::hop])+1e-9; db=20*np.log10(rms); t=np.arange(len(db))*hop/sr
    inw=np.zeros(len(db),bool)
    for w in W: inw[(t>=w["s"]+0.03)&(t<=w["e"]-0.03)]=True
    near=np.zeros(len(db),bool)
    for w in W: near[(t>=w["s"]-0.08)&(t<=w["e"]+0.08)]=True
    gap=~near & (t>W[0]["s"]) & (t<W[-1]["e"])
    sp=np.percentile(db[inw],75)
    g=db[gap]
    out[k]=dict(speech_p75=round(float(sp),1),gap_med=round(float(np.median(g)),1) if len(g) else None,gap_n=int(gap.sum()),
        tail=round(float(np.median(db[t>W[-1]["e"]+0.15])),1) if (t>W[-1]["e"]+0.3).any() else None,
        head=round(float(np.median(db[t<W[0]["s"]-0.05])),1) if (t<W[0]["s"]-0.1).any() else None,
        first_word=W[0]["s"], last_word_end=W[-1]["e"], dur=len(y)/sr)
    print(k,out[k], "bed below speech dB:", round(out[k]['speech_p75']-(out[k]['gap_med'] or 0),1))
json.dump(out,open("bal.json","w"))
