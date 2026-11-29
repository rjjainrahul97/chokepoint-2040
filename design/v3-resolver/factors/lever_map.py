import csv

COLS = ["Factor", "Mobile or fixed", "Who moves it", "Player levers", "Speed (annual turns)",
        "Cost to player", "Feeds outcome", "Trap or failure mode", "Where it bites"]

ROWS = [
    ["Private AI capital", "Mobile", "Private, steered by player",
     "Incentives; credibility; a public signal that a bet is working",
     "1 in, 1 out", "Tax revenue foregone (Fiscal room)", "All builds",
     "Flees after a policy reversal or a better signal abroad", "Everyone except US"],
    ["State and sovereign capital", "Direct", "Player",
     "Public money; sovereign fund; borrowing", "Immediate",
     "Fiscal room; misallocation rises with direct-control share", "All builds",
     "Overbuilds: state money keeps flowing after the signal turns", "China, Gulf"],
    ["Talent pool", "Slow stock", "Player",
     "Education and research spend", "4+ (mostly beyond the game)", "Budget",
     "Raises Talent pull ceiling", "Spending here pays someone else if pull is weak", "India, Indonesia"],
    ["Talent pull", "Mobile", "Both",
     "Visas; research pay; a live frontier lab or hot field at home", "1 to 2",
     "Budget; Public Mood if immigration is contested", "Frontier labs, Adoption",
     "Talent follows the hottest field; crowding-in abroad drains you", "India, Japan, US (visa politics)"],
    ["Frontier labs", "Emergent", "Both",
     "Fund a national lab (direct) or attract private labs (incentives)", "2 to 3 to first model",
     "Very high, plus compute burn every turn", "Value captured",
     "Models lose value each turn; outside the top tier the rent is near zero", "All; worst for weak-pull countries"],
    ["Advanced chip fabs", "Slow stock", "Both",
     "Build a fab (needs Dutch tools licence); or buy access through deals", "4+ to build; 1 to buy",
     "Huge capex; or dependence", "Value captured, Resilience",
     "A half-built fab is pure cost; bought access can be cut by export controls", "All except Taiwan, US, Korea"],
    ["Manufacturing base", "Slow stock", "Both",
     "Industrial incentives; foreign investment deals", "3 to 4", "Budget",
     "Value created (AI in factories), Resilience",
     "Assembly without upstream inputs leaves the margin abroad", "India, Indonesia, Australia"],
    ["Power per person", "Fixed asset, buildable", "Both",
     "Build solar or gas (2), nuclear (6+); state utility or private producers", "2",
     "Capex; tariffs hit Public Mood", "Compute cap",
     "Data centres compete with households for power", "India, Indonesia"],
    ["Grid hook-up speed", "Rules", "Player",
     "Permit reform; transmission build", "1 to 2 for reform, 3+ for lines",
     "Public Mood (local opposition)", "Compute cap",
     "Plenty of generation, no way to connect it", "US, Germany, Japan, Korea"],
    ["Water headroom", "Fixed", "Player",
     "Desalination; cooling tech bet; siting", "2",
     "Power and money (desalination burns energy)", "Compute cap (as a cost, not a wall)",
     "Drought event raises data centre costs mid-game", "India, Gulf"],
    ["Land headroom", "Fixed", "Player",
     "Land acquisition reform; siting rules", "1 to 2 for rules", "Public Mood",
     "Build cost for data centres, fabs, solar",
     "Dense countries pay more for every build", "Korea, India, Japan"],
    ["Data centre base", "Built by mobile capital", "Mostly private",
     "Incentives; data residency rules; host-for-others deals", "1 to 2",
     "Low direct cost; needs power and grid", "Compute cap; hosting rent",
     "Hosting earns rent, not ownership; tenants leave if power is cheaper elsewhere", "Gulf, Brazil, Australia"],
    ["AI adoption", "Fixed base, grows", "Both",
     "Skills; public services; SME incentives; local or foreign model access", "1 to 3, S-curve",
     "Moderate budget", "Value created (main driver)",
     "Foreign models give speed but raise dependence and backlash", "Japan, Indonesia, India, China"],
    ["Fiscal room", "Resource meter", "Player",
     "Borrowing; spending; growth widens the tax base", "Every turn",
     "Interest rises with debt; maturities force refinancing", "Limits State capital",
     "Refinancing shock when rates jump", "US, Japan, France"],
]

OUTCOMES = [
    ["Compute capacity", "Weakest of Power, Grid, Water cost, Data centre base, Chip access", "", "", "", "", "", "", ""],
    ["Value created", "Adoption x compute access x economy size; compute can be rented from abroad", "", "", "", "", "", "", ""],
    ["Value captured", "Share of AI rent from layers you own: models, chips, cloud, upstream inputs", "", "", "", "", "", "", ""],
    ["Resilience", "1 minus exposure to a single foreign source for chips, models or power", "", "", "", "", "", "", ""],
    ["Score", "Prosperity (created + captured - rents paid abroad) + Resilience + country Goal", "", "", "", "", "", "", ""],
    ["Direct-control rule", "Player places d of the national investment pool; private actors place 1 - d by expected return", "", "", "", "", "", "", ""],
]

with open("chokepoint-lever-map.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(COLS)
    w.writerows(ROWS)
    w.writerow([])
    w.writerow(["Outcome rules", "Definition"] + [""] * 7)
    w.writerows(OUTCOMES)

print(len(ROWS), "factor rows")
