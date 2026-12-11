# Crisis comeback report. Usage: python3 board/tools/comeback.py '<glob of run-sim json files>'
# For each country seat: crises a game, win rate and mean final rank with and without a crisis, and how many
# places a seat climbs back between its worst rank in the year of a crisis and the end of the game.
import glob, json, sys, statistics as st
rows = [r for f in glob.glob(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sim/*.json') for r in json.load(open(f))]
print(f"games {len(rows)}")
print(f"{'seat':10} {'scn':5} {'cr/game':>7} {'crisis%':>8} {'win hit':>8} {'win none':>9} {'rank hit':>9} {'rank none':>10} {'climb':>6}")
for c in ['US','China','EU','India','UAE','Indonesia','Australia']:
  for scn in ['calm','race']:
    g = [r for r in rows if r['c']==c and r['scn']==scn and 'pcr' in r]
    if not g: continue
    hit = [r for r in g if sum(r['pcr'])>0]; none = [r for r in g if sum(r['pcr'])==0]
    fr = lambda r: r['fin'].index(r['c'])+1
    win = lambda a: f"{100*sum(fr(r)==1 for r in a)/len(a):.0f}%" if a else '-'
    rk = lambda a: f"{st.mean(fr(r) for r in a):.2f}" if a else '-'
    climbs = []
    for r in hit:
      ys = [i for i,v in enumerate(r['pcr']) if v>0]
      worst = max(r['ranks'][i] for i in ys if i < len(r['ranks']))
      climbs.append(worst - r['ranks'][-1])
    print(f"{c:10} {scn:5} {st.mean(sum(r['pcr']) for r in g):7.2f} {100*len(hit)/len(g):7.0f}% {win(hit):>8} {win(none):>9} {rk(hit):>9} {rk(none):>10} {st.mean(climbs) if climbs else 0:6.2f}")
