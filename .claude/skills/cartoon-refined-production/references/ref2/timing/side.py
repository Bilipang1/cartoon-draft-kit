import numpy as np,os,subprocess,json,librosa
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V)); rng=np.random.default_rng(1)
res={}
for k in [f"{i:02d}" for i in range(1,18)]+["ours"]:
    p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
    r=subprocess.run(["ffmpeg","-v","error","-i",p,"-ar","16000","-ac","2","-f","f32le","-"],capture_output=True)
    y=np.frombuffer(r.stdout,np.float32).reshape(-1,2); M=(y[:,0]+y[:,1])/2; S=(y[:,0]-y[:,1])/2
    win=400
    rm=lambda x: 20*np.log10(np.sqrt(np.convolve(x**2,np.ones(win)/win,"same")[::160])+1e-9)
    m,s=rm(M),rm(S)
    o=librosa.onset.onset_strength(y=S,sr=16000,hop_length=160)
    pk=librosa.util.peak_pick(o,pre_max=8,post_max=8,pre_avg=30,post_avg=30,delta=np.percentile(o,99)*0.5,wait=15)
    # keep peaks where side level rises >= 6 dB within 50 ms
    good=[p_ for p_ in pk if p_>10 and s[min(len(s)-1,p_+3)]-s[p_-8]>=6 and s[min(len(s)-1,p_+3)]>np.median(s)+6]
    dur=len(M)/16000
    res[k]=dict(side_minus_mid=round(float(np.median(s)-np.median(m)),1),side_p95_minus_mid_p75=round(float(np.percentile(s,95)-np.percentile(m,75)),1),hits_per10s=round(len(good)/dur*10,1),hits=[round(g/100*30) for g in good])
    print(k,{a:b for a,b in res[k].items() if a!="hits"},res[k]["hits"][:25])
json.dump(res,open("side.json","w"))
