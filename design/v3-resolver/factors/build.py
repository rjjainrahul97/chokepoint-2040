"""Build the CHOKEPOINT country factor sheet.

Rule-based scores are computed from raw values with fixed thresholds.
Judgement scores are entered directly and flagged as ASM.
"""
import csv

# ---------- factor definitions ----------
# key, name, metric, thresholds (score 5..1 lower bounds, or None for judgement), higher_is_better, source
FACTORS = [
    ("cap_private", "Private AI capital", "Private AI investment 2024, USD bn",
     [50, 5, 2, 1], True, "Stanford AI Index 2025 (via Statista)"),
    ("cap_state", "State and sovereign capital", "Judgement: sovereign funds, state funds, public R&D muscle",
     None, True, "ASM: fund sizes from public reporting, to be sourced"),
    ("talent_pool", "Talent pool", "Judgement: share of elite AI researchers by undergrad origin",
     None, True, "Carnegie China / MacroPolo Global AI Talent Tracker"),
    ("talent_pull", "Talent pull", "Keeps and attracts talent: retention rate and net flow",
     None, True, "Carnegie China AI talent 2025 (US 89%, KR 77%, CN 69%, Europe 60% retention)"),
    ("frontier", "Frontier labs", "Notable AI models 2024 and named labs",
     None, True, "Stanford AI Index 2025 (US 40, China 15, Europe 3 notable models)"),
    ("adv_chips", "Advanced chip fabs", "Share of global <=16nm foundry capacity 2023, %",
     [30, 10, 5, 1], True, "TrendForce 2023 (TW 68, US 12, KR 11, CN 8)"),
    ("mfg", "Manufacturing base", "Share of global manufacturing value added 2024, %",
     [20, 5, 2, 1], True, "World Bank via Cargoson 2024"),
    ("power", "Power per person", "Electricity use per capita 2024, MWh",
     [12, 9, 6, 3], True, "Ember Global Electricity Review 2025; '~' values approximate"),
    ("grid_speed", "Grid hook-up speed", "Judgement: how fast a new large load gets connected",
     None, True, "ASM; US: Works in Progress (median 55 months by 2023)"),
    ("water", "Water headroom", "Inverse of baseline water stress",
     None, True, "WRI Aqueduct 4.0 categories; FAO SDG 6.4.2 where Aqueduct not found"),
    ("land", "Land headroom", "People per km2 (lower is better)",
     [30, 100, 200, 400], False, "World Bank population and land area; approximate"),
    ("dc_base", "Data centre base", "Operational data centre capacity, GW",
     None, True, "Cushman & Wakefield 2025; McKinsey 2025; sources disagree for China"),
    ("adoption", "AI adoption", "Working-age population using AI, H2 2025, %",
     [40, 30, 20, 15], True, "Microsoft AI Diffusion Report 2025 H2"),
    ("fiscal", "Fiscal room", "General government gross debt 2024, % of GDP (lower is better)",
     [40, 60, 90, 120], False, "IMF Fiscal Monitor 2025; '~' values approximate"),
]


def score(raw, thresholds, higher_is_better):
    if raw is None:
        return None
    t = thresholds
    if higher_is_better:
        for s, bound in zip([5, 4, 3, 2], t):
            if raw >= bound:
                return s
        return 1
    for s, bound in zip([5, 4, 3, 2], t):
        if raw < bound:
            return s
    return 1


# ---------- country data ----------
# For rule-based factors: (raw, display, confidence). For judgement factors: (score, note, confidence)
# confidence: V = verified this session, A = approximate, J = judgement (ASM)
C = {}

