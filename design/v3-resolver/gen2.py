import json, model2 as m

SRC_F = "Factor sheet score x2 (29 Nov 2026)"
J = "Design judgement [ASM]"
crow = [
    ("d", [0.40, 0.15, 0.75], "Direct-control share: part of the national pool the government places itself", "Factor sheet, judgement [ASM]"),
    ("N", [8, 16, 14], "National investment pool per year (points)", "2 x (private + state capital scores), factor sheet"),
    ("eff", ["=1-0.25*B3", "=1-0.25*C3", "=1-0.25*D3"], "Efficiency of state money (falls as the state directs more)", J),
    ("pInfra", [.30, .20, .40], "Private preference: infrastructure", J),
    ("pRD", [.10, .30, .10], "Private preference: R&D bets", J),
    ("pTal", [.05, .05, .10], "Private preference: talent", J),
    ("pAdopt", [.40, .10, .20], "Private preference: adoption", J),
    ("pLab", [.10, .30, .10], "Private preference: frontier lab", J),
    ("pHedge", [.05, .05, .10], "Private preference: energy security", J),
    ("Power0", [2, 10, 10], "Starting power (0-10)", SRC_F),
    ("Grid0", [6, 4, 10], "Starting grid hook-up speed (0-10)", SRC_F),
    ("Water0", [2, 6, 2], "Starting water headroom (0-10)", SRC_F),
    ("DC0", [6, 10, 4], "Starting data centre base (0-10)", SRC_F),
    ("Chip0", [4, 9, 3], "Starting access to advanced chips (0-10)", "Factor sheet plus export-control position [ASM]"),
    ("cPower", [1.5, 2.0, 1.5], "Points to raise power by 1 (times the energy cost multiplier)", J),
    ("cGrid", [1.5, 3.0, 1.0], "Points to raise grid by 1 (times the energy cost multiplier)", J),
    ("cWater", [2.5, 2.0, 2.0], "Points to raise water by 1", J),
    ("cDC", [1.0, 1.2, 1.0], "Points to raise data centres by 1", J),
    ("Talent0", [5, 10, 5], "Starting talent at home (0-10)", "Factor sheet: average of talent pool and pull, x2"),
    ("TalCap", [10, 10, 6], "Most talent the country can hold", J),
    ("leak0", [0.10, 0.0, 0.025], "Share of talent leaving each year before retention spending", "(5 - talent pull score)/40, factor sheet"),
    ("Innov0", [3, 8, 2], "Starting innovation stock", J),
    ("Lab0", [4, 10, 4], "Starting frontier lab level (frontier starts at 10)", "Factor sheet frontier-lab score x2"),
    ("Adopt0", [0.157, 0.283, 0.64], "Starting AI adoption (share of working-age adults)", "Microsoft AI Diffusion Report 2025 H2"),
    ("Debt0", [6, 24, 1], "Starting debt (points)", "Scaled from IMF 2024 debt ratios [ASM]"),
    ("Rate0", [0.07, 0.04, 0.03], "Starting interest rate", "Approximate sovereign yields [ASM]"),
    ("E", [8, 10, 3], "Economy scale for value created", J),
    ("importDep", [0.6, 0.1, 0.0], "Exposure to imported energy", "Net energy import position [ASM]"),
    ("exportGain", [0.0, 0.0, 0.3], "Windfall from high energy prices (exporters)", J),
    ("H0", [3, 7, 8], "Starting energy security (domestic and nuclear supply, 0-10)", J),
    ("Par", [161.4, 113.3, 226.8], "Bot-plan score when all three play the default plan", "model2.py default run, 29 Nov 2026"),
    ("Goal", ["Adoption of 45% or more and talent of 5 or more at the end",
              "Lab at or above the frontier, and interest of 1.6 or less, at the end",
              "Hosting rent of 1.0 or more at the end"], "Country goal (worth 25 points)", "Design choice"),
]
glob_desc = {
    "F0": "Frontier level in turn 1", "Fstep": "Frontier rises this much each year", "labDecay": "Share of lab level kept each year",
    "labCap": "Talent and compute needed for full lab progress", "labCoef": "Lab progress per point spent", "rentBase": "Lab rent at the frontier",
    "rentStep": "Extra rent per point above the frontier", "rentMax": "Most rent a lab can earn", "upkeep": "Compute burn per lab point",
    "g0": "Base innovation growth", "Imax": "Innovation ceiling", "rdCoef": "Innovation per point spent", "rdPower": "Diminishing returns on R&D money",
    "adoptRate": "Speed of adoption spreading by itself", "adoptCoef": "Adoption gained per point spent", "accBase": "Adoption access on rented compute",
    "accC": "Extra access per point of home compute", "hostBonus": "Extra access from hosting a foreign model", "talCoef": "Talent gained per point spent",
    "retain": "Leak cut per point of talent spending", "vcBase": "Value from AI use with no home compute", "vcC": "Extra value per point of home compute",
    "ownDiv": "Stack size for the share you own", "rentShare": "Share of AI value paid abroad when you own nothing", "innovRent": "Rent per point of innovation",
    "hostCoef": "Rent per point of spare compute hosted", "demandCoef": "Home compute demand per unit of adoption x scale", "incCost": "Cost of an incentive",
    "drift": "Investor confidence recovery each year", "reversal": "Confidence lost when the incentive target changes", "tilt": "Share of private money an incentive redirects",
    "rowE0": "Rest-of-world energy demand, incl. China (turn 0)", "rowEstep": "Rest-of-world demand growth per year", "rowMult": "Scenario knob: multiply rest-of-world demand (1 = base, 1.5 = China energy splurge)",
    "supE0": "World energy equipment and fuel supply (turn 0)", "supEstep": "Supply growth per year", "aiEnergy": "Energy demand per unit of adoption x scale",
    "mCoef": "How much world pressure raises power and grid build costs for importers", "fuelCoef": "Fuel bill per unit of pressure above 1",
    "erosion": "Power lost per unit of pressure above 1 (importers)", "hedgeCoef": "Energy security gained per point spent (arrives 2 years later)",
    "hedgePower": "Power added per point of energy security gained", "hedgeDemand": "Share of energy security spending that draws on the world market",
    "poach": "Extra talent leak per point other countries spend on talent", "crisisThr": "Debt stress (interest plus fuel over base budget) that counts towards a crisis",
    "crisisCut": "Base budget kept during a fiscal crisis", "crisisConf": "Confidence lost each crisis year", "flightThr": "Compute below this makes investors pull back",
    "flightFrom": "First year investor flight can happen", "flightMult": "Private money kept during investor flight",
    "taiwanSize": "Chip access lost in the Taiwan Strait blockade", "taiwanTurn": "Year of the Taiwan Strait blockade",
}
ORDER = ["F0", "Fstep", "labDecay", "labCap", "labCoef", "rentBase", "rentStep", "rentMax", "upkeep", "g0", "Imax", "rdCoef", "rdPower",
         "adoptRate", "adoptCoef", "accBase", "accC", "hostBonus", "talCoef", "retain", "vcBase", "vcC", "ownDiv", "rentShare", "innovRent",
         "hostCoef", "demandCoef", "incCost", "drift", "reversal", "tilt", "rowE0", "rowEstep", "rowMult", "supE0", "supEstep", "aiEnergy",
         "mCoef", "fuelCoef", "erosion", "hedgeCoef", "hedgePower", "hedgeDemand", "poach", "crisisThr", "crisisCut", "crisisConf",
         "flightThr", "flightFrom", "flightMult", "taiwanSize", "taiwanTurn"]
