import numpy as np,json
B=json.load(open("beats.json"))
res={}
for k in [f"{i:02d}" for i in range(1,18)]+["ours"]:
    T=np.load(f"tile_{k}.npy"); M=T[:,28:]; n=len(M)
    # picture change: tile-luma layout differs from 12 f earlier (mean abs diff of 28 tile means)
    lag=12
    dv=np.r_[np.zeros(lag),np.abs(M[lag:]-M[:-lag]).mean(1)]
    thr=0.06
    ch=[];i=0
    while i<n:
        if dv[i]>thr:
            j=i
            while j<n and dv[j]>thr*0.6: j+=1
            ch.append((i-lag,j)); i=j+1
        else: i+=1
    starts=[a for a,b in ch]
    holds=np.diff([0]+[b for a,b in ch]+[n])  # frames between ends of change and next change
    gaps=np.diff([0]+starts+[n])
    r=dict(changes=len(ch),per10s=round(len(ch)/(n/300),2),gap_med=float(np.median(gaps)),gap_p25=float(np.percentile(gaps,25)),gap_p75=float(np.percentile(gaps,75)))
    if k in B and "sent" in B[k]:
        on=np.array(B[k]["onsets"]); ss=[on[i] for i in B[k]["sent"]]+[n]
        per=[sum(1 for s in starts if a-6<=s<b-6) for a,b in zip(ss[:-1],ss[1:])]
        r["per_sentence_med"]=float(np.median(per)); r["sent_len_s"]=round(float(np.median(np.diff(ss)))/30,2)
        # sentence start -> first change
        lat=[]
        for a in ss[:-1]:
            c=[s for s in starts if a-15<=s<=a+60]
            if c: lat.append(c[0]-a)
        r["sent_lat_med"]=float(np.median(lat)) if lat else None; r["sent_lat_iqr"]=np.percentile(lat,[25,75]).tolist() if lat else None
        r["frac_sent_with_change_within_-15..+15"]=round(np.mean([any(abs(s-a)<=15 for s in starts) for a in ss[:-1]]),2)
    res[k]=r; print(k,r)
json.dump(res,open("pace.json","w"))
