import sys,subprocess,os,numpy as np
from PIL import Image
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
out=sys.argv[1]; n=int(sys.argv[2]); sc=float(sys.argv[3]); rows=[]
w,h=int(1080*sc)//2*2,int(1920*sc)//2*2
for a in sys.argv[4:]:
    k,f=a.split(":"); f=int(f)
    p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
    r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(f+0.01)/30:.4f}","-i",p,"-vf",f"scale={w}:{h}","-frames:v",str(n),"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
    x=np.frombuffer(r.stdout,np.uint8).reshape(-1,h,w,3)
    if len(x)<n: x=np.concatenate([x,np.zeros((n-len(x),h,w,3),np.uint8)])
    rows.append(np.concatenate(list(x),1))
Image.fromarray(np.concatenate(rows,0)).save(out,quality=85)
