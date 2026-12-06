import os
V=r".\Reference videos (2 channels)"
fs=sorted(os.listdir(V))
for i,f in enumerate(fs): print(i+1, repr(f))