C["United States"] = dict(
    role="Player",
    cap_private=(109.08, "109.1", "V"), cap_state=(3, "CHIPS Act money, but fiscal limits", "J"),
    talent_pool=(5, "13% of elite researchers by origin; top work location", "V"),
    talent_pull=(5, "89% retention; net +2,145 researchers", "V"),
    frontier=(5, "40 notable models", "V"),
    adv_chips=(12, "12", "V"), mfg=(17.31, "17.3", "V"), power=(12.7, "12.7", "V"),
    grid_speed=(2, "Interconnection median 55 months by 2023; PJM up to 8 years", "V"),
    water=(3, "Medium-high nationally; Southwest extreme", "V"),
    land=(37, "~37", "A"), dc_base=(5, "~32 GW operational, largest by far", "V"),
    adoption=(28.3, "28.3", "V"), fiscal=(122, "122; interest exceeds defence", "V"),
    direct=0.15,
    binding="Grid hook-up speed; debt interest bill; relies on Taiwan for leading-edge fabs",
    strengths="Capital, talent, labs, land, power generation",
    path="Frontier Builder", clock="Interest bill grows every year",
    thesis="Leads frontier labs yet only mid-table on adoption",
)
C["China"] = dict(
    role="Player",
    cap_private=(9.29, "9.3", "V"), cap_state=(5, "State funds incl. USD 47.5bn chip fund", "V"),
    talent_pool=(5, "57% of elite researchers by origin", "V"),
    talent_pull=(3, "69% retention; net -1,729; 30:1 flow to US", "V"),
    frontier=(4, "15 notable models", "V"),
    adv_chips=(8, "8; under export controls", "V"), mfg=(27.71, "27.7", "V"), power=(7.1, "7.1", "V"),
    grid_speed=(5, "State builds grid fast; large headroom", "J"),
    water=(3, "Medium-high", "V"), land=(150, "~150", "A"),
    dc_base=(4, "5.5 to 20 GW; sources disagree", "A"),
    adoption=(16.3, "16.3; telemetry likely undercounts", "V"), fiscal=(88, "88", "V"),
    direct=0.70,
    binding="Leading-edge chips and tools under export controls; talent outflow to US",
    strengths="Manufacturing scale, state money, grid build speed, talent pool",
    path="Chain Owner; fast-follower on frontier", clock="Export controls tighten",
    thesis="Wins by scale and cost, not by owning the top model",
)
C["India"] = dict(
    role="Player",
    cap_private=(1.16, "1.16", "V"), cap_state=(2, "IndiaAI Mission; limited fiscal space", "J"),
    talent_pool=(4, "~12% of elite researchers by origin (2019)", "V"),
    talent_pull=(1, "Almost none of its elite researchers work in India", "V"),
    frontier=(2, "Sarvam and others; no top-tier lab", "J"),
    adv_chips=(0, "0; first fabs under construction", "A"), mfg=(2.91, "2.9", "V"), power=(1.4, "1.4", "V"),
    grid_speed=(3, "Headroom exists; distribution finances weak", "J"),
    water=(1, "Extremely high stress", "V"), land=(480, "~480", "A"),
    dc_base=(3, "1.6 GW, 5.1 GW incl. pipeline; data residency rules", "V"),
    adoption=(15.7, "15.7", "V"), fiscal=(82, "82", "V"),
    direct=0.40,
    binding="Keeping talent; power per person; water",
    strengths="Talent pool, home market size, data centre growth",
    path="Scale Adopter; domestic Infra Host", clock="Jobs for a young workforce",
    thesis="A frontier lab is a trap unless talent stays",
)
C["Germany"] = dict(
    role="Player",
    cap_private=(1.97, "1.97", "V"), cap_state=(3, "Public R&D strong; debt brake loosening", "J"),
    talent_pool=(3, "Europe retention 60%", "J"), talent_pull=(3, "Europe 60% retention", "V"),
    frontier=(2, "Europe 3 notable models in total", "V"),
    adv_chips=(0.5, "<1; mature fabs only", "A"), mfg=(4.93, "4.9", "V"), power=(6.0, "6.0", "V"),
    grid_speed=(1, "Grid congestion; high industrial prices", "J"),
    water=(3, "Medium-high", "V"), land=(238, "~238", "A"),
    dc_base=(3, "~2.7 GW", "A"), adoption=(28.6, "28.6", "V"), fiscal=(63, "~63", "A"),
    direct=0.25,
    binding="Power price and grid; thin venture capital",
    strengths="Engineering, manufacturing depth",
    path="Industrial Adopter; Rule-Setter with France", clock="Energy costs",
    thesis="AI value comes from factories, not chatbots",
)
C["France"] = dict(
    role="Player",
    cap_private=(2.62, "2.62", "V"), cap_state=(3, "State-backed AI push", "J"),
    talent_pool=(3, "Strong maths and AI schools", "J"), talent_pull=(3, "Europe 60% retention", "V"),
    frontier=(3, "Mistral", "J"),
    adv_chips=(0, "0", "A"), mfg=(1.77, "1.8", "V"), power=(6.7, "~6.7", "A"),
    grid_speed=(3, "Nuclear fleet; export surplus", "J"),
    water=(4, "FAO stress ~23%", "A"), land=(123, "~123", "A"),
    dc_base=(2, "~1 GW", "A"), adoption=(44.0, "44.0", "V"), fiscal=(113, "113", "V"),
    direct=0.40,
    binding="Fiscal room; no chip fabs; capital depth",
    strengths="Clean nuclear power, high adoption, one frontier lab",
    path="Infra Host (clean power) and Rule-Setter", clock="Deficit limits",
    thesis="High adoption without a big-tech base",
)
C["Saudi Arabia"] = dict(
    role="Player",
    cap_private=(0.5, "<0.9", "A"), cap_state=(5, "PIF; state AI company Humain", "J"),
    talent_pool=(1, "Small domestic pool", "J"), talent_pull=(2, "Must import", "J"),
    frontier=(1, "No frontier lab", "J"),
    adv_chips=(0, "0", "A"), mfg=(1.15, "1.2", "V"), power=(13.4, "13.4", "V"),
    grid_speed=(4, "State utility; fast approvals", "J"),
    water=(1, "Extremely high; desalination costs energy", "V"), land=(16, "~16", "A"),
    dc_base=(2, "Small, growing fast", "A"), adoption=(26.2, "26.2", "V"), fiscal=(29.9, "29.9", "V"),
    direct=0.70,
    binding="Talent; water; access to top chips needs US approval",
    strengths="Capital, cheap energy, land, fiscal room",
    path="Infra Host and Investor", clock="Oil revenue transition",
    thesis="Money buys data centres, not researchers",
)
C["United Arab Emirates"] = dict(
    role="Player",
    cap_private=(1.77, "1.77", "V"), cap_state=(5, "ADIA, Mubadala, MGX", "J"),
    talent_pool=(2, "MBZUAI; small population", "J"), talent_pull=(4, "Attracts expat talent", "J"),
    frontier=(2, "Falcon models, G42", "J"),
    adv_chips=(0, "0", "A"), mfg=(0.33, "0.3", "V"), power=(15.0, "~15", "A"),
    grid_speed=(5, "Fast state decisions", "J"),
    water=(1, "Extremely high; desalination", "V"), land=(140, "~140, mostly desert", "A"),
    dc_base=(2, "Small, growing fast", "A"), adoption=(64.0, "64.0 (world #1)", "V"), fiscal=(30, "~30", "A"),
    direct=0.75,
    binding="Small home market; depends on US chip approvals; water",
    strengths="Capital, decision speed, world-leading adoption",
    path="Scale Adopter, Infra Host, Investor", clock="Needs partners for scale",
    thesis="Number one in adoption without a top lab",
)
C["Japan"] = dict(
    role="Player",
    cap_private=(0.9, "<0.9", "A"), cap_state=(3, "Rapidus subsidies", "J"),
    talent_pool=(3, "Solid engineering base", "J"), talent_pull=(2, "Language and pay limit inflow", "J"),
    frontier=(2, "No top-tier lab", "J"),
    adv_chips=(0.5, "<1; Rapidus 2nm pilot", "A"), mfg=(5.15, "5.2", "V"), power=(7.6, "~7.6", "A"),
    grid_speed=(2, "Regional grid limits", "J"),
    water=(3, "FAO stress ~36%", "A"), land=(336, "~336", "A"),
    dc_base=(3, "1.9 GW", "V"), adoption=(19.1, "19.1", "V"), fiscal=(236, "236; mostly held at home", "V"),
    direct=0.30,
    binding="Slow adoption; fiscal load; talent inflow",
    strengths="Chip materials and equipment (not shown in fab share), manufacturing",
    path="Chain Owner (materials) and Industrial Adopter", clock="Ageing workforce",
    thesis="Has the tech, struggles to use it in time",
)
C["South Korea"] = dict(
    role="Player",
    cap_private=(1.33, "1.33", "V"), cap_state=(3, "Industrial policy for chips", "J"),
    talent_pool=(3, "KAIST #3 institution", "V"), talent_pull=(4, "77% retention, 2nd highest", "V"),
    frontier=(2, "LG, Naver models", "J"),
    adv_chips=(11, "11; leads memory", "V"), mfg=(2.47, "2.5", "V"), power=(11.0, "~11", "A"),
    grid_speed=(2, "Grid limits near Seoul", "J"),
    water=(3, "Medium-high", "V"), land=(527, "~527", "A"),
    dc_base=(2, "~1.3 GW", "A"), adoption=(30.7, "30.7", "V"), fiscal=(53, "~53", "A"),
    direct=0.35,
    binding="Land; grid near demand; power import dependence",
    strengths="Memory chips (HBM), talent retention",
    path="Chain Owner (memory)", clock="Demographics",
    thesis="Owns a chokepoint the frontier labs need",
)
C["Australia"] = dict(
    role="Player",
    cap_private=(0.5, "<0.9", "A"), cap_state=(2, "Modest public AI funding", "J"),
    talent_pool=(2, "Small", "J"), talent_pull=(3, "Immigration helps", "J"),
    frontier=(1, "No frontier lab", "J"),
    adv_chips=(0, "0", "A"), mfg=(0.57, "0.6", "V"), power=(9.6, "~9.6", "A"),
    grid_speed=(3, "Long transmission distances", "J"),
    water=(4, "Low national stress; drought risk", "A"), land=(3.5, "~3.5", "A"),
    dc_base=(3, "1.5 GW", "V"), adoption=(36.9, "36.9", "V"), fiscal=(51, "51", "V"),
    direct=0.25,
    binding="Ships raw minerals, processes little; small talent base",
    strengths="Land, sun, minerals, adoption, fiscal room",
    path="Infra Host; Chain Owner only if it processes", clock="Commodity cycle",
    thesis="Digs up the inputs, others keep the margin",
)
C["Indonesia"] = dict(
    role="Player",
    cap_private=(0.3, "<0.9", "A"), cap_state=(2, "Danantara sovereign fund", "J"),
    talent_pool=(2, "Large, young, early-stage", "J"), talent_pull=(1, "Low", "J"),
    frontier=(1, "No frontier lab", "J"),
    adv_chips=(0, "0", "A"), mfg=(1.58, "1.6", "V"), power=(1.3, "~1.3", "A"),
    grid_speed=(2, "Island grids; Java crowded", "J"),
    water=(3, "Medium-high", "V"), land=(148, "~148; Java ~1,100+", "A"),
    dc_base=(2, "Growing", "A"), adoption=(12.7, "12.7", "V"), fiscal=(40, "~40", "A"),
    direct=0.45,
    binding="Power per person; low adoption; land on Java",
    strengths="Young population, nickel, fiscal room",
    path="Scale Adopter; Chain Owner (nickel to batteries)", clock="Jobs",
    thesis="People and minerals, not labs",
)
C["Brazil"] = dict(
    role="Player",
    cap_private=(0.3, "<0.9", "A"), cap_state=(2, "BNDES; limited", "J"),
    talent_pool=(2, "Moderate", "J"), talent_pull=(1, "Low", "J"),
    frontier=(1, "No frontier lab", "J"),
    adv_chips=(0, "0", "A"), mfg=(1.60, "1.6", "V"), power=(3.1, "~3.1", "A"),
    grid_speed=(3, "Hydro-rich grid", "J"),
    water=(5, "Low stress", "A"), land=(25, "~25", "A"),
    dc_base=(2, "Growing", "A"), adoption=(17.1, "17.1", "V"), fiscal=(87, "87", "V"),
    direct=0.35,
    binding="High interest rates; capital; chips",
    strengths="Clean hydro power, water, land",
    path="Infra Host (clean power and water)", clock="Interest rates",
    thesis="Has what data centres need most, lacks the money",
)

