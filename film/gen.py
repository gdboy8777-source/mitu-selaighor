import json,re,random
B=json.load(open('blocks.json')); C=json.load(open('cues.json'))
FPS=30
NAMES={'শিউলি':'shiuli','মিতু':'mitu','জাহানারা':'janahara','শাশুড়ি':'janahara','দাদি':'janahara','কাশেম':'kashem','ময়না':'moyna','রাফি':'rafi','রহিমা':'rahima','করিম':'karim','নুরু':'nuru','চা-দোকান':'chai'}
ROLEDEF={ # id: (pool, name, tweak)
 'shiuli':(['youngWoman'],'শিউলি',{'top':'#a9cfa0','topLight':'#c6e3bd','outfit':'saree','hair':'bun','accent':'#7fae78'}),
 'mitu':(['girlChild'],'মিতু',{'ribbon':'#e0301f','hair':'twin','outfit':'frock'}),
 'janahara':(['grandma'],'জাহানারা',{'top':'#e8e5dd','topLight':'#f4f2ec','hairColor':'#cfcfd4','wrinkles':True}),
 'kashem':(['farmer'],'কাশেম',{'gamchha':True}),
 'moyna':(['youngWoman'],'ময়না',{'top':'#e2437f','topLight':'#f070a0','accent':'#f2b632','outfit':'saree'}),
 'rafi':(['boyChild'],'রাফি',{}),
 'rahima':(['vegsellerwoman'],'রহিমা খালা',{'top':'#8d7b66','topLight':'#a8977f'}),
 'karim':(['uncle'],'করিম',{}),
 'nuru':(['grandpa'],'নুরু মিয়া',{}),
 'chai':(['chaiwala'],'চা-দোকানি',{}),
}
# scene -> (engine scene, env tod, weather, season)
SCN={
 'S01':('courtyard','morning','clear','summer'),'S02':('courtyard','morning','clear','summer'),'S03':('courtyard','noon','clear','summer'),
 'S04':('rainy-home','afternoon','clear','summer'),'S05':('bedroom','night','clear','summer'),'S06':('courtyard','afternoon','clear','summer'),
 'S07':('rainy-home','dusk','cloudy','summer'),'S08':('courtyard','morning','clear','summer'),'S09':('rainy-home','noon','clear','summer'),
 'S10':('bazaar','morning','clear','summer'),'S11':('bazaar','morning','fog','winter'),'S12':('rainy-home','night','clear','summer'),
 'S13':('courtyard','morning','clear','winter'),'S14':('bazaar','noon','clear','summer'),'S15':('bazaar','afternoon','cloudy','summer'),
 'S16':('courtyard','afternoon','clear','summer'),'S17':('rainy-home','night','clear','summer'),'S18':('street','morning','clear','summer'),
 'S19':('courtyard','morning','clear','summer'),'S20':('courtyard','afternoon','cloudy','winter'),'S21':('rainy-home','night','clear','summer'),
 'S22':('courtyard','morning','clear','summer'),'S23':('courtyard','noon','clear','summer'),'S24':('courtyard','afternoon','clear','summer'),
 'S25':('courtyard','noon','clear','summer'),'S26':('courtyard','afternoon','clear','summer'),'S27':('courtyard','morning','clear','summer'),
}
def sn(s): return int(s[1:])
# keyword -> clip (first match in clause)
KW=[
 (r'stir_pot|হাঁড়ি নাড়ে|চামচ|খুন্তি|রান্না','stir_pot'),(r'দড়িতে|কাপড় মেলে|কাপড় শুকা|কাপড় ফেল','hang_laundry'),
 (r'আঁচলে হাত মুছে|ঘাম মোছে|wipe_sweat|চাকা মোছে|আঁচল দিয়ে চাকা','wipe_sweat'),(r'drink_glass|চুমুক|দুই হাতে খায়|দুধ খায়|গ্লাস.*খায়','drink_glass'),
 (r'sew_machine|সেলাই|প্যাডেল|সুই|সুতা','sew_machine'),(r'count_cash|গোনে|গুনে|গুনি','count_cash'),(r'ঝাড়ু|ঝাড়ে','sweep_floor'),
 (r'fold_clothes|ভাঁজ','fold_clothes'),(r'weigh_scale|পাল্লা','weigh_scale_dari'),(r'carry_basket_head|ডালা মাথায়|ডালা তুলে','carry_basket_head'),
 (r'মাছ.*(সাজা|বাছাই|ছিটা)|বঁটি','fish_seller_show_ilish'),(r'সুপারি|কোটে|কাটে','chop_veg'),(r'pat_head|মাথায় হাত','pat_head_child'),
 (r'pat_shoulder|কাঁধে (হাত|চাপড়)','pat_shoulder'),(r'সালাম|সালাম','salaam'),(r'পা ছুঁয়ে|কদমবুসি','touch_elder_feet_salam'),
 (r'দুধ দো|দোয়ার|দোহন','cow_milk_squat'),(r'লেখে|কলম|খাতা.*লিখ|হিসাব','write_note'),(r'আঁচল মোচড়|হাত কচলা|আঙুল আঁচল','fidget_hands'),
 (r'কোমরে হাত','hands_on_hips'),(r'আঙুল তোল|আঙুল তুলে','scold_finger_wag'),(r'চোখ মোছে|ছলছল|কাঁদ|অশ্রু|চোখ ভেজা','wipe_tears'),
 (r'ঢোক গেলা','gulp_nervous'),(r'হাই তুল','yawn'),(r'ভাত মাখা|ভাত খায়|খায়','eat_rice'),(r'বই|পড়ে|পড়া','read_book'),
 (r'ধান কাটে','harvest_sickle'),(r'লাঙল','plough_field'),(r'দীর্ঘশ্বাস|কাঁধ নেমে','sigh_deep'),(r'কাঁপে|কেঁপে','fear_cower'),
 (r'লাফ|লাফিয়ে','joy_jump_cheer'),(r'হাত নাড়ে|হাত নাড়','wave_goodbye_slow'),(r'হাত বাড়ায়|অনুনয়','beg_please'),
 (r'চোখ নামায|মাথা নিচু|মুখ নিচু|চোখ নিচু','shy_foot_twist'),(r'ভাবে|চিন্তা|কপাল টেপে|মাথা চুলকা','scratch_head'),
 (r'হাসে|হাসি|খুশি','giggle_cover_mouth'),(r'মাথা নাড়ে|সায় দেয়','nod_agree'),(r'কাছে ডাকে|ইশারায় ডাক|ডাকেন|ডাকে','beckon_come'),
 (r'ফিসফিস|কানে','come_close_whisper'),(r'জড়িয়ে|আলিঙ্গন','hug_open_arms'),(r'চাপড়','pat_shoulder'),
 (r'আঁচল গোঁজ|চুল বাঁধে|বেণি','tuck_hair'),(r'চা|ফুঁ','tea_sip_saucer'),(r'পকেট','pat_pockets'),(r'দুহাত|হাত তুলে থামায়|থামায়','stop_hand'),
 (r'জল|পানি ঢেল','pour_tea'),(r'ঘুম|পাশ ফেরে','sleep_stand'),(r'আগুন|চুলা','fan_fire'),(r'দরজা.*ঢোকে|ঢোকে|হাঁটে|এগোয়','g_power_walk'),
]
SITE={'stir_pot','hang_laundry','chop_veg','cow_milk_squat','cook_roti','water_plant','pump_water','grind_spice','knead_dough','wash_clothes','fan_fire','weigh_scale_dari'}
FILL=['fidget_hands','look_away','sigh_deep','shrug','arms_fold_wait','hands_behind','nod_agree','daydream','tuck_hair','listen_sway','lean_listen','chin_stroke','shy_foot_twist','scratch_head','hands_on_hips','nervous_neck_rub','peace_relax_breathe']
FILL_ADULT=[x for x in FILL if x not in ('shy_foot_twist',)]
ROLE_OF=lambda w: next((v for k,v in NAMES.items() if w.startswith(k)),None)
def who_of(h):
    h=h.replace('(ন্যারেশন)','').strip()
    if h.startswith('শিউলি (১ম'): return 'shiuli'
    return ROLE_OF(h)
