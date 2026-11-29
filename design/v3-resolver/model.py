"""CHOKEPOINT paper-test resolver. Mirrors the Google Sheet formulas one to one.

Run: python3 model.py  -> prints default runs and strategy comparisons.
"""
from copy import deepcopy

C = {  # country constants (Setup tab)
    "India": dict(d=0.40, N=8, pref=[.35, .10, .05, .40, .10], Power0=2, Grid0=6, Water0=2, DC0=6, Chip0=4,
                  cost=[1.5, 1.5, 2.5, 1.0], Talent0=5, TalCap=10, leak0=0.10, Innov0=3, Lab0=4, Adopt0=0.157,
                  Debt0=6, Rate0=0.07, E=8),
    "US": dict(d=0.15, N=16, pref=[.25, .30, .05, .10, .30], Power0=10, Grid0=4, Water0=6, DC0=10, Chip0=9,
               cost=[2.0, 3.0, 2.0, 1.2], Talent0=10, TalCap=10, leak0=0.0, Innov0=8, Lab0=10, Adopt0=0.283,
               Debt0=24, Rate0=0.04, E=10),
    "UAE": dict(d=0.75, N=14, pref=[.50, .10, .10, .20, .10], Power0=10, Grid0=10, Water0=2, DC0=4, Chip0=3,
                cost=[1.5, 1.0, 2.0, 1.0], Talent0=5, TalCap=6, leak0=0.025, Innov0=2, Lab0=4, Adopt0=0.64,
                Debt0=1, Rate0=0.03, E=3),
}
G = dict(F0=10, Fstep=1.5, labDecay=0.85, g0=0.06, adoptRate=0.15, adoptCoef=0.006, labCap=8, Imax=30, rentBase=1.5, rentStep=0.25, rentMax=4, upkeep=0.06, accBase=0.6, accC=0.04,
         hostBonus=0.3, talCoef=0.4, retain=0.01, rdCoef=0.25, labCoef=0.6, vcBase=0.7, vcC=0.03, ownDiv=20,
         rentShare=0.3, innovRent=0.15, hostCoef=0.5, demandCoef=0.8, incCost=0.5, drift=0.05, reversal=0.15,
         tilt=0.3)
BUCKETS = ["Infrastructure", "R&D", "Talent", "Adoption", "Frontier lab"]
LINKS = ["Power", "Grid", "Water", "Data centres"]
VARS = ["Cash", "Chip", "Conf", "Rate", "Talent", "Boost", "Host", "Water", "Grid", "DC", "Adopt", "Lab", "Innov", "Power"]

# Event decks: turn -> (headline, A text, B text, [(var,size),(var,size)] for A, same for B)
SIG3 = ("Enterprise AI agents show strong returns worldwide",
        "Double down: commit 2 now, faster innovation for 3 years (shared with others who double down)",
        "License the know-how to a global firm: +2 now", [("Cash", -2), ("Boost", 0.15)], [("Cash", 2)])
SIG6 = ("AI-designed materials cut battery costs",
        "Double down: commit 2 now, faster innovation for 3 years (shared with others who double down)",
        "License the know-how to a global firm: +2 now", [("Cash", -2), ("Boost", 0.15)], [("Cash", 2)])
