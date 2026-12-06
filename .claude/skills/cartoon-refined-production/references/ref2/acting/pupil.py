import sys,frames,numpy as np
from scipy import ndimage
# usage: pupil.py NN start count crop  -> per frame: for each eye ring, ring w, pupil offset as % of ring width
n,s,c,crop=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
F=frames.grab(n,s,c,crop)
for i,f in enumerate(F):
    g=f.astype(int).sum(2)/3
    dark=g<90
    lab,k=ndimage.label(dark)
    out=[]
    for j,o in enumerate(ndimage.find_objects(lab)):
        h=o[0].stop-o[0].start; w=o[1].stop-o[1].start
        if w<25 or h<25 or w>200: continue
        # ring: fill holes, interior = filled & ~ring
        sub=lab[o]==j+1; fill=ndimage.binary_fill_holes(sub); inner=fill&~sub
        if inner.sum()<0.3*w*h: continue
        # pupil: dark comps inside interior bbox region not connected to ring
        reg=dark[o]&~sub
        reg=reg&ndimage.binary_erosion(fill,iterations=2)
        if reg.sum()<10: out.append((o[1].start,w,None));continue
        cy,cx=ndimage.center_of_mass(reg)
        out.append((o[1].start,w,round(100*(cx-w/2)/w),round(100*(cy-h/2)/w)))
    out.sort()
    print(s+i,out)
