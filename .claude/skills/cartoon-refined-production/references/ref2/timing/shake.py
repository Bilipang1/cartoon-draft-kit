import sys,subprocess,os,numpy as np
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
def frames(k,f0,n):
    p=r".\out\churchill\jack_churchill_final_2k.mp4" if k=="ours" else os.path.join(V,fs[int(k)-1])
    r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(f0+0.01)/30:.4f}","-i",p,"-vf","scale=540:960,format=gray","-frames:v",str(n),"-f","rawvideo","-"],capture_output=True)
    return np.frombuffer(r.stdout,np.uint8).reshape(-1,960,540).astype(np.float32)
def pc(a,b):
    A=np.fft.fft2(a*np.hanning(a.shape[0])[:,None]*np.hanning(a.shape[1])); B=np.fft.fft2(b*np.hanning(a.shape[0])[:,None]*np.hanning(a.shape[1]))
    R=A*np.conj(B); R/=np.abs(R)+1e-9; c=np.real(np.fft.ifft2(R)); i=np.unravel_index(c.argmax(),c.shape)
    dy,dx=[(x if x<s//2 else x-s) for x,s in zip(i,c.shape)]
    # subpixel parabola
    def sub(c,i,ax):
        im=list(i); ip=list(i); im[ax]-=1; ip[ax]=(ip[ax]+1)%c.shape[ax]
        l,m,r=c[tuple(im)],c[i],c[tuple(ip)]; d=(l-r)/(2*(l-2*m+r)+1e-9); return d
    return dx+sub(c,i,1),dy+sub(c,i,0)
k,f0,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
y0,y1=[int(v) for v in sys.argv[4:6]] if len(sys.argv)>5 else (60,560)
F=frames(k,f0,n)
for i in range(1,len(F)):
    dx,dy=pc(F[i][y0:y1],F[i-1][y0:y1])
    print(f0+i, f"dx={dx*2:+.1f} dy={dy*2:+.1f} (px@1080)")