Gv = dict(m.G); Gv["rowMult"] = 1.0

setup = [["CHOKEPOINT setup: country hands and game rules", None, None, None, None, None],
         ["Code", "India", "US", "UAE", "What it is", "Source"]]
CROW = {}
for code, vals, what, src in crow:
    CROW[code] = len(setup) + 1
    setup.append([code] + vals + [what, src])
setup += [[None] * 6, ["Global rules", "Value", None, None, "What it is", "Source"]]
GROW = {}
for code in ORDER:
    GROW[code] = len(setup) + 1
    setup.append([code, Gv[code], None, None, glob_desc[code], "model2.py [ASM]" if code != "rowMult" else "Scenario input"])
OFF = 106  # Setup row r -> country tab row r + OFF


def S(c): return f"Setup!$B${GROW[c]}"
def K(c): return f"$B${CROW[c] + OFF}"


# Shocks tab
shocks = [["Key", "Country", "Turn", "Shock", "Warning shown the year before", "Metric", "Hits if", "Threshold",
           "Effect 1", "Size", "Effect 2", "Size", "Effect 3", "Size"]]
for cty in ["India", "US", "UAE"]:
    for t, (name, warn, metric, comp, thr, effs) in sorted(m.SHOCKS[cty].items()):
        r = len(shocks) + 1
        row = [f'=B{r}&"-"&C{r}', cty, t, name, warn, metric, comp, thr]
        effs = list(effs) + [(None, None)] * (3 - len(effs))
        for v, s in effs:
            row += [v, s]
        shocks.append(row)

