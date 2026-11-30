# CHOKEPOINT v3: breakthrough timeline (research for v3.2)

Status: research note, 29 Nov 2026. In the game since v3.2 Step 2 (30 Nov 2026): see `v3/research.js` and the rules in [V3_TURN_RESOLVER.md](V3_TURN_RESOLVER.md). Game years run 2027 (year 1) to 2035 (year 9).

**How to read this.** Each domain has five things:
- a real-world anchor
- the game year when it lands
- its impact curve
- who gains and who pays
- how investment changes it

**Timing rule (Rahul, 29 Nov 2026).** Release dates follow how likely each thing is, not chance. Countries that invest in a research track can pull its breakthrough forward by up to a year. Countries that invested own the IP and earn royalties. Everyone else has four options:
- **License it:** pay a royalty.
- **Copy it, generics style:** cheaper, but angers the patent owners.
- **Co-develop it:** shared cost, shared IP.
- **Skip it.**

Scaling a breakthrough into products needs manufacturing. A deal with China is usually the fast route; the slow routes are your own factories or an allied partner.

## Domains

### 1. AI agents
- **Anchor:** METR measured AI task length doubling about every 7 months from 2019 to 2025. Since 2023 the doubling has been faster: about 131 days on their 2026 task suite [SRC 1, 2].
- **Lands:** from 2027, continuously. An "agent wave" card in year 1.
- **Curve:** logistic adoption (S-curve). Value goes to whoever uses AI, not to whoever invents it.
- **Who gains:** countries with high adoption and enough compute. Labs gain only if they stay at the frontier.

### 2. Cyber attacks
- **Anchor:** CrowdStrike's 2026 report counted an 89% year-on-year rise in attacks by AI-enabled adversaries. The average time from first access to moving through a network fell to 29 minutes [SRC 3].
- **Lands:** 2028 first wave; a second wave after the quantum year.
- **Curve:** spiky shocks that repeat, worst for high adoption with low security.
- **Who pays:** heavy AI adopters that skipped the security track. The security track can be bought as a service, at a cost.

### 3. Quantum computing
- **Anchor:** estimates for a code-breaking quantum computer moved from about 2035 to about 2029 [SRC 4, 5]. IBM targets 200 logical qubits by 2029 [SRC 6]. Forrester expects practical quantum use by 2030 [SRC 7].
- **Lands:**
  - 2030: a code-breaking scare. Countries without post-quantum migration take a cyber hit.
  - From 2031: quantum speeds up materials and drug research.
- **Curve:** hockey stick, flat and then sudden.
- **Who gains:** countries with strong R&D and access to quantum machines. It changes both AI and cyber.

### 4. Nuclear small modular reactors (SMRs)
- **Anchor:**
  - China's Linglong One is the leading candidate, but the IAEA still listed it as under construction in May 2026 [SRC 8].
  - The West's first grid-scale SMR at Darlington, Canada will miss its October 2030 target [SRC 9].
- **Lands:**
  - 2027: China's SMR headline.
  - From 2029: China offers SMR exports, with strings.
  - 2031: the first Western SMR, late.
  - 2033 to 2035: fleet effects.
- **Curve:** slow, then steady build-out.
- **Who gains:** energy importers that commit early.
- **Pushback:** local protests delay a build by a year when public confidence is low. Selling the safety case costs money.

### 5. Fusion
- **Anchor:**
  - CFS expects its SPARC reactor to produce more energy than it uses in 2027 [SRC 10].
  - Helion has a contract to supply Microsoft with 50 MW from 2028 [SRC 11].
  - The first 400 MW commercial plant is targeted for the early 2030s [SRC 10].
- **Lands:**
  - 2028: science headlines with no effect on power.
  - Commercial fusion stays just outside the 2035 window unless an investor goes all in.
- **Curve:** a step that arrives after the game ends. It is the long-shot trap.

### 6. Water purification and desalination
- **Anchor:**
  - The IEA says over 70% of India's population lives in highly water-stressed areas [SRC 12].
  - About 70% of Gulf desalination uses energy-hungry, fossil-fuelled evaporation [SRC 13].
  - Chinese researchers reported solar desalination that could make seawater cheaper than bottled water [SRC 14].
  - Data-centre waste heat is being piloted for desalination [SRC 15].
- **Lands:**
  - Boring until a shortage. A water crisis below the threshold causes political upheaval.
  - 2032: a cheap-desalination breakthrough, if anyone funds the water track.
- **Curve:** hockey stick after a crisis.
- **Who gains:** the Gulf and India most, if they invest before the shortage.

### 7. Drug and protein discovery
- **Anchor:**
  - Insilico's AI-discovered drug rentosertib entered Phase III in 2026 [SRC 16].
  - The company expects three to four years from Phase III to approval under favourable conditions [SRC 17].
  - Its own timeline puts approval around 2030 [SRC 18].
- **Lands:** first AI-drug approval in 2030, then short research cycles that compound.
- **Who gains:** R&D-heavy, ageing economies (the EU, China, the US).
- **Piggyback:** India's generics route, which is cheap but causes friction with US and EU drug makers.

