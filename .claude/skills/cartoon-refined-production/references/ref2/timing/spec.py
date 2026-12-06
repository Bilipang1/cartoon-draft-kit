import numpy as np,json,sys,os,librosa
from PIL import Image,ImageDraw
out=sys.argv[-1]; segs=[a.split(":") for a in sys.argv[1:-1]]
OURW=r".\public\churchill\words.json"
ims=[]
for k,t0,t1 in segs:
    t0,t1=float(t0),float(t1); y=np.load(f"wav_{k}.npy")[int(t0*16000):int(t1*16000)]
    S=librosa.amplitude_to_db(np.abs(librosa.stft(y,n_fft=1024,hop_length=160)),ref=np.max)  # 100 cols/s
    S=np.clip((S+70)/70,0,1)[::-1][:, :]
    S=S[-400:]  # 0..6.25 kHz approx (bins 0-399 of 513 -> 0-6.25k)
    rgb=(np.stack([S**0.7,S**1.5,S**3],2)*255).astype(np.uint8)
    im=Image.fromarray(rgb).resize((int((t1-t0)*360),200)); d=ImageDraw.Draw(im)
    W=json.load(open(OURW if k=="ours" else f"../words/{k}.json")); W=W["words"] if isinstance(W,dict) else W
    for w in W:
        if t0<=w["s"]<=t1: x=(w["s"]-t0)*360; d.line([(x,0),(x,12)],fill=(0,255,255)); d.text((x+1,0),w["w"][:8],fill=(255,255,255))
    for f in range(int(t0*30),int(t1*30)+1):
        if f%6==0: x=(f/30-t0)*360; d.line([(x,190),(x,200)],fill=(0,255,0)); d.text((x+2,186),str(f),fill=(0,255,0))
    ims.append(im)
I=Image.new("RGB",(max(i.width for i in ims),sum(i.height+4 for i in ims)));y=0
for i in ims: I.paste(i,(0,y)); y+=i.height+4
I.save(out)