DECK = {
    "India": {
        1: ("Cloud giants offer data centres if data stays in India", "Fast-track land and power approvals",
            "Insist on Indian partners in every deal", [("DC", 2), ("Conf", 0.05)], [("DC", 1)]),
        2: ("A cohort of top AI researchers weighs offers from US labs", "Fund research chairs at home (cost 1.5)",
            "Let them go and court their networks later", [("Cash", -1.5), ("Talent", 1.5)], [("Cash", 0.5), ("Talent", -1)]),
        3: SIG3,
        4: ("A startup wants to host a cheaper foreign model", "Allow it: faster adoption, more dependence",
            "Block it and fund a local model (cost 1)", [("Host", 1), ("Conf", 0.05)], [("Cash", -1), ("Lab", 1)]),
        5: ("Monsoon fails and tech-hub reservoirs run low", "Ration industrial water",
            "Fund water recycling plants (cost 1.5)", [("Water", -1)], [("Cash", -1.5), ("Water", 1)]),
        6: SIG6,
        7: ("US offers advanced chip access in return for alignment", "Sign the deal",
            "Stay non-aligned and buy from several suppliers", [("Chip", "US4"), ("Conf", 0.05)], [("Chip", 1)]),
        8: ("Bond markets question the deficit", "Cut AI spending this year (cost 1)",
            "Keep spending and accept a higher rate", [("Cash", -1), ("Rate", -0.01)], [("Rate", 0.01)]),
        9: ("Election year: voters want AI jobs", "National skilling drive (cost 1)",
            "Announce a national frontier lab (cost 2)", [("Cash", -1), ("Adopt", 0.03)], [("Cash", -2), ("Lab", 2)]),
    },
    "US": {
        1: ("Data centres wait years for grid connections", "Push federal permitting reform (lawsuits follow)",
            "Leave it to utilities and states", [("Grid", 2), ("Conf", -0.05)], []),
        2: ("Visa rules for AI researchers tighten", "Carve out an exemption for AI talent",
            "Hold the line on immigration", [("Talent", 0.5)], [("Talent", -1.5)]),
        3: SIG3,
        4: ("Allies ask for advanced chip export licences", "Approve with security conditions: +1.5 from sales",
            "Restrict exports to protect the lead", [("Cash", 1.5)], [("Conf", -0.05), ("Innov", 0.5)]),
        5: ("Treasury refinancing: rates jump", "Raise taxes on tech profits",
            "Absorb the higher rate", [("Conf", -0.1)], [("Rate", 0.02)]),
        6: SIG6,
        7: ("A rival releases a cheap open model", "Match the price and burn cash (cost 1.5)",
            "Move up-market and cede the low end", [("Cash", -1.5), ("Lab", 1)], [("Lab", -1), ("Cash", 1)]),
        8: ("Towns oppose new data centres over water", "Mandate dry cooling (cost 1)",
            "Override local objections", [("Cash", -1), ("Water", 1)], [("Conf", -0.1), ("DC", 1)]),
        9: ("Midterms: AI subsidies under fire", "Keep subsidies and borrow for them",
            "Cut subsidies: +1.5 now", [("Rate", 0.005), ("Conf", 0.05)], [("Cash", 1.5), ("Conf", -0.1)]),
    },
    "UAE": {
        1: ("A US cloud giant proposes a gigawatt campus", "Accept US-only chip terms",
            "Keep options open with other suppliers", [("Chip", 2), ("Conf", 0.05)], [("Chip", 1)]),
        2: ("Top AI researchers want visas and labs", "Fund a research institute (cost 2)",
            "Hire experts on contract (cost 0.5)", [("Cash", -2), ("Talent", 2)], [("Cash", -0.5), ("Talent", 0.5)]),
        3: SIG3,
        4: ("Desalination for data centres needs more power", "Build solar plus desalination (cost 2)",
            "Partner on cooling technology (cost 1)", [("Cash", -2), ("Water", 2)], [("Cash", -1), ("Water", 1)]),
        5: ("An Arabic language model wins regional customers", "Expand regionally: +1 now",
            "Open-source it to build the ecosystem", [("Cash", 1), ("Adopt", 0.02)], [("Innov", 1), ("Conf", 0.05)]),
        6: SIG6,
        7: ("Chip export approvals come with security rules", "Accept the rules",
            "Diversify suppliers (cost 1)", [("Chip", "US4"), ("Conf", 0.05)], [("Cash", -1), ("Chip", 1)]),
        8: ("Oil prices fall and the budget tightens", "Borrow to keep investing: +2 now",
            "Slow projects (cost 1)", [("Cash", 2), ("Rate", 0.005)], [("Cash", -1)]),
        9: ("Neighbours bid for the same AI tenants", "Cut power prices for tenants (cost 1.5)",
            "Compete on speed of approvals", [("Cash", -1.5), ("DC", 2)], [("Conf", 0.05)]),
    },
}


