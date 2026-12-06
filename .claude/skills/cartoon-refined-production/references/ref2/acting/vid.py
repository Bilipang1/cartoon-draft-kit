import os,sys,subprocess
V=r".\Reference videos (2 channels)"
F=sorted(f for f in os.listdir(V) if f.endswith('.mp4'))
def path(n): return os.path.join(V,F[int(n)-1])
if __name__=='__main__':
    # usage: vid.py NN start_frame nframes cols out [w]  -> tile of consecutive frames
    n,s,c,cols,out=sys.argv[1:6]; w=int(sys.argv[6]) if len(sys.argv)>6 else 270
    s=int(s);c=int(c);cols=int(cols);rows=(c+cols-1)//cols
    crop=sys.argv[7] if len(sys.argv)>7 else None
    vf=""+(f"crop={crop}," if crop else "")+f"scale={w}:-1,tile={cols}x{rows}"
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{(s+0.25)/30:.4f}','-i',path(n),'-vf',vf,'-frames:v','1','-strict','-1',out],check=True)
