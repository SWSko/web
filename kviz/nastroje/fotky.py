# Z odkazov w: v otazky.js vyrobí fotky.js: adresa náhľadu, autor a licencia z Wikimedia Commons. Spustenie: python nastroje/fotky.py (z priečinka kviz)
import re,json,html,urllib.request,urllib.parse,time
UA={'User-Agent':'quiz-photo-credits/1.0'}
def api(host,**p):
    p.update(format='json',formatversion=2);u=f'https://{host}/w/api.php?'+urllib.parse.urlencode(p)
    time.sleep(1)
    for i in range(4):
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
        except Exception as e:
            if i==3:raise
            time.sleep(min(90,int((getattr(e,'headers',None) or {}).get('Retry-After') or 20)))
S=sorted(set(re.findall(r"'w:([^']+)'\]",(open('otazky.js',encoding='utf-8').read()+open('otazky2.js',encoding='utf-8').read()).replace("\\'",'’'))))
by={}
for s in S:
    m=re.match(r'(en|cs):(.+)',s);l,t=(m[1],m[2]) if m else ('sk',s);by.setdefault(l,{})[t]=s
sub={}
for l,T in by.items():
    k=list(T)
    for i in range(0,len(k),40):
        q=api(l+'.wikipedia.org',action='query',titles='|'.join(k[i:i+40]),redirects=1,prop='pageimages',piprop='name',pilimit=50)['query']
        r={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])}
        im={p['title']:p.get('pageimage') for p in q['pages']}
        for t in k[i:i+40]:
            c=t
            while c in r:c=r[c]
            sub[T[t]]=im.get(c)
F=[f for f in set(sub.values()) if f];info={}
for i in range(0,len(F),40):
    q=api('commons.wikimedia.org',action='query',titles='|'.join('File:'+f for f in F[i:i+40]),prop='imageinfo',redirects=1,iiprop='url|extmetadata|size',iiurlwidth=960,iiextmetadatafilter='Artist|LicenseShortName')['query']
    r={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])};P={p['title']:p for p in q['pages']}
    for f in F[i:i+40]:
        c='File:'+f
        while c in r:c=r[c]
        if 'imageinfo' in P.get(c,{}):info[f]=P[c]['imageinfo'][0]
out={}
for s in S:
    x=info.get(sub.get(s) or '')
    if not x:print('BEZ FOTKY',s,sub.get(s));continue
    e=x['extmetadata'];c=lambda k:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',e.get(k,{}).get('value','')))).strip()
    out[s]=[(x.get('thumburl') or x['url']).split('?')[0],c('Artist')[:60],c('LicenseShortName'),round(x['width']/x['height'],2)]
open('fotky.js','w',encoding='utf-8',newline='\n').write('// Vyrobil nastroje/fotky.py: [adresa, autor, licencia, pomer strán]\nwindow.FOTKY='+json.dumps(out,ensure_ascii=False,indent=0)+';\n')
print(len(S),len(out))
