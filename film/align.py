import numpy as np,json,re
es=np.load('/tmp/dl/env.npy'); B=json.load(open('blocks.json'))
thr=np.percentile(es,95)*0.08
sp=es>thr
segs=[];s=None
for i,v in enumerate(sp):
    if v and s is None:s=i
    if not v and s is not None: segs.append([s/100,i/100]);s=None
if s is not None: segs.append([s/100,len(es)/100])
def merge(gap):
    m=[]
    for a,b in segs:
        if m and a-m[-1][1]<gap:m[-1][1]=b
        else:m.append([a,b])
    return [tuple(x) for x in m if x[1]-x[0]>=0.12]
P=merge(0.22)   # phrases
SENT=re.compile(r'[^।?!…]+[।?!…]*')
def sents(t):
    out=[x.strip() for x in SENT.findall(t) if x.strip()]
    res=[];carry=''
    for x in out:
        x=(carry+' '+x).strip() if carry else x
        carry=''
        if len(x)<14 and x is not out[-1]: carry=x; continue
        if len(x)<14 and res: res[-1]+=' '+x
        else: res.append(x)
    if carry: res.append(carry)
    return res
ab=[b for b in B if b['audio']]
def snap_on(t,w=1.4):
    c=[p[0] for p in P if abs(p[0]-t)<=w]
    return min(c,key=lambda x:abs(x-t)) if c else t+0.2
starts=[];prev=0
for b in ab:
    t=b['f0']/30
    s=snap_on(t)
    s=max(s,prev+0.1); starts.append(s); prev=s
out=[];rep=[]
for k,b in enumerate(ab):
    s=starts[k]; t1=b['f1']/30
    nxt=starts[k+1]-0.12 if k+1<len(ab) else len(es)/100
    ph=[p for p in P if p[0]>=s-0.05 and p[0]<=min(nxt,t1+0.8)]
    e=max([p[1] for p in ph if p[1]<=nxt+0.01] or [min(t1,nxt)])
    e=min(e,nxt, t1+1.5)
    e=max(e,s+0.5)
    ss=sents(b['audio']);w=np.array([len(x) for x in ss],float)
    # spoken-time axis
    gaps=[(p[1],ph2[0]) for p,ph2 in zip(P,P[1:]) if p[1]>=s and ph2[0]<=e]
    cum=np.cumsum(w)/w.sum()
    bounds=[s]
    for c in cum[:-1]:
        tt=s+(e-s)*c
        cand=[(abs((a+bb)/2-tt),(a+bb)/2) for a,bb in gaps if abs((a+bb)/2-tt)<1.0]
        bounds.append(min(cand)[1] if cand else tt)
    bounds.append(e)
    for j,x in enumerate(ss):
        a=max(bounds[j], bounds[j-1] if j else s)
        # sentence starts at phrase onset after boundary
        if j>0:
            on=[p[0] for p in P if p[0]>=bounds[j]-0.05]
            if on and on[0]<bounds[j+1]-0.3: a=on[0]
        out.append({'b':b['i'],'j':j,'text':x,'f0':int(round(a*30)),'f1':int(round(bounds[j+1]*30)) if j<len(ss)-1 else int(round(e*30))})
    rep.append((b['i'],round(b['f0']/30,1),round(b['f1']/30,1),round(s,2),round(e,2)))
# make monotone & non-overlapping
for i in range(1,len(out)):
    if out[i]['f0']<out[i-1]['f1']: out[i]['f0']=out[i-1]['f1']+1
    if out[i]['f1']<out[i]['f0']+8: out[i]['f1']=out[i]['f0']+8
json.dump(out,open('cues.json','w'),ensure_ascii=False,indent=0)
print(len(out))
for r in rep[:40]: print(r)
dev=[abs(r[3]-r[1]) for r in rep]; print('mean |start-guide|',np.mean(dev),'max',max(dev))
dend=[abs(r[4]-r[2]) for r in rep]; print('mean |end-guide|',np.mean(dend),'max',max(dend))
