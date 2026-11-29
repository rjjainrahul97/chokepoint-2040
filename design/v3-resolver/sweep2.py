import model2 as m, itertools, sys
from copy import deepcopy
def comps(n,k):
    for c in itertools.combinations(range(n+k-1),k-1):
        prev=-1;out=[]
        for x in c+(n+k-1,): out.append(x-prev-1); prev=x
        yield [v/n for v in out]
evs={'India':['AAABBAAAA','AAAABAAAA','ABABBAAAA'],'US':['AAAABABAA','AAAAAABAA','BAAABABAB'],'UAE':['AAABAAAAA','AAAAAAAAA','BABABAAAB']}
bud={'India':2.3,'US':0.9,'UAE':9.5}
for n in sys.argv[1:]:
    res=[]
    for f in comps(4,6):
        for tgt in m.BUCKETS+['None']:
            for ev in evs[n]:
                for borrow in (0,1):
                    p=deepcopy(m.DEFAULT); p[n]=m.plan(ev,borrow,tgt,[x*bud[n] for x in f])
                    r=m.run_all(p)[n]; res.append((round(r['score'],1),tuple(f),tgt,ev,borrow,r['crises'],r['flights'],r['hits']))
    res.sort(reverse=True)
    print(n,'default',round(m.run_all(m.DEFAULT)[n]['score'],1))
    for x in res[:6]: print('  ',x)
    print('  worst',res[-1])
    lab=[x for x in res if x[1][4]>=0.75]; print('  best lab-heavy',lab[0])
    hedge=[x for x in res if x[1][5]>=0.5]; print('  best hedge-heavy',hedge[0])
    nohedge=[x for x in res if x[1][5]==0]; print('  best no-hedge',nohedge[0])
