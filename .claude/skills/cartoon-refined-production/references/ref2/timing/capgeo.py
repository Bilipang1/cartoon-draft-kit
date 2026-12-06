import os,sys,subprocess,numpy as np
from scipy import ndimage
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
def frame(k,f):
    p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
    vf="scale=1080:1920" if k=="ours" else "null"
    r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(f+0.01)/30:.4f}","-i",p,"-vf",vf,"-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
    return np.frombuffer(r.stdout,np.uint8).reshape(1920,1080,3).astype(int)
for k,f in [a.split(':') for a in sys.argv[1:]]:
    a=frame(k,int(f)); band=a[1150:1550]
    w=band.min(2)>225
    lab,n=ndimage.label(w); 
    if n==0: print(k,f,'none'); continue
    sizes=ndimage.sum(w,lab,range(1,n+1)); keep=np.isin(lab,1+np.nonzero(sizes>150)[0])
    # text = white blobs near the band's densest row
    ys,xs=np.nonzero(keep); yc=np.median(ys)
    m=keep&(np.abs(np.arange(400)[:,None]-yc)<80)
    ys,xs=np.nonzero(m)
    y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
    # outline: along rows through text, count dark (<70 max) run length next to white edge
    dark=band.max(2)<80
    runs=[]
    for y in range(y0,y1,3):
        row=m[y]; d=dark[y]
        for x in np.nonzero(row[1:]&~row[:-1])[0]:  # left edges of white runs at x+1
            r=0
            while x-r>=0 and d[x-r]: r+=1
            if r>0: runs.append(r)
    # stroke width of white: median white run length
    wr=[]
    for y in range(y0,y1,2):
        row=m[y].astype(int); e=np.diff(np.r_[0,row,0]); s=np.nonzero(e==1)[0]; t=np.nonzero(e==-1)[0]; wr+=list(t-s)
    print(k,f,f"bbox h={y1-y0+1} w={x1-x0+1} ({(x1-x0+1)/10.8:.1f}%W) yc={(1150+(y0+y1)/2)/19.2:.1f}%H xc={(x0+x1)/2/10.8:.1f}% outline med={np.median(runs) if runs else -1} p75={np.percentile(runs,75) if runs else -1} whiteStroke={np.median(wr):.0f}")