rows = {}
def put(r, a, b=None, c=None): rows[r] = [a, b, c]

put(1, "Country", "India", f'="Goal: "&{K("Goal")}')
put(2, "Turn", 0, "=B2+1")
put(3, "Year", "=2026+B2", "=2026+C2")
put(4, "Event key", None, '=$B$1&"-"&C$2')
put(5, "This year's event", "Start", '=IFERROR(VLOOKUP(C$4,Events!$A:$N,4,FALSE),"")')
put(6, "Option A", None, '=IFERROR(VLOOKUP(C$4,Events!$A:$N,5,FALSE),"")')
put(7, "Option B", None, '=IFERROR(VLOOKUP(C$4,Events!$A:$N,6,FALSE),"")')
put(8, "Your choice (A or B)")
put(9, "Your decisions this year (points)")
for r, lab in zip(range(10, 18), ["Borrow (adds debt and interest)", "Incentive target (steers private money)", "Infrastructure",
                                   "R&D bets", "Talent", "Adoption", "Frontier lab", "Energy security"]):
    put(r, lab)
put(18, "Budget you can spend", None, "=C55")
put(19, "Budget check", None, '=IF(C56<=C55+0.0001,"OK: "&TEXT(C55-C56,"0.0")&" left","Over by "&TEXT(C56-C55,"0.0")&": spending scaled to "&TEXT(C57,"0%"))')
put(20, "What happened")
put(21, "Result", None, '="Compute "&TEXT(C85,"0.0")&" (weakest: "&IF(C84<=MIN(C80:C83),"chip access",C79)&"). Adoption "&TEXT(C98,"0%")&". World energy pressure "&TEXT(C49,"0.00")&". Prosperity "&TEXT(C104,"0.00")&" ("&TEXT(C104-B104,"+0.00;-0.00")&")"')
put(22, "Where prosperity came from", None, '="AI use "&TEXT(C99-B99,"+0.00;-0.00")&" | what you own "&TEXT(C101-B101,"+0.00;-0.00")&" | rent paid abroad "&TEXT(B103-C103,"+0.00;-0.00")&" | fuel bill "&TEXT(-C50,"+0.00;-0.00")')
put(23, "Shock this year", None, '=IF(C43="","No shock this year.",C43&IF(C45,": it hit you.",": you were ready, so it missed."))')
put(24, "Warning", None,
    f'=IF(C52,"Fiscal crisis: austerity halves your base budget. Cut borrowing and interest to recover.",'
    f'IF(C58<1,"Investors pulled back because compute was below "&TEXT({S("flightThr")},"0.0")&": private money cut by 30%.",'
    f'IF(C51>{S("crisisThr")},"Debt stress is "&TEXT(C51,"0%")&" of your base budget. Two years above "&TEXT({S("crisisThr")},"0%")&" triggers austerity.",'
    f'IF(C56>C55+0.0001,"You overspent, so every line was scaled down.",'
    f'IF(AND(C16>0,C94<C93),"Your lab is behind the frontier ("&TEXT(C94,"0.0")&" vs "&TEXT(C93,"0.0")&"), so it earns almost nothing.",'
    f'IF(C87>=0.03,TEXT(C87,"0%")&" of your talent left this year.",'
    f'IF(C50>0.3,"Fuel imports cost "&TEXT(C50,"0.0")&" this year. Energy security cuts this.","No warnings.")))))))')
