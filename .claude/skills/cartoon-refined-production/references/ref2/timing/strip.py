# usage: python strip.py NN f0 n cols x0 y0 x1 y1 scale out.jpg   (crop in 1080x1920 px; frames f0..f0+n-1)
import os,sys,subprocess,numpy as np
from PIL import Image
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
k,f0,n,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
x0,y0,x1,y1=map(int,sys.argv[5:9]); sc=float(sys.argv[9]); out=sys.argv[10]
p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
W,H=(1440,2560) if k=="ours" else (1080,1920)
s=W/1080
cw,ch=int((x1-x0)*sc),int((y1-y0)*sc)
vf=f"crop={int((x1-x0)*s)}:{int((y1-y0)*s)}:{int(x0*s)}:{int(y0*s)},scale={cw}:{ch}"
r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(f0+0.01)/30:.4f}","-i",p,"-vf",vf,"-frames:v",str(n),"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
a=np.frombuffer(r.stdout,np.uint8).reshape(-1,ch,cw,3)
rows=(len(a)+cols-1)//cols
I=Image.new("RGB",(cols*cw,rows*ch),(0,0,0))
for i,fr in enumerate(a): I.paste(Image.fromarray(fr),((i%cols)*cw,(i//cols)*ch))
I.save(out,quality=90); print(len(a),I.size)