def names_in(t):
    f=[(t.find(k),v) for k,v in NAMES.items() if k in t]
    return [v for _,v in sorted(f)]
def mood(r,s,txt):
    n=sn(s); 
    if re.search(r'রাগ|ঝট|ধপ|আঙুল তোল|ঠক করে',txt) and r in('janahara','rahima','kashem'): return 'angry'
    if re.search(r'কাঁদ|ছলছল|কেঁপে|চোখ ভেজা|গলা ধরা',txt): return 'sad'
    if re.search(r'হাসে|হাসি',txt) and not re.search(r'ভেঙে|জোর করে|গিলে',txt): return 'happy'
    if re.search(r'চোখ বড',txt): return 'surprised'
    if r=='janahara': return 'grumpy' if n<=20 else ('sad' if n==21 else 'relieved' if n>=26 else 'neutral')
    if r=='shiuli': return 'worried' if n<=9 else 'determined' if n<=18 else 'joy' if n==19 else 'sad' if n in(20,21) else 'determined' if n==22 else 'proud' if n<=25 else 'relieved' if n==26 else 'happy'
    if r=='mitu': return 'sad' if n<=8 else 'happy' if n<=19 else 'worried' if n==20 else 'relieved' if n==22 else 'proud' if n>=23 else 'neutral'
    if r=='kashem': return 'tired' if n<=11 else 'worried' if n<=20 else 'sad' if n==21 else 'determined' if n==22 else 'proud'
    if r=='moyna': return 'smug' if n<=12 else 'embarrassed' if n>=26 else 'neutral'
    if r=='karim': return 'smug' if n<=16 else 'embarrassed'
    if r=='rahima': return 'irritated' if n==11 else 'happy'
    return 'neutral'
