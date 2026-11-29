"""CHOKEPOINT resolver v2: adds world energy market, energy security, talent poaching,
telegraphed disasters, a shared Taiwan shock, fiscal crisis and investor flight.
Mirrors the Google Sheet formulas. Run: python3 model2.py
"""
from copy import deepcopy
import model as base

DECK = base.DECK
BUCKETS = ["Infrastructure", "R&D bets", "Talent", "Adoption", "Frontier lab", "Energy security"]

C = {
    "India": dict(d=0.40, N=8, pref=[.30, .10, .05, .40, .10, .05], Power0=2, Grid0=6, Water0=2, DC0=6, Chip0=4,
                  cost=[1.5, 1.5, 2.5, 1.0], Talent0=5, TalCap=10, leak0=0.10, Innov0=3, Lab0=4, Adopt0=0.157,
                  Debt0=6, Rate0=0.07, E=8, importDep=0.6, exportGain=0.0, H0=3),
    "US": dict(d=0.15, N=16, pref=[.20, .30, .05, .10, .30, .05], Power0=10, Grid0=4, Water0=6, DC0=10, Chip0=9,
               cost=[2.0, 3.0, 2.0, 1.2], Talent0=10, TalCap=10, leak0=0.0, Innov0=8, Lab0=10, Adopt0=0.283,
               Debt0=24, Rate0=0.04, E=10, importDep=0.1, exportGain=0.0, H0=7),
    "UAE": dict(d=0.75, N=14, pref=[.40, .10, .10, .20, .10, .10], Power0=10, Grid0=10, Water0=2, DC0=4, Chip0=3,
                cost=[1.5, 1.0, 2.0, 1.0], Talent0=5, TalCap=6, leak0=0.025, Innov0=2, Lab0=4, Adopt0=0.64,
                Debt0=1, Rate0=0.03, E=3, importDep=0.0, exportGain=0.3, H0=8),
}
G = dict(base.G)
G.update(rdPower=0.7, rowE0=6.0, rowEstep=1.0, supE0=10.0, supEstep=0.5, aiEnergy=0.3, mCoef=2.0, fuelCoef=0.4,
         erosion=1.0, hedgeCoef=0.8, hedgePower=1.0, hedgeDemand=0.5, poach=0.01, crisisThr=0.6, crisisCut=0.5, crisisConf=0.1,
         flightThr=2.5, flightFrom=4, flightMult=0.7, taiwanSize=3.0, taiwanTurn=7)

# Telegraphed shocks: turn -> (name, warning shown the year before, metric, comparator, threshold, effects)
SHOCKS = {
    "India": {4: ("Heatwave strains the grid", "Heatwave forecast for next year: keep power at 4 or more.",
                  "Power", "<", 4, [("Power", -2), ("Conf", -0.15), ("Adopt", -0.02)]),
              7: ("Taiwan Strait blockade", "Taiwan Strait tension: chip supply at risk next year. Own innovation cushions it.",
                  "Always", ">", -1, [("Chip", -3)]),
              8: ("Brain-drain wave as foreign labs hire", "Foreign labs plan a hiring spree: keep talent at 6 or more.",
                  "Talent", "<", 6, [("Talent", -1.5), ("Innov", -1)])},
    "US": {6: ("Bond markets revolt", "Bond markets are watching the interest bill: keep it under 1.3.",
               "Interest", ">", 1.3, [("Rate", 0.015), ("Conf", -0.15)]),
           7: ("Taiwan Strait blockade", "Taiwan Strait tension: chip supply at risk next year. Own innovation cushions it.",
               "Always", ">", -1, [("Chip", -3)]),
           8: ("Grid freeze: utilities halt new hook-ups", "Utilities warn of a hook-up freeze: get grid to 7 or more.",
               "Grid", "<", 7, [("DC", -2), ("Conf", -0.1)])},
    "UAE": {5: ("Strait of Hormuz closed for months", "Tension around the Strait of Hormuz: keep water at 5 or more.",
                "Water", "<", 5, [("Water", -2), ("Cash", -2), ("Conf", -0.1)]),
            7: ("Taiwan Strait blockade", "Taiwan Strait tension: chip supply at risk next year. Own innovation cushions it.",
                "Always", ">", -1, [("Chip", -3)]),
            8: ("Expats leave after a regional scare", "Expat sentiment is fragile: keep talent at 5 or more.",
                "Talent", "<", 5, [("Talent", -1.5)])},
}
VARS = base.VARS


def ev_effects(country, t, choice, plans):
    return base.effects(country, t, choice, {k: {"event": v["event"]} for k, v in plans.items()})


def metric(name, s, interest):
    return {"Power": s["Power"], "Talent": s["Talent"], "Interest": interest, "Grid": s["Grid"],
            "Water": s["Water"], "Innov": s["Innov"], "Always": 0}[name]


