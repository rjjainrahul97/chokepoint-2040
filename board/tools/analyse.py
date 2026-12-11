# Balance report for the board game. Usage: python3 board/tools/analyse.py '/tmp/sim/*.json' (the files run-sim.cjs wrote)
import sys
import json, glob, collections, statistics as st
rows=[r for f in sorted(glob.glob(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sim/*.json')) for r in json.load(open(f))]
C=['India','US','China','EU','UAE','Indonesia','Australia']; W=[0,.05,.1,.2,.3]
print('games', len(rows))
def pc(x): return f'{100*x:.0f}%'
# 1. player win rate by country, overall and by scenario
print('\n-- player win rate (rank 1) and top-3 rate, by country played --')
for c in C:
    rs=[r for r in rows if r['c']==c]; w=sum(r['fin'][0]==c for r in rs)/len(rs); t3=sum(c in r['fin'][:3] for r in rs)/len(rs)
    ws={s:sum(r['fin'][0]==c for r in rs if r['scn']==s)/sum(1 for r in rs if r['scn']==s) for s in ('calm','race')}
    print(f"{c:10} win {pc(w):>4}  top3 {pc(t3):>4}  calm {pc(ws['calm']):>4} race {pc(ws['race']):>4}  mean rank {st.mean(r['fin'].index(c)+1 for r in rs):.2f}")
print('\n-- who wins the whole field (any seat, player or rival) --')
cnt=collections.Counter(r['fin'][0] for r in rows); print('  '.join(f'{c} {pc(cnt[c]/len(rows))}' for c in C))
print('\n-- player win rate by strategy --')
for k,vals in (('post',['Build','Deal','Defend','random']),('plan',['adviser','tuned','random','ignore'])):
    for v in vals:
        rs=[r for r in rows if r[k]==v]; print(f"  {k} {v:8} win {pc(sum(r['fin'][0]==r['c'] for r in rs)/len(rs)):>4}  mean rank {st.mean(r['fin'].index(r['c'])+1 for r in rs):.2f}  board {st.mean(r['board'][r['c']] for r in rs):+.1f}  econ {st.mean(r['eco'][r['c']] for r in rs):+.2f}")
# 2. catch-up: bottom two after 2029 finishing top three (all seats), and player only
cu=[];cp=[]
for r in rows:
    if not r['mid']: continue
    for n in r['mid'][-2:]:
        cu.append(n in r['fin'][:3])
        if n==r['c']: cp.append(n in r['fin'][:3])
print(f"\n-- catch-up: bottom two in 2029 who finish top three: all seats {pc(st.mean(cu))} (n={len(cu)}), the player {pc(st.mean(cp)) if cp else 'n/a'} (n={len(cp)})")
# 3. crises per game per country
print('\n-- crises per country per game (player seat | bot seats) --')
for k in ('energy','water','cyber','fiscal','hit'):
    ply=st.mean(r['cr'][r['c']][k] for r in rows); bots=st.mean(r['cr'][n][k] for r in rows for n in C if n!=r['c'])
    anyp=st.mean(r['cr'][r['c']][k]>0 for r in rows)
    print(f"  {k:7} player {ply:.2f} (any in {pc(anyp)} of games) | bots {bots:.2f}")
print('  by country (bot seats, energy/water/cyber/fiscal per game):', ' '.join(f"{n}:{st.mean(r['cr'][n]['energy'] for r in rows if r['c']!=n):.1f}/{st.mean(r['cr'][n]['water'] for r in rows if r['c']!=n):.1f}/{st.mean(r['cr'][n]['cyber'] for r in rows if r['c']!=n):.1f}/{st.mean(r['cr'][n]['fiscal'] for r in rows if r['c']!=n):.1f}" for n in C))
print('  player with random plan, per game:', {k: round(st.mean(r['cr'][r['c']][k] for r in rows if r['plan']=='random'),2) for k in ('energy','water','cyber','fiscal')})
# 4. rule changes
rc=[r['ruleChanges'] for r in rows]; print(f"\n-- rule changes per game: mean {st.mean(rc):.2f}, share of games with none {pc(sum(x==0 for x in rc)/len(rc))}, max {max(rc)}")
# 5. economy weight
print('\n-- economy weight (player seat) --')
pb=[r['board'][r['c']] for r in rows]; pe=[r['eco'][r['c']] for r in rows]
print(f"  spread (sd) board {st.pstdev(pb):.2f} | economy at weight 0.1 {st.pstdev(pe):.2f}  -> economy share of variance {st.pvariance(pe)/(st.pvariance(pb)+st.pvariance(pe)):.0%}")
for i,w in enumerate(W):
    win=st.mean(r['byW'][i][0]==r['c'] for r in rows)
    gap=lambda p: st.mean(r['byW'][i].index(r['c'])+1 for r in rows if r['plan']==p)
    flip=st.mean(r['byW'][i][0]!=r['byW'][0][0] for r in rows)
    print(f"  weight {w:.2f}: player win {pc(win):>4} | mean rank adviser {gap('adviser'):.2f} tuned {gap('tuned'):.2f} random plan {gap('random'):.2f} no plan {gap('ignore'):.2f} | winner differs from board-only {pc(flip)}")
sc=[r['summitCards'] for r in rows]; print(f"  summit cards dealt to the player per game: {st.mean(sc):.2f}; rule changes per summit card {st.mean(rc)/max(1e-9,st.mean(sc)):.2f}")
from collections import Counter
print('  distribution of rule changes:', sorted(Counter(rc).items()))