def effects(country, t, choice, choices_all):
    if choice not in ("A", "B"):
        return {v: 0 for v in VARS}
    card = DECK[country][t]
    eff = {v: 0 for v in VARS}
    for var, size in (card[3] if choice == "A" else card[4]):
        if size == "US4":
            size = 3 if choices_all["US"]["event"][4 - 1] == "A" else 1
        eff[var] += size
    return eff


def run_all(plans):
    """plans[country] = dict(event=[9 A/B], borrow=[9], target=[9], spend=[[5]*9])"""
    out = {}
    crowd = [max(1, sum(1 for c in plans if t in (3, 6) and plans[c]["event"][t - 1] == "A")) for t in range(1, 10)]
    for name, k in C.items():
        p = plans[name]
        eff_state = 1 - 0.25 * k["d"]
        s = dict(Power=k["Power0"], Grid=k["Grid0"], Water=k["Water0"], DC=k["DC0"], Chip=k["Chip0"],
                 Talent=k["Talent0"], Innov=k["Innov0"], Lab=k["Lab0"], Adopt=k["Adopt0"], Debt=k["Debt0"],
                 Rate=k["Rate0"], Conf=1.0, Hosted=0, target="None")
        hist = [outcomes(name, k, s, 0, interest=k["Debt0"] * k["Rate0"])]
        boost_added = []
        for t in range(1, 10):
            e = effects(name, t, p["event"][t - 1], plans)
            borrow, target, spend = p["borrow"][t - 1], p["target"][t - 1], p["spend"][t - 1]
            rate = s["Rate"] + e["Rate"]
            debt = s["Debt"] + borrow
            interest = debt * rate
            rev = G["reversal"] if (t > 1 and target != s["target"]) else 0
            conf = min(1.2, max(0.5, s["Conf"] + G["drift"] - rev + e["Conf"]))
            inc = 0 if target == "None" else G["incCost"]
            budget = k["d"] * k["N"] + borrow - interest + e["Cash"] - inc
            pv = (1 - k["d"]) * k["N"] * conf
            w = [(1 - G["tilt"]) * pr + G["tilt"] * (BUCKETS[i] == target) if target != "None" else pr
                 for i, pr in enumerate(k["pref"])]
            spent = sum(spend)
            scale = 1 if spent <= 0 else min(1, max(0, budget) / spent)
            E = [spend[i] * scale * eff_state + pv * w[i] for i in range(5)]
            links = [s["Power"] + e["Power"], s["Grid"] + e["Grid"], s["Water"] + e["Water"], s["DC"] + e["DC"]]
            wi = links.index(min(links))
            links[wi] += E[0] / k["cost"][wi]
            links = [min(10, max(0, x)) for x in links]
            chip = min(10, s["Chip"] + e["Chip"])
            compute = min(links + [chip])
            leak = max(0, k["leak0"] - G["retain"] * E[2])
            talent = min(k["TalCap"], max(0, s["Talent"] * (1 - leak) + G["talCoef"] * E[2] + e["Talent"]))
            boost_added.append(e["Boost"] / crowd[t - 1])
            boost = sum(boost_added[-3:])
            tf = min(1, talent / 8)
            innov = s["Innov"] + s["Innov"] * (G["g0"] + boost) * tf * (1 - s["Innov"] / G["Imax"]) + G["rdCoef"] * max(0, E[1]) ** 0.7 * min(1, talent / 10) + e["Innov"]
            frontier = G["F0"] + G["Fstep"] * (t - 1)
            lab = s["Lab"] * G["labDecay"] + G["labCoef"] * E[4] * min(1, talent / G["labCap"], compute / G["labCap"]) + e["Lab"]
            hosted = min(1, s["Hosted"] + e["Host"])
            access = G["accBase"] + G["accC"] * compute + G["hostBonus"] * hosted
            adopt = min(0.95, s["Adopt"] + G["adoptRate"] * access * s["Adopt"] * (1 - s["Adopt"])
                        + G["adoptCoef"] * E[3] + e["Adopt"])
            s = dict(Power=links[0], Grid=links[1], Water=links[2], DC=links[3], Chip=chip, Talent=talent,
                     Innov=innov, Lab=lab, Adopt=adopt, Debt=debt, Rate=rate, Conf=conf, Hosted=hosted,
                     target=target)
            o = outcomes(name, k, s, t, interest=interest)
            o.update(budget=budget, spent=sum(spend), pv=pv, leak=leak, weakest=LINKS[wi], compute=compute)
            hist.append(o)
        p0, p9 = hist[0]["P"], hist[-1]["P"]
        last = hist[-1]
        goal = {"India": last["Adopt"] >= 0.45 and last["Talent"] >= 5,
                "US": last["Lab"] >= last["F"] and last["interest"] <= 1.6,
                "UAE": last["HostRent"] >= 1.0}[name]
        score = 100 * (p9 / p0 - 1) + 5 * last["Res"] + 25 * goal
        out[name] = dict(hist=hist, score=score, goal=goal)
    return out