def run_all(plans, row_mult=1.0):
    names = list(C)
    st = {}
    hist = {n: [] for n in names}
    rec = {n: dict(demand=[], Etal=[], Ehedge=[0, 0], stress=[0, 0], compute=[]) for n in names}
    for n in names:
        k = C[n]
        s = dict(Power=k["Power0"], Grid=k["Grid0"], Water=k["Water0"], DC=k["DC0"], Chip=k["Chip0"], Talent=k["Talent0"],
                 Innov=k["Innov0"], Lab=k["Lab0"], Adopt=k["Adopt0"], Debt=k["Debt0"], Rate=k["Rate0"], Conf=1.0,
                 Hosted=0, H=k["H0"], target="None")
        st[n] = s
        o = outcomes(n, s, 0, s["Debt"] * s["Rate"])
        hist[n].append(o)
        rec[n]["demand"].append(G["aiEnergy"] * k["E"] * s["Adopt"])
        rec[n]["compute"].append(o["compute"])
    crowd = [max(1, sum(1 for c in names if t in (3, 6) and plans[c]["event"][t - 1] == "A")) for t in range(1, 10)]
    boost_added = {n: [] for n in names}
    for t in range(1, 10):
        Gp = (row_mult * (G["rowE0"] + G["rowEstep"] * t) + sum(rec[n]["demand"][-1] for n in names)) / \
             (G["supE0"] + G["supEstep"] * t)
        pre = {}
        for n in names:  # pass 1: money, effective spend
            k, s, p = C[n], st[n], plans[n]
            e = ev_effects(n, t, p["event"][t - 1], plans)
            sh = SHOCKS[n].get(t)
            hit = False
            if sh:
                prev_interest = hist[n][-1]["interest"]
                v = metric(sh[2], s, prev_interest)
                hit = v < sh[4] if sh[3] == "<" else v > sh[4]
                if hit:
                    for var, size in sh[5]:
                        e[var] += size
            if t == G["taiwanTurn"]:
                e["Chip"] += G["taiwanSize"] * min(1, s["Innov"] / 30)  # cushion from own innovation
            borrow, target, spend = p["borrow"][t - 1], p["target"][t - 1], p["spend"][t - 1]
            rate = s["Rate"] + e["Rate"]
            debt = s["Debt"] + borrow
            interest = debt * rate
            fuel = G["fuelCoef"] * k["N"] * max(0, Gp - 1) * (k["importDep"] * (1 - s["H"] / 10) - k["exportGain"])
            crisis = rec[n]["stress"][-1] > G["crisisThr"] and rec[n]["stress"][-2] > G["crisisThr"]
            rev = G["reversal"] if (t > 1 and target != s["target"]) else 0
            conf = min(1.2, max(0.5, s["Conf"] + G["drift"] - rev + e["Conf"] - (G["crisisConf"] if crisis else 0)))
            inc = 0 if target == "None" else G["incCost"]
            budget = k["d"] * k["N"] * (G["crisisCut"] if crisis else 1) + borrow - interest - fuel + e["Cash"] - inc
            flight = G["flightMult"] if (t >= G["flightFrom"] and rec[n]["compute"][-1] < G["flightThr"]) else 1
            pv = (1 - k["d"]) * k["N"] * conf * flight
            w = [(1 - G["tilt"]) * pr + G["tilt"] * (BUCKETS[i] == target) if target != "None" else pr
                 for i, pr in enumerate(k["pref"])]
            spent = sum(spend)
            scale = 1 if spent <= 0 else min(1, max(0, budget) / spent)
            E = [spend[i] * scale * (1 - 0.25 * k["d"]) + pv * w[i] for i in range(6)]
            pre[n] = dict(e=e, hit=hit, rate=rate, debt=debt, interest=interest, fuel=fuel, crisis=crisis, conf=conf,
                          budget=budget, flight=flight, pv=pv, E=E, target=target, spent=spent)
            rec[n]["Etal"].append(E[2])
        for n in names:  # pass 2: stocks and outcomes
            k, s, q = C[n], st[n], pre[n]
            e, E = q["e"], q["E"]
            rec[n]["Ehedge"].append(E[5])
            H = min(10, s["H"] + G["hedgeCoef"] * rec[n]["Ehedge"][-3])
            M = 1 + max(0, Gp - 1) * G["mCoef"] * k["importDep"] * (1 - H / 10)
            erosion = max(0, Gp - 1) * k["importDep"] * (1 - H / 10) * G["erosion"]
            links = [s["Power"] + e["Power"] - erosion + G["hedgePower"] * (H - s["H"]),
                     s["Grid"] + e["Grid"], s["Water"] + e["Water"], s["DC"] + e["DC"]]
            wi = links.index(min(links))
            costs = [k["cost"][0] * M, k["cost"][1] * M, k["cost"][2], k["cost"][3]]
            links[wi] += E[0] / costs[wi]
            links = [min(10, max(0, x)) for x in links]
            powerbuild = E[0] if wi == 0 else 0
            chip = min(10, max(0, s["Chip"] + e["Chip"]))
            compute = min(links + [chip])
            others = sum(rec[m]["Etal"][-1] for m in names if m != n)
            leak = max(0, k["leak0"] - G["retain"] * E[2]) + G["poach"] * others
            talent = min(k["TalCap"], max(0, s["Talent"] * (1 - leak) + G["talCoef"] * E[2] + e["Talent"]))
            boost_added[n].append(e["Boost"] / crowd[t - 1])
            boost = sum(boost_added[n][-3:])
            tf = min(1, talent / 8)
            innov = s["Innov"] + s["Innov"] * (G["g0"] + boost) * tf * (1 - s["Innov"] / G["Imax"]) + \
                G["rdCoef"] * max(0, E[1]) ** G["rdPower"] * min(1, talent / 10) + e["Innov"]
            lab = s["Lab"] * G["labDecay"] + G["labCoef"] * E[4] * min(1, talent / G["labCap"], compute / G["labCap"]) + e["Lab"]
            hosted = min(1, s["Hosted"] + e["Host"])
            access = G["accBase"] + G["accC"] * compute + G["hostBonus"] * hosted
            adopt = min(0.95, s["Adopt"] + G["adoptRate"] * access * s["Adopt"] * (1 - s["Adopt"]) + G["adoptCoef"] * E[3] + e["Adopt"])
            s2 = dict(Power=links[0], Grid=links[1], Water=links[2], DC=links[3], Chip=chip, Talent=talent, Innov=innov,
                      Lab=lab, Adopt=adopt, Debt=q["debt"], Rate=q["rate"], Conf=q["conf"], Hosted=hosted, H=H,
                      target=q["target"])
            st[n] = s2
            o = outcomes(n, s2, t, q["interest"])
            o.update(budget=q["budget"], fuel=q["fuel"], crisis=q["crisis"], flight=q["flight"], hit=q["hit"],
                     G=Gp, M=M, H=H, leak=leak, weakest=["Power", "Grid", "Water", "Data centres"][wi])
            hist[n].append(o)
            rec[n]["demand"].append(G["aiEnergy"] * k["E"] * adopt + powerbuild + G["hedgeDemand"] * E[5])
            rec[n]["stress"].append((q["interest"] + max(0, q["fuel"])) / (k["d"] * k["N"]))
            rec[n]["compute"].append(compute)
    out = {}
    for n in names:
        h = hist[n]
        last = h[-1]
        goal = {"India": last["Adopt"] >= 0.45 and last["Talent"] >= 5,
                "US": last["Lab"] >= last["F"] and last["interest"] <= 1.6,
                "UAE": last["HostRent"] >= 1.0}[n]
        out[n] = dict(hist=h, goal=goal, score=100 * (last["P"] / h[0]["P"] - 1) + 5 * last["Res"] + 25 * goal,
                      crises=sum(1 for x in h[1:] if x["crisis"]), flights=sum(1 for x in h[1:] if x["flight"] < 1),
                      hits=[t for t, x in enumerate(h) if x.get("hit")])
    return out