### 8. Biological computing
- **Anchor:**
  - Singapore's prototype rack holds about 16 million living human neurons across 20 units [SRC 19].
  - It draws about 800 to 1,000 W [SRC 20].
  - Independent reporting notes the launch gave no energy-efficiency figures [SRC 20].
- **Lands:** a wildcard in 2033.
- **Impact:** small, low-power compute for countries with biotech and data centres. Plenty of headlines on ethics.
- **Curve:** hype, then a niche.

### 9. Cold-climate data centres and energy grabs (US bot cards)
- **Greenland:**
  - The US, Denmark and Greenland signed a security agreement in September 2026 [SRC 21].
  - A US developer plans a 300 MW Greenland data centre by mid-2027 [SRC 22].
  - Experts note infrastructure limits [SRC 23].
- **Venezuela:**
  - Exports were about 1.08 million barrels a day in October 2026 [SRC 24].
  - About half goes to US refineries [SRC 25].
- **In game:** US bot cards that cut US cooling costs and slightly ease world energy pressure. Satire hits every side.

## Sources
1. METR, Time Horizon 1.1 (29 Jan 2026): https://metr.org/blog/2026-1-29-time-horizon-1-1
2. METR, Measuring AI ability to complete long tasks (Mar 2025): https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/
3. MeriTalk on the CrowdStrike 2026 Global Threat Report: https://www.meritalk.com/?p=205349
4. SandboxAQ, Q-Day moved closer (Apr 2026): https://www.sandboxaq.com/post/q-day-moved-closer-pqc-migration-timelines-just-shifted-left
5. PostQuantum on Aaronson's warning (Apr 2026): https://postquantum.com/security-pqc/aaronson-quantum-warning-nas/
6. PostQuantum, Q-Day revisited: https://postquantum.com/post-quantum/q-day-y2q-rsa-broken-2030/
7. Forrester, practical quantum computing by 2030: https://www.forrester.com/blogs/practical-quantum-computing-by-2030-is-likely-and-so-is-q-day
8. Linglong One status: https://igrownews.com/small-modular-reactors-2026-cost/
9. World Nuclear News, OPG to revise Darlington timeline: https://www.world-nuclear-news.org/articles/opg-to-revise-timeline-and-cost-of-first-smr-unit
10. Utility Dive on CFS and Helion: https://utilitydive.com/news/is-nuclear-fusion-for-real-this-time-these-utilities-think-so/761079
11. Data Center Frontier on fusion deals: https://datacenterfrontier.com/energy/article/55320138/fusion-energy-moves-toward-reality-strategic-investments-by-cfs-google-and-eni-signal-commercial-readiness
12. IEA, Wired for water: https://iea.org/commentaries/wired-for-water-how-electrification-is-transforming-desalination
13. WEF on Gulf desalination: https://www.weforum.org/stories/business/technology-and-entrepreneurship-can-quench-our-parched-world/
14. Business Today on Chinese solar desalination (Jun 2026): https://www.businesstoday.in/science/story/just-sunlight-chinas-new-desalination-tech-could-make-seawater-cheaper-than-bottled-water-539834-2026-06-29
15. Interesting Engineering on data-centre heat desalination: https://interestingengineering.com/energy/200000-gallons-water-ai-data-center-heat
16. Insilico Phase III initiation (Jul 2026): https://insilico.com/news/xmjsn4l091
17. News-Medical, Phase III first patient: https://www.news-medical.net/news/20260910/Generative-AI-driven-drug-Rentosertib-enters-Phase-III-trial-for-idiopathic-pulmonary-fibrosis.aspx
18. Clinical Research News on the Phase III timeline: https://www.clinicalresearchnewsonline.com/news/2026/07/08/insilico-medicine-launches-phase-iii-trial-for-ai-developed-drug
19. GKToday on the Singapore biological data centre: https://www.gktoday.in/singapore-launches-biological-data-centre-with-living-neurons/
20. The Next Web on the Singapore biological data centre: https://thenextweb.com/news/singapore-biological-data-centre-cortical-labs-neurons
21. Broadband Breakfast on the US-Denmark-Greenland agreement (Sep 2026): https://broadbandbreakfast.com/u-s-secures-permanent-control-of-greenland-security-in-new-arctic-deal/
22. GreenMet Greenland data centre plan: https://www.letsdatascience.com/news/greenmet-plans-greenland-ai-data-center-c71790c3
23. The National on Greenland investment: https://www.thenationalnews.com/business/2026/09/13/trumps-tough-talk-accelerates-greenland-investment-push/
24. Holland & Knight Venezuela update (Nov 2026): https://www.hklaw.com/-/media/files/insights/publications/2026/11/venezuela-update/11_en_hk.pdf
25. Al Jazeera on Venezuela oil exports (Aug 2026): https://www.aljazeera.com/news/2026/8/19/venezuela-oil-exports-surge-with-us-refineries-taking-in-half-of-output