def clips_for(clause,actor,hist):
    for pat,c in KW:
        if re.search(pat,clause): 
            if hist.get(actor)==c: continue
            return c
    return None
# ---- blocks → units ----
sents_by_block={}
for c in C: sents_by_block.setdefault(c['b'],[]).append(c)
def chapter_key(b):
    r=b['rows'][0]['scene'] if b['rows'] else None
    return r
# determine scene per block (use first row scene; carry previous when no rows)
prev=None;bs=[]
for b in B:
    s=b['rows'][0]['scene'] if b['rows'] else prev
    prev=s; bs.append((b,s))
# group chapters by engine scene+env
chap=[]
for b,s in bs:
    k=SCN[s]
    # new chapter if scene tuple changes OR scene id changes between S-groups that mean different location/time
    if chap and chap[-1]['k']==k and (sn(s)-sn(chap[-1]['last'])<=1): 
        chap[-1]['blocks'].append((b,s)); chap[-1]['last']=s
    else: chap.append({'k':k,'blocks':[(b,s)],'last':s,'first':s})
# split overlong chapters (>150s) at block boundaries
fin=[]
for c in chap:
    cur=[];start=None
    for b,s in c['blocks']:
        if start is None: start=b['f0']
        if cur and b['f0']-start>4500 and b['audio']:
            fin.append({'k':c['k'],'blocks':cur,'first':cur[0][1],'last':cur[-1][1]});cur=[];start=b['f0']
        cur.append((b,s))
    fin.append({'k':c['k'],'blocks':cur,'first':cur[0][1],'last':cur[-1][1]})