put(25, "Forecast for next year", None, '=IFERROR(VLOOKUP($B$1&"-"&(C$2+1),Shocks!$A:$E,5,FALSE),"No shock forecast for next year.")')
put(26, "Prosperity", "=B104", "=C104")
put(28, "Engine (do not edit)")
codes = ["Cash", "Chip", "Conf", "Rate", "Talent", "Boost", "Host", "Water", "Grid", "DC", "Adopt", "Lab", "Innov", "Power"]
V = "VLOOKUP(C$4,Events!$A:$N,{},FALSE)"
W = "VLOOKUP(C$4,Shocks!$A:$N,{},FALSE)"
r = 29
put(r, codes[0], None,
    f'=IF(C$8="A",IF({V.format(7)}=$A{r},N({V.format(8)}),0)+IF({V.format(9)}=$A{r},N({V.format(10)}),0),'
    f'IF(C$8="B",IF({V.format(11)}=$A{r},N({V.format(12)}),0)+IF({V.format(13)}=$A{r},N({V.format(14)}),0),0))'
    f'+IF(C$45,IF({W.format(9)}=$A{r},N({W.format(10)}),0)+IF({W.format(11)}=$A{r},N({W.format(12)}),0)+IF({W.format(13)}=$A{r},N({W.format(14)}),0),0)'
    f'+IF(AND($A{r}="Chip",C$2={S("taiwanTurn")}),{S("taiwanSize")}*MIN(1,B$92/30),0)')
for i, code in enumerate(codes[1:], start=30):
    put(i, code)
put(43, "Shock this year", None, '=IFERROR(VLOOKUP(C$4,Shocks!$A:$N,4,FALSE),"")')
put(44, "Shock metric at start of year", None,
    '=IF(C43="","",CHOOSE(MATCH(VLOOKUP(C$4,Shocks!$A:$N,6,FALSE),{"Power","Talent","Interest","Grid","Water","Innov","Always"},0),B80,B88,B48,B81,B82,B92,0))')
