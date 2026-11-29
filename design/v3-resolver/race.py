import model2 as m
from copy import deepcopy
def run(india, race=False, row=1.0):
    p=deepcopy(m.DEFAULT); p['India']=india
    if race:
        p['US']=m.plan('AAAABABAA',1,'Energy security',[0.2,0,0,0,0.2,1.5])
        p['UAE']=m.plan('AAABAAAAA',0,'Energy security',[2,1,1,1,1,3.5])
    r=m.run_all(p,row_mult=row)['India']; h=r['hist']
    return f"score {r['score']:6.1f} P9 {h[-1]['P']:.2f} G9 {h[-1]['G']:.2f} fuel9 {h[-1]['fuel']:.2f} M9 {h[-1]['M']:.2f} power9 {h[-1]['compute']:.1f} crises {r['crises']} flights {r['flights']} hits {r['hits']}"
nohedge=m.plan('AAAABAAAA',1,'Talent',[1.65,1.65,0,0,0,0])
hedge=m.plan('AAAABAAAA',1,'Talent',[1.65,0.5,0,0,0,1.15])
for tag,pl in [('India default',m.DEFAULT['India']),('India no hedge',nohedge),('India hedge',hedge)]:
    print(tag); 
    print('   calm world         ',run(pl))
    print('   US+UAE energy race ',run(pl,True))
    print('   race + China x1.5  ',run(pl,True,1.5))