chap=fin
# boundaries
for i,c in enumerate(chap):
    bl=c['blocks']; c['cues']=[x for b,s in bl for x in sents_by_block.get(b['i'],[])]
for i,c in enumerate(chap):
    g0=c['blocks'][0][0]['f0']
    if i==0: c['B']=0
    else:
        pe=chap[i-1]['cues'][-1]['f1'] if chap[i-1]['cues'] else g0
        ns=c['cues'][0]['f0'] if c['cues'] else g0+30
        lo=pe+4; hi=ns-10
        c['B']=int(min(max(g0,lo),hi) if lo<=hi else (pe+ns)//2)
for i,c in enumerate(chap): c['E']=chap[i+1]['B'] if i+1<len(chap) else 29925
O=24
stories=[];hist={}
def shift(c,x): return x-c['B']+O
for ci,c in enumerate(chap):
    sc,tod,wea,sea=c['k']; n1=sn(c['first']); 
    # roles
    cnt={};first_use={}
    def use(r,f):
        if r and r not in first_use: first_use[r]=f
        if r: cnt[r]=cnt.get(r,0)+1
    for b,s in c['blocks']:
        w=who_of(b['who']) if b['audio'] or True else None
        if b['audio'] and 'জাহানারা ("তুই' in b['who']: pass
        use(w,b['f0'])
        for r in b['rows']:
            for nm in names_in(r['anim']): use(nm,b['f0'])
        if b['audio']:
            for nm in names_in(b['audio'][:80]): use(nm,b['f0'])
    # mixed speaker block extras
    if 'janahara' not in cnt and any('জাহানারা' in b['who'] for b,s in c['blocks']): use('janahara',c['B'])
    roles_ids=sorted(cnt,key=lambda r:-cnt[r])
    if 'shiuli' not in roles_ids and any(who_of(b['who'])=='shiuli' for b,s in c['blocks']): roles_ids.append('shiuli')
    mx=5 if sc not in('rainy-home','bedroom') else 4
    roles_ids=roles_ids[:mx]
    if not roles_ids: roles_ids=['shiuli']
    old=n1>=23
    spots_pool={'courtyard':['yard-center','door-step','yard-right','kitchen','pidi'],'rainy-home':['mid','cot-edge','by-door'],'bedroom':['bed-L','mid','bed-R','door'],'bazaar':['veg-stall','cust-A','cust-B','fish-stall','cust-C'],'street':['near-L','near-R','far-L','far-R']}[sc]
    spotfor={}
    pref={'janahara':'pidi','rahima':'veg-stall','karim':'cust-B','shiuli':None}
    free=list(spots_pool)
    if sc=='courtyard' and 'janahara' in roles_ids and not (c['blocks'][0][0]['audio'] and who_of(c['blocks'][0][0]['who'])=='janahara' and any(re.search(r'চামচ|রান্না|stir',r['anim']) for r in c['blocks'][0][0]['rows'])): spotfor['janahara']='pidi'; free.remove('pidi')
    if sc=='rainy-home' and 'janahara' in roles_ids: spotfor['janahara']='cot-edge'; free.remove('cot-edge')
    if sc=='bazaar' and 'rahima' in roles_ids: spotfor['rahima']='veg-stall'; free.remove('veg-stall')
    if sc=='courtyard':
        fb=c['blocks'][0][0]
        fw=who_of(fb['who']) if fb['audio'] else None
        if fw and fw in roles_ids and any(re.search(r'stir_pot|চামচ|রান্না|হাঁড়ি নাড়',r['anim']) for r in fb['rows']):
            if fw in spotfor: pass
            else:
                spotfor[fw]='site-chula-0'
    for r in roles_ids:
        if r not in spotfor: spotfor[r]=free.pop(0) if free else spots_pool[len(spotfor)%len(spots_pool)]
    roles=[]
    for r in roles_ids:
        pool,name,tw=ROLEDEF[r]; pool=list(pool)
        if r=='mitu' and old: pool=['teenGirl']
        if r=='rafi' and old: pool=['teenBoy']
        t=dict(tw)
        if r=='mitu' and old: t.update({'outfit':'uniform-girl','top':'#cfe0f2','bottom':'#2b5ea8','ribbon':'#e0301f'})
        if r=='shiuli' and n1>=22: t.update({'top':'#7fbf86','topLight':'#a8dcad'})
        if r=='shiuli' and n1<=9: t.update({'top':'#9fb8a0','topLight':'#b9ceb9'})
        if r=='kashem' and n1>=22: t.update({'top':'#f0ece2','topLight':'#fffaf0','outfit':'lungi-shirt'})
        roles.append({'id':r,'pool':pool,'spot':spotfor[r],'name':name,'tweak':t})
    # units
    cues=[{'start':shift(c,q['f0']),'end':shift(c,q['f1'])} for q in c['cues']]
    flags=[]
    for b,s_ in c['blocks']:
        for q in sents_by_block.get(b['i'],[]): flags.append('ন্যারেশন' in b['who'])
    for i in range(len(cues)-1):
        if not flags[i] and cues[i]['end']>cues[i+1]['start']-16: cues[i]['end']=max(cues[i]['start']+8,cues[i+1]['start']-16)
    beats=[];cursor=12
    allsent=[]
    for b,s in c['blocks']:
        speak=who_of(b['who']) if b['audio'] else None
        ss=sents_by_block.get(b['i'],[])
        # row clauses
        clauses=[]
        for r in b['rows']:
            for cl in re.split(r'[;；]\s*',r['anim']):
                if cl.strip(): clauses.append((cl.strip(),s))
        if b['audio']:
            narr='ন্যারেশন' in b['who']
            for j,q in enumerate(ss):
                mine=[cl for k,cl in enumerate(clauses) if min(len(ss)-1,k*len(ss)//max(1,len(clauses)))==j] if clauses else []
                who=speak
                if 'জাহানারা ("তুই' in b['who']: who='shiuli' if j==0 else 'janahara'
                allsent.append({'q':q,'narr':narr,'who':who,'cl':mine,'s':s,'blk':b})
        else:
            allsent.append({'q':None,'narr':False,'who':None,'cl':clauses,'s':s,'blk':b})
    # build beat list
    t_prev=O if False else 12
    # assign per-unit
    last_speaker=None
    for ui,u in enumerate(allsent):
        if u['q'] is None:
            # gap filler from music block: acts during [f0,f1] of block until next cue
            f0=shift(c,u['blk']['f0']);f1=shift(c,u['blk']['f1'])
            nxt=next((x for x in allsent[ui+1:] if x['q']),None)
            lim=shift(c,nxt['q']['f0'])-12 if nxt else f1
            dur_avail=max(0,min(f1,lim)-max(cursor,f0))
            acts=[]
            for cl,s in u['cl']:
                nm=[x for x in names_in(cl) if x in roles_ids]
                if not nm: continue
                a=nm[0]
                if any(x['who']==a for x in acts): continue
                cp=clips_for(cl,a,hist) or random.Random(ui).choice(FILL_ADULT)
                if cp in SITE: cp=random.Random(ui+9).choice(FILL_ADULT)
                hist[a]=cp; acts.append({'t':'act','who':a,'kind':cp,'dur':int(max(40,min(110,dur_avail-6)))})
            if dur_avail>=44 and acts:
                beats.append({'t':'seq','actions':[{'t':'wait','frames':max(0,max(f0,cursor)-cursor)},{'t':'par','actions':acts}]})
                cursor=max(f0,cursor)+max(a['dur'] for a in acts)
            continue
        q=u['q'];f0=shift(c,q['f0']);f1=shift(c,q['f1'])
        dur=f1-f0
        acts=[];used=set()
        who=u['who'] if u['who'] in roles_ids else roles_ids[0]
        if not u['narr']: used.add(who)
        for cl,s in u['cl']:
            names=[x for x in names_in(cl) if x in roles_ids]
            a=names[0] if names else (who if not u['narr'] else roles_ids[0])
            if a in used and not u['narr'] and a==who and False: continue
            if not u['narr'] and a==who:
                pass
            cp=clips_for(cl,a,hist)
            if not cp: continue
            if cp in SITE and not (ui==0 and sc=='courtyard' and cp=='stir_pot'): cp=random.Random(ui+3).choice([x for x in FILL_ADULT if hist.get(a)!=x])
            if a in used and a!=who: continue
            used.add(a);hist[a]=cp
            acts.append((a,cp,cl))
        gap=f0-cursor
        # silent acting in gap before sentence (use gap if big)
        if not u['narr']:
            lis=[r for r in roles_ids if r!=who]
            to=last_speaker if last_speaker in lis else (lis[0] if lis else None)
            emo=mood(who,u['s'],' '.join(cl for cl,_ in u['cl']))
            say={'t':'say','who':who,'text':q['text'],'emo':emo}
            if to: say['to']=to
            seqs=[say]
            # listener reaction
            if lis:
                l=to if to else lis[0]
                kind=random.Random(ui*7+1).choice(['nod','tilt','sigh','shake'])
                seqs.append({'t':'seq','actions':[{'t':'wait','frames':min(24,max(0,dur//3))},{'t':'beat','who':l,'emo':mood(l,u['s'],''),'react':kind,'hold':1}]})
            last_speaker=who
        else:
            seqs=[{'t':'narrate','text':q['text']}]
        for a,cp,cl in acts:
            wt=max(0,(f0-cursor))+2
            start=cursor+wt
            d=int(min(120,f1-start-(8 if u['narr'] else 18)))
            if d>=36: seqs.append({'t':'seq','actions':[{'t':'wait','frames':wt},{'t':'act','who':a,'kind':cp,'dur':d}]})
        # narration with nobody acting: give the protagonist a quiet act so the shot lives (L1)
        if u['narr'] and not acts and dur>=60:
            a=roles_ids[0] if 'shiuli' not in roles_ids else 'shiuli'
            cp=random.Random(ui).choice([x for x in FILL_ADULT if hist.get(a)!=x]); hist[a]=cp
            wt=max(0,(f0-cursor))+2; d=int(min(100,f1-(cursor+wt)-8))
            if d>=36: seqs.append({'t':'seq','actions':[{'t':'wait','frames':wt},{'t':'act','who':a,'kind':cp,'dur':d}]})
        if not u['narr'] and not acts and dur>=70:
            a=who; cp=random.Random(ui+5).choice([x for x in ['fidget_hands','hands_on_hips','scratch_head','arms_fold_wait','chin_stroke','nod_agree'] if hist.get(a)!=x]); hist[a]=cp
        beats.append({'t':'par','actions':seqs} if len(seqs)>1 else seqs[0])
        cursor=f1+(8 if not u['narr'] else 0)
    stories.append({'key':f'mitu-ch{ci:02d}','title':f'মিতু সেলাইঘর — অধ্যায় {ci+1} ({c["first"]}–{c["last"]})','en':f'Mitu Selaighor ch{ci+1}','scene':sc,'logline':'','roles':roles,'beats':beats,
        'cues':cues,'B':c['B'],'E':c['E'],'dur':c['E']-c['B']+O+20,'env':{'tod':tod,'weather':wea,'season':sea},'scenes':[c['first'],c['last']],'sylls':len(cues)})
json.dump(stories,open('chapters.json','w'),ensure_ascii=False)
print(len(stories))
for s in stories: print(s['key'],s['scene'],s['B'],s['E'],len(s['cues']),[r['id'] for r in s['roles']],s['scenes'])
