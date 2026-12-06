import subprocess,numpy as np,vid
def grab(n,s,c,crop=None,scale=None):
    """return uint8 array (c,h,w,3) of frames s..s+c-1 (seek-accurate)"""
    vf=[]
    if crop: vf.append(f"crop={crop}")
    if scale: vf.append(f"scale={scale}")
    args=['ffmpeg','-v','error','-ss',f'{(s+0.25)/30:.4f}','-i',vid.path(n)]+(['-vf',','.join(vf)] if vf else [])+['-frames:v',str(c),'-f','rawvideo','-pix_fmt','rgb24','-']
    raw=subprocess.run(args,capture_output=True,check=True).stdout
    if crop: w,h=map(int,crop.split(':')[:2])
    else: w,h=1080,1920
    if scale: w,h=map(int,scale.split(':'))
    return np.frombuffer(raw,np.uint8).reshape(-1,h,w,3)
