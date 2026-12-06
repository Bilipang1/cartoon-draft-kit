# candidate strips: one row per candidate, 16 consecutive-ish frames with labels. Usage: strips.py NN video
import sys, subprocess, numpy as np, json
from PIL import Image, ImageDraw
from scipy.ndimage import median_filter
nn, vid = sys.argv[1], sys.argv[2]
W,H=90,160
p=subprocess.run(['ffmpeg','-v','error','-i',vid,'-vf',f'fps=30,scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
fr=np.frombuffer(p,np.uint8).reshape(-1,H,W,3)
a=np.load(f'data/{nn}.npy'); h=a[:,0]; m=a[:,1]; lm=median_filter(m,31)
c=np.where((h>0.45)|((m>3.5*lm+4)&(m>10)))[0]
groups=[]
for f in c:
    if groups and f-groups[-1][-1]<=4: groups[-1].append(f)
    else: groups.append([f])
json.dump([[int(g[0]),int(g[-1])] for g in groups],open(f'data/{nn}_groups.json','w'))
rows=[]
for s,e in [(g[0],g[-1]) for g in groups]:
    n=max(e-s+8,16); idx=np.linspace(s-4,s-4+n-1,16).round().astype(int).clip(0,len(fr)-1)
    row=Image.new('RGB',(16*W,H+12),'white'); d=ImageDraw.Draw(row)
    for k,i in enumerate(idx):
        row.paste(Image.fromarray(fr[i]),(k*W,12)); d.text((k*W+2,0),str(i),fill='black')
    rows.append(row)
for b in range(0,len(rows),8):
    sh=Image.new('RGB',(16*W,8*(H+12)),'grey')
    for k,r in enumerate(rows[b:b+8]): sh.paste(r,(0,k*(H+12)))
    sh.save(f'strips/{nn}_{b//8}.jpg',quality=80)