NON_PLAYERS = [
    ("Taiwan", "Non-player chokepoint", "~68% of global <=16nm foundry capacity (2023, TrendForce)",
     "Sells, rations, or gets disrupted. Players negotiate access."),
    ("Netherlands", "Non-player chokepoint", "ASML is the only supplier of EUV lithography machines",
     "Export licences decide who can build leading-edge fabs."),
]

# ---------- build rows ----------
rows = []
for name, d in C.items():
    row = {"Country": name, "Role": d["role"]}
    weak = []
    for key, fname, metric, thr, hib, src in FACTORS:
        v, disp, conf = d[key]
        s = score(v, thr, hib) if thr else v
        row[f"{fname} (score)"] = s
        row[f"{fname} (value)"] = disp
        row[f"{fname} (conf)"] = conf
        weak.append((s, fname))
    row["Direct control share"] = d["direct"]
    row["Scores of 1"] = "; ".join(n for s, n in weak if s == 1) or "None"
    row["Binding constraint"] = d["binding"]
    row["Strengths"] = d["strengths"]
    row["Natural path"] = d["path"]
    row["Clock"] = d["clock"]
    row["Thesis angle"] = d["thesis"]
    rows.append(row)

out = "chokepoint-country-factors.csv"
with open(out, "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)

with open("chokepoint-factor-definitions.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["Factor", "Metric", "Scoring (5 to 1)", "Source"])
    for key, fname, metric, thr, hib, src in FACTORS:
        if thr:
            op = ">=" if hib else "<"
            rule = ", ".join(f"{s}: {op}{b}" for s, b in zip([5, 4, 3, 2], thr)) + ", 1: rest"
        else:
            rule = "Judgement, 1 to 5"
        w.writerow([fname, metric, rule, src])
    w.writerow(["Direct control share", "Share of AI and infrastructure spend the state steers directly", "0 to 1", "ASM judgement"])
    w.writerow([])
    w.writerow(["Confidence codes", "V = verified this session; A = approximate; J = judgement (ASM)", "", ""])
    w.writerow([])
    w.writerow(["Non-player chokepoints", "Fact", "Game role", ""])
    for n, r, fact, role in NON_PLAYERS:
        w.writerow([n, fact, role, ""])

# ---------- print check table ----------
short = ["PrvCap", "State", "TPool", "TPull", "Front", "Chips", "Mfg", "Power", "Grid", "Water", "Land", "DC", "Adopt", "Fisc"]
print(f"{'Country':22}" + "".join(f"{s:>7}" for s in short) + "  Direct")
for r in rows:
    vals = [r[f"{f[1]} (score)"] for f in FACTORS]
    print(f"{r['Country']:22}" + "".join(f"{v:>7}" for v in vals) + f"  {r['Direct control share']:.2f}")
print()
for r in rows:
    print(r["Country"], "->", r["Scores of 1"])
import json
json.dump({r["Country"]: [r[f"{f[1]} (score)"] for f in FACTORS] + [r["Direct control share"]] for r in rows},
          open("scores.json", "w"))
