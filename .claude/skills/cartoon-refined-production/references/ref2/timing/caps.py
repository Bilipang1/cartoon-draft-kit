import numpy as np,json,os
ks=[f"{i:02d}" for i in range(1,18)]+["ours"]
res={}
for k in ks:
    F=np.load(f"feat_{k}.npy"); cx=F[:,2]; cnt=F[:,9]; w=F[:,8]-F[:,7]; h=F[:,6]-F[:,5]
    # swap: xor jump above local level
    thr=max(0.004,np.percentile(cx,60)*4)
    sw=[i for i in range(1,len(cx)-1) if cx[i]>thr and cx[i]>=cx[i-1] and cx[i]>=cx[i+1]]
    # merge within 2 f
    m=[]
    for s in sw:
        if m and s-m[-1]<=2: 
            if cx[s]>cx[m[-1]]: m[-1]=s
        else: m.append(s)
    # pop: width at swap frames +0..+4 relative to +6
    pops=[]
    for s in m:
        if s+8<len(w) and w[s+6]>10 and all(cnt[s+j]>30 for j in range(7)):
            pops.append([w[s+j]/w[s+6] for j in range(7)])
    pops=np.array(pops)
    gaps=np.diff(m)
    res[k]=dict(n=len(m),swaps=m,gap_med=float(np.median(gaps)) if len(gaps) else None,
       pop=np.median(pops,0).round(3).tolist() if len(pops) else None, npop=len(pops),
       blank=float((cnt<30).mean()))
    print(k,len(m),"gap med",res[k]["gap_med"],"p25/75",np.percentile(gaps,[25,75]) if len(gaps) else None,"pop",res[k]["pop"],"blank%",round(res[k]["blank"]*100,1))
json.dump(res,open("caps.json","w"))