def outcomes(n, s, t, interest):
    base.C[n] = dict(base.C[n], E=C[n]["E"])
    o = base.outcomes(n, base.C[n], s, t, interest)
    return o


def plan(event, borrow, target, spend):
    return dict(event=list(event), borrow=[borrow] * 9, target=[target] * 9, spend=[spend] * 9)


DEFAULT = {
    "India": plan("AAABBAAAA", 0, "Adoption", [0.8, 0.4, 0.6, 0.5, 0, 0]),
    "US": plan("AAAABABAA", 0, "Infrastructure", [0.5, 0.2, 0, 0, 0.2, 0]),
    "UAE": plan("AAABAAAAA", 0, "Infrastructure", [3.0, 1.5, 1.5, 1.5, 1.5, 0.5]),
}

if __name__ == "__main__":
    r = run_all(DEFAULT)
    for n, x in r.items():
        h = x["hist"]
        print(f"{n:6} score {x['score']:6.1f} goal {x['goal']!s:5} crises {x['crises']} flights {x['flights']} hits {x['hits']} "
              f"P {h[0]['P']:.2f}->{h[-1]['P']:.2f} G9 {h[-1]['G']:.2f} fuel9 {h[-1]['fuel']:.2f} H9 {h[-1]['H']:.1f} comp {h[-1]['compute']:.1f}")
    print("G path", [round(h['G'], 2) for h in r['India']['hist'][1:]])
