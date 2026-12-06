import os,subprocess,re,json,sys
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
paths=[(f"{i+1:02d}",os.path.join(V,f)) for i,f in enumerate(fs)]
paths.append(("ours",r".\out\churchill\jack_churchill_final_2k.mp4"))
out={}
for k,p in paths:
    r=subprocess.run(["ffmpeg","-nostats","-hide_banner","-i",p,"-vn","-af","ebur128=peak=true:framelog=verbose","-f","null","-"],capture_output=True,text=True,errors="replace")
    e=r.stderr
    # momentary/short-term per 100ms
    st=[(float(m.group(1)),float(m.group(2)),float(m.group(3))) for m in re.finditer(r"t:\s*([\d.]+)\s+TARGET:\S+\s+LUFS\s+M:\s*([-\d.inf]+)\s+S:\s*([-\d.inf]+)",e)]
    summ=e[e.rfind("Summary:"):]
    I=float(re.search(r"I:\s*([-\d.]+)",summ).group(1)); LRA=float(re.search(r"LRA:\s*([-\d.]+)",summ).group(1))
    tp=re.search(r"Peak:\s*([-\d.]+)",summ); TP=float(tp.group(1)) if tp else None
    out[k]=dict(I=I,LRA=LRA,TP=TP,M=[(t,m) for t,m,s in st])
    print(k,I,LRA,TP,flush=True)
json.dump(out,open("loud.json","w"))