put(45, "Shock hits?", None, '=IF(C43="",FALSE,IF(VLOOKUP(C$4,Shocks!$A:$N,7,FALSE)="<",C44<VLOOKUP(C$4,Shocks!$A:$N,8,FALSE),C44>VLOOKUP(C$4,Shocks!$A:$N,8,FALSE)))')
put(46, "Interest rate", f"={K('Rate0')}", "=B46+C32")
put(47, "Debt", f"={K('Debt0')}", "=B47+C10")
put(48, "Interest paid", "=B47*B46", "=C47*C46")
put(49, "World energy pressure", None, "=INDEX(Scoreboard!$C$13:$K$13,C$2)")
put(50, "Fuel bill", None, f"={S('fuelCoef')}*{K('N')}*MAX(0,C49-1)*({K('importDep')}*(1-B72/10)-{K('exportGain')})")
put(51, "Debt stress", 0, f"=(C48+MAX(0,C50))/({K('d')}*{K('N')})")
put(52, "Fiscal crisis active", None, f"=AND(N(B51)>{S('crisisThr')},N(A51)>{S('crisisThr')})")
put(53, "Investor confidence", 1, f"=MIN(1.2,MAX(0.5,B53+{S('drift')}-IF(AND(C$2>1,C11<>B11),{S('reversal')},0)+C31-IF(C52,{S('crisisConf')},0)))")
put(54, "Incentive cost", None, f'=IF(OR(C11="None",C11=""),0,{S("incCost")})')
put(55, "Budget available", None, f"={K('d')}*{K('N')}*IF(C52,{S('crisisCut')},1)+C10-C48-C50+C29-C54")
put(56, "Spent", None, "=SUM(C12:C17)")
put(57, "Spend scale", None, "=IF(C56<=0,1,MIN(1,MAX(0,C55)/C56))")
put(58, "Investor flight multiplier", None, f"=IF(AND(C$2>={S('flightFrom')},B85<{S('flightThr')}),{S('flightMult')},1)")
put(59, "Private money", None, f"=(1-{K('d')})*{K('N')}*C53*C58")
put(60, "Private to row 12", None, f'=C$59*IF(OR(C$11="None",C$11=""),$B{CROW["pInfra"]+OFF},(1-{S("tilt")})*$B{CROW["pInfra"]+OFF}+{S("tilt")}*(C$11=$A12))')
for i in range(1, 6):
    put(60 + i, f"Private to row {12+i}")
put(66, "Effective spend row 12", None, f"=C12*C$57*{K('eff')}+C60")
for i in range(1, 6):
    put(66 + i, f"Effective spend row {12+i}")
put(72, "Energy security", f"={K('H0')}", f"=MIN(10,B72+{S('hedgeCoef')}*N(A71))")
put(73, "Energy cost multiplier", None, f"=1+MAX(0,C49-1)*{S('mCoef')}*{K('importDep')}*(1-C72/10)")
put(74, "Power lost to energy shortages", None, f"=MAX(0,C49-1)*{K('importDep')}*(1-C72/10)*{S('erosion')}")
put(75, "Power before build", None, f"=B80+C42-C74+{S('hedgePower')}*(C72-B72)")
put(76, "Grid before build", None, "=B81+C37")
put(77, "Water before build", None, "=B82+C36")
put(78, "Data centres before build", None, "=B83+C38")
put(79, "Weakest physical link", None, '=CHOOSE(MATCH(MIN(C75:C78),C75:C78,0),"Power","Grid","Water","Data centres")')
put(80, "Power", f"={K('Power0')}", f'=MIN(10,MAX(0,C75+IF(C$79="Power",C$66/({K("cPower")}*C$73),0)))')
put(81, "Grid", f"={K('Grid0')}", f'=MIN(10,MAX(0,C76+IF(C$79="Grid",C$66/({K("cGrid")}*C$73),0)))')
put(82, "Water", f"={K('Water0')}", f'=MIN(10,MAX(0,C77+IF(C$79="Water",C$66/{K("cWater")},0)))')
put(83, "Data centres", f"={K('DC0')}", f'=MIN(10,MAX(0,C78+IF(C$79="Data centres",C$66/{K("cDC")},0)))')
put(84, "Chip access", f"={K('Chip0')}", "=MIN(10,MAX(0,B84+C30))")
put(85, "Compute (weakest link)", "=MIN(B80:B84)", "=MIN(C80:C84)")
put(86, "Power build this year", None, '=IF(C79="Power",C66,0)')
put(87, "Talent leak rate", None, f"=MAX(0,{K('leak0')}-{S('retain')}*C68)+{S('poach')}*(INDEX(Scoreboard!$C$14:$K$14,C$2)-C68)")
put(88, "Talent", f"={K('Talent0')}", f"=MIN({K('TalCap')},MAX(0,B88*(1-C87)+{S('talCoef')}*C68+C33))")
put(89, "Countries doubling down", None, "=INDEX(Scoreboard!$C$12:$K$12,C$2)")
put(90, "Boost added", None, "=C34/C89")
put(91, "Boost active", None, "=SUM(A90:C90)")
put(92, "Innovation", f"={K('Innov0')}",
    f"=B92+B92*({S('g0')}+C91)*MIN(1,C88/8)*(1-B92/{S('Imax')})+{S('rdCoef')}*POWER(MAX(0,C67),{S('rdPower')})*MIN(1,C88/10)+C41")