def outcomes(name, k, s, t, interest):
    compute = min(s["Power"], s["Grid"], s["Water"], s["DC"], s["Chip"])
    F = G["F0"] + G["Fstep"] * (t - 1)
    labrent = min(G["rentMax"], G["rentBase"] + G["rentStep"] * (s["Lab"] - F)) if s["Lab"] >= F else 0.05 * s["Lab"]
    access = G["accBase"] + G["accC"] * compute + G["hostBonus"] * s["Hosted"]
    vc = k["E"] * s["Adopt"] * (G["vcBase"] + G["vcC"] * compute)
    demand = G["demandCoef"] * k["E"] * s["Adopt"]
    host = G["hostCoef"] * max(0, compute - demand)
    cap = labrent - G["upkeep"] * s["Lab"] + G["innovRent"] * s["Innov"] + host
    own = min(1, (compute + s["Lab"] / 2 + s["Innov"] / 2) / G["ownDiv"])
    rentout = G["rentShare"] * vc * (1 - own)
    P = vc + cap - rentout
    res = (s["Chip"] + compute + min(10, s["Innov"])) / 3 - 2 * s["Hosted"] - min(3, interest)
    return dict(P=P, VC=vc, Cap=cap, RentOut=rentout, LabRent=labrent, HostRent=host, Res=res, F=F,
                Lab=s["Lab"], Adopt=s["Adopt"], Talent=s["Talent"], Innov=s["Innov"], compute=compute,
                interest=interest, Chip=s["Chip"], Conf=s["Conf"])


def plan(event, borrow, target, spend):
    return dict(event=list(event), borrow=[borrow] * 9, target=[target] * 9, spend=[spend] * 9)


DEFAULT = {
    "India": plan("AAABBAAAA", 0, "Adoption", [0.8, 0.4, 0.6, 0.5, 0]),
    "US": plan("AAAABABAA", 0, "Infrastructure", [0.5, 0.2, 0, 0, 0.2]),
    "UAE": plan("AAABAAAAA", 0, "Infrastructure", [3.5, 1.5, 1.5, 1.5, 1.5]),
}

if __name__ == "__main__":
    def show(res, label):
        print(f"\n== {label}")
        for n, r in res.items():
            h = r["hist"]
            print(f"{n:6} score {r['score']:6.1f} goal {r['goal']!s:5} P0 {h[0]['P']:.2f} P9 {h[-1]['P']:.2f} "
                  f"adopt {h[-1]['Adopt']:.2f} compute {h[-1]['compute']:.1f} lab {h[-1]['Lab']:.1f}/F{h[-1]['F']} "
                  f"innov {h[-1]['Innov']:.1f} talent {h[-1]['Talent']:.1f} res {h[-1]['Res']:.1f} "
                  f"budget t1 {h[1]['budget']:.2f} pv {h[1]['pv']:.1f} int9 {h[-1]['interest']:.2f}")
    base = run_all(DEFAULT)
    show(base, "Default bot plans")
    for n in ["India", "US", "UAE"]:
        print(n, [f"{h['P']:.2f}" for h in base[n]["hist"]], [h.get("weakest", "-") for h in base[n]["hist"]])
