import re,json
t=open('/tmp/dl/sb.bin',encoding='utf-8-sig').read().replace('\r','')
body=t[t.index('00:00–00:04'):]
body=body.split('৪. অডিও: কিছুই যোগ করবে না')[0]
hdr=re.compile(r'^\s*(\d\d:\d\d(?:\.\d)?)–(\d\d:\d\d(?:\.\d)?) · ফ্রেম (\d+)–(\d+) · (.+?)\s*$',re.M)
ms=list(hdr.finditer(body))
blocks=[]
for i,m in enumerate(ms):
    seg=body[m.end():(ms[i+1].start() if i+1<len(ms) else len(body))]
    au=re.search(r'অডিও:\s*“(.*?)”\s*\n',seg,re.S)
    audio=au.group(1).strip() if au else None
    rest=seg[seg.index('ক্যামেরা')+len('ক্যামেরা'):] if 'ক্যামেরা' in seg else ''
    lines=[l.strip() for l in rest.split('\n')]
    rows=[];cur=None
    for l in lines:
        if re.match(r'^S\d\d ',l):
            cur={'scene':l,'f':[]};rows.append(cur)
        elif l and cur is not None: cur['f'].append(l)
    rr=[{'scene':r['scene'][:3],'sname':r['scene'][4:],'cue':r['f'][0] if r['f'] else '','anim':r['f'][1] if len(r['f'])>1 else '','cam':r['f'][2] if len(r['f'])>2 else ''} for r in rows]
    blocks.append({'i':i,'t0':m.group(1),'t1':m.group(2),'f0':int(m.group(3)),'f1':int(m.group(4)),'who':m.group(5),'audio':audio,'rows':rr})
json.dump(blocks,open('blocks.json','w'),ensure_ascii=False,indent=0)
print(len(blocks),sum(len(b['rows']) for b in blocks))
from collections import Counter
print(Counter(b['who'] for b in blocks))
print(blocks[0]);print(blocks[3])