put(93, "Frontier level", f"={S('F0')}+{S('Fstep')}*(B$2-1)", f"={S('F0')}+{S('Fstep')}*(C$2-1)")
put(94, "Frontier lab", f"={K('Lab0')}", f"=B94*{S('labDecay')}+{S('labCoef')}*C70*MIN(1,C88/{S('labCap')},C85/{S('labCap')})+C40")
lr = lambda c: f"=IF({c}94>={c}93,MIN({S('rentMax')},{S('rentBase')}+{S('rentStep')}*({c}94-{c}93)),0.05*{c}94)"
put(95, "Lab rent", lr("B"), lr("C"))
put(96, "Foreign model hosted", 0, "=MIN(1,B96+C35)")
acc = lambda c: f"={S('accBase')}+{S('accC')}*{c}85+{S('hostBonus')}*{c}96"
put(97, "Adoption access", acc("B"), acc("C"))
put(98, "Adoption", f"={K('Adopt0')}", f"=MIN(0.95,B98+{S('adoptRate')}*C97*B98*(1-B98)+{S('adoptCoef')}*C69+C39)")
gen = {
    99: ("Value created (AI use)", lambda c: f"={K('E')}*{c}98*({S('vcBase')}+{S('vcC')}*{c}85)"),
    100: ("Hosting rent", lambda c: f"={S('hostCoef')}*MAX(0,{c}85-{S('demandCoef')}*{K('E')}*{c}98)"),
    101: ("Value captured (what you own)", lambda c: f"={c}95-{S('upkeep')}*{c}94+{S('innovRent')}*{c}92+{c}100"),
    102: ("Share of the stack you own", lambda c: f"=MIN(1,({c}85+{c}94/2+{c}92/2)/{S('ownDiv')})"),
    103: ("Rent paid abroad", lambda c: f"={S('rentShare')}*{c}99*(1-{c}102)"),
    104: ("Prosperity", lambda c: f"={c}99+{c}101-{c}103"),
    105: ("Resilience", lambda c: f"=({c}84+{c}85+MIN(10,{c}92))/3-2*{c}96-MIN(3,{c}48)"),
}
for rr, (lab, fn) in gen.items():
    put(rr, lab, fn("B"), fn("C"))
put(106, "Energy demand (sets next year's world pressure)", f"={S('aiEnergy')}*{K('E')}*B98", f"={S('aiEnergy')}*{K('E')}*C98+C86+{S('hedgeDemand')}*C71")
put(108, "Country constants (from Setup)")
for code, rr in CROW.items():
    put(rr + OFF, code, "=INDEX(Setup!$B3:$D3,MATCH($B$1,Setup!$B$2:$D$2,0))" if code == "d" else None)
grid = [rows.get(i, [None, None, None]) for i in range(1, max(rows) + 1)]


def inputs(name):
    p = m.DEFAULT[name]
    out = [list(p["event"]), [None] * 9, p["borrow"], p["target"]]
    for i in range(6):
        out.append([p["spend"][t][i] for t in range(9)])
    return out


json.dump(dict(setup=setup, shocks=shocks, grid=grid, inputs={n: inputs(n) for n in m.DEFAULT}, GROW=GROW, CROW=CROW),
          open("payload3.json", "w"))
print(len(setup), len(shocks), len(grid), GROW["rowMult"], CROW["Goal"] + OFF)
