import sys,frames,numpy as np,math
from scipy import ndimage
# eye-ring centres -> head roll angle and eye midpoint, per frame
n,s,c,crop=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
x0,y0=map(int,crop.split(':')[2:])
for i,f in enumerate(frames.grab(n,s,c,crop)):
    dark=f.astype(int).sum(2)/3<90
    lab,k=ndimage.label(dark); rings=[]
    for j,o in enumerate(ndimage.find_objects(lab)):
        h=o[0].stop-o[0].start; w=o[1].stop-o[1].start
        if w<25 or h<25 or w>200: continue
        sub=lab[o]==j+1; fill=ndimage.binary_fill_holes(sub)
        if (fill&~sub).sum()<0.3*w*h: continue
        cy,cx=ndimage.center_of_mass(fill); rings.append((cx+o[1].start+x0,cy+o[0].start+y0,w,h))
    rings.sort()
    if len(rings)>=2:
        a,b=rings[0],rings[-1]; ang=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
        print(s+i,f"mid {(a[0]+b[0])/2:.0f},{(a[1]+b[1])/2:.0f} roll {ang:+.1f} sep {b[0]-a[0]:.0f} eyeW {a[2]} eyeH {a[3]}")
    else: print(s+i,'-')
