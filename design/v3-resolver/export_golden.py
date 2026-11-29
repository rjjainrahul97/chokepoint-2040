"""Write tests/fixtures/v3-golden.json: model2 runs that the JS engine (v3/engine.js) must match.
Run from this folder: python3 export_golden.py"""
import json, os
from copy import deepcopy
import model2 as m

KEYS = ["P", "VC", "Cap", "RentOut", "Res", "compute", "Adopt", "Talent", "Innov", "Lab", "interest", "Chip"]
EXTRA = ["budget", "fuel", "G", "M", "H", "leak"]


def dump(res):
    out = {}
    for n, r in res.items():
        hist = []
        for i, h in enumerate(r["hist"]):
            row = {k: h[k] for k in KEYS}
            if i > 0:
                row.update({k: h[k] for k in EXTRA})
                row.update(crisis=bool(h["crisis"]), flight=h["flight"], hit=bool(h["hit"]))
            hist.append(row)
        out[n] = dict(score=r["score"], goal=bool(r["goal"]), crises=r["crises"], flights=r["flights"], hits=r["hits"], hist=hist)
    return out


def jsplan(p):
    return dict(event=p["event"], borrow=p["borrow"], target=p["target"], spend=p["spend"])


race = deepcopy(m.DEFAULT)
race["US"] = m.plan("AAAABABAA", 1, "Energy security", [0.2, 0, 0, 0, 0.2, 1.5])
race["UAE"] = m.plan("AAABAAAAA", 0, "Energy security", [2, 1, 1, 1, 1, 3.5])
race["India"] = m.plan("AAAABAAAA", 1, "Talent", [1.65, 1.65, 0, 0, 0, 0])
hedge = deepcopy(race)
hedge["India"] = m.plan("AAAABAAAA", 1, "Talent", [1.65, 0.5, 0, 0, 0, 1.15])
cases = {
    "calm_default": dict(scenario="calm", plans={n: jsplan(p) for n, p in m.DEFAULT.items()}, result=dump(m.run_all(m.DEFAULT, 1.0))),
    "race_no_hedge": dict(scenario="race", plans={n: jsplan(p) for n, p in race.items()}, result=dump(m.run_all(race, 1.5))),
    "race_hedge": dict(scenario="race", plans={n: jsplan(p) for n, p in hedge.items()}, result=dump(m.run_all(hedge, 1.5))),
}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tests", "fixtures", "v3-golden.json")
json.dump(cases, open(path, "w"), indent=1)
print("wrote", os.path.normpath(path), {k: {n: round(v["result"][n]["score"], 3) for n in v["result"]} for k, v in cases.items()})
