import numpy as np,json,subprocess
raw=subprocess.run(['ffmpeg','-loglevel','error','-i','/tmp/dl/audio16k.wav','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(raw,dtype=np.float32)
hop=160
n=len(x)//hop
e=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))
es=np.convolve(e,np.ones(5)/5,'same')
np.save('/tmp/dl/env.npy',es)
print(n/100, np.percentile(es,[5,25,50,75,95]))
thr=np.percentile(es,95)*0.08
sp=es>thr
segs=[];s=None
for i,v in enumerate(sp):
    if v and s is None:s=i
    if not v and s is not None:
        segs.append([s,i]);s=None
m=[]
for a,b in segs:
    if m and a-m[-1][1]<25:m[-1][1]=b
    else:m.append([a,b])
print([(round(a/100,1),round(b/100,1)) for a,b in m if b<7000])
