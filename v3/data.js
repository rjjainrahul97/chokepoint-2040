// CHOKEPOINT v3.1 rules data. The JavaScript engine is the source of truth from v3.1.
// design/v3-resolver/model2.py describes the earlier three-country v3.0 rules.
// Numbers marked [ASM] are design judgement drawn from the 12-country factor sheet (design/v3-resolver/factors/).

export const COUNTRIES = ['India', 'UAE', 'EU', 'Indonesia', 'Australia', 'US', 'China'];
export const PLAYABLE = ['India', 'UAE', 'EU', 'Indonesia', 'Australia'];
export const BOT_ONLY = ['US', 'China'];
export const BUCKETS = ['Infrastructure', 'R&D bets', 'Talent', 'Adoption', 'Frontier lab', 'Energy security'];
export const LINKS = ['Power', 'Grid', 'Water', 'Data centres', 'Chips'];
export const LINK_KEYS = ['Power', 'Grid', 'Water', 'DC', 'Chip'];
export const TURNS = 9;
export const START_YEAR = 2027;

// cost: points of Infrastructure money per point of [power, grid, water, data centres, chips].
// Chips cost the least for the US and its close allies, the most under export controls.
// chipCap: the most chip points a country can buy in a year (export-licence quota).
export const C = {
  India: { red: 0.3, chipCap: 1.0, d: 0.40, N: 8, pref: [0.30, 0.10, 0.05, 0.40, 0.10, 0.05], Power0: 2, Grid0: 6, Water0: 2, DC0: 6, Chip0: 4,
    cost: [1.5, 1.5, 2.5, 1.0, 2.5], Talent0: 5, TalCap: 10, leak0: 0.10, Innov0: 3, Lab0: 4, Adopt0: 0.157,
    Debt0: 6, Rate0: 0.07, E: 8, importDep: 0.6, exportGain: 0.0, H0: 3 },
  UAE: { red: 0.05, chipCap: 1.0, d: 0.75, N: 14, pref: [0.40, 0.10, 0.10, 0.20, 0.10, 0.10], Power0: 10, Grid0: 10, Water0: 2, DC0: 4, Chip0: 3,
    cost: [1.5, 1.0, 2.0, 1.0, 2.0], Talent0: 5, TalCap: 6, leak0: 0.025, Innov0: 2, Lab0: 4, Adopt0: 0.64,
    Debt0: 1, Rate0: 0.03, E: 3, importDep: 0.0, exportGain: 0.3, H0: 8 },
  EU: { red: 0.3, chipCap: 1.5, d: 0.30, N: 14, pref: [0.25, 0.20, 0.10, 0.27, 0.15, 0.03], Power0: 6, Grid0: 4, Water0: 7, DC0: 6, Chip0: 6,
    cost: [2.5, 2.5, 1.5, 1.2, 2.0], Talent0: 7, TalCap: 9, leak0: 0.05, Innov0: 6, Lab0: 5, Adopt0: 0.30,
    Debt0: 12, Rate0: 0.03, E: 9, importDep: 0.55, exportGain: 0.0, H0: 4 },
  Indonesia: { red: 0.2, chipCap: 0.8, d: 0.50, N: 6, pref: [0.35, 0.05, 0.10, 0.35, 0.05, 0.10], Power0: 2, Grid0: 4, Water0: 4, DC0: 4, Chip0: 3,
    cost: [1.2, 1.5, 1.5, 1.0, 2.5], Talent0: 4, TalCap: 8, leak0: 0.10, Innov0: 1.5, Lab0: 2, Adopt0: 0.12,
    Debt0: 3, Rate0: 0.065, E: 6, importDep: 0.0, exportGain: 0.15, H0: 4 },
  Australia: { red: 0.15, chipCap: 1.5, d: 0.35, N: 8, pref: [0.35, 0.15, 0.10, 0.25, 0.05, 0.10], Power0: 8, Grid0: 6, Water0: 8, DC0: 6, Chip0: 7,
    cost: [1.2, 1.5, 1.5, 1.0, 1.8], Talent0: 5, TalCap: 7, leak0: 0.05, Innov0: 3, Lab0: 2, Adopt0: 0.30,
    Debt0: 3, Rate0: 0.04, E: 4, importDep: 0.0, exportGain: 0.25, H0: 6 },
  US: { red: 0.15, chipCap: 3.0, d: 0.15, N: 16, pref: [0.20, 0.30, 0.05, 0.10, 0.30, 0.05], Power0: 10, Grid0: 4, Water0: 6, DC0: 10, Chip0: 9,
    cost: [2.0, 3.0, 2.0, 1.2, 1.2], Talent0: 10, TalCap: 10, leak0: 0.0, Innov0: 8, Lab0: 10, Adopt0: 0.283,
    Debt0: 24, Rate0: 0.04, E: 10, importDep: 0.1, exportGain: 0.0, H0: 7 },
  China: { red: 0.05, chipCap: 0.6, d: 0.70, N: 16, pref: [0.35, 0.25, 0.10, 0.10, 0.15, 0.05], Power0: 6, Grid0: 10, Water0: 6, DC0: 8, Chip0: 5,
    cost: [1.0, 1.0, 1.5, 0.8, 3.0], Talent0: 9, TalCap: 10, leak0: 0.05, Innov0: 7, Lab0: 8, Adopt0: 0.20,
    Debt0: 12, Rate0: 0.03, E: 10, importDep: 0.25, exportGain: 0.0, H0: 6 },
};

export const G = {
  F0: 10, Fstep: 1.5, labDecay: 0.85, g0: 0.06, adoptRate: 0.15, adoptCoef: 0.006, labCap: 8, Imax: 30,
  rentBase: 1.5, rentStep: 0.25, rentMax: 4, upkeep: 0.06, accBase: 0.6, accC: 0.04, hostBonus: 0.3,
  talCoef: 0.4, retain: 0.01, rdCoef: 0.25, labCoef: 0.6, vcBase: 0.7, vcC: 0.03, ownDiv: 20, rentShare: 0.3,
  innovRent: 0.15, hostCoef: 0.5, demandCoef: 0.8, incCost: 0.5, drift: 0.05, reversal: 0.15, tilt: 0.3,
  rdPower: 0.7, rowE0: 6.0, rowEstep: 1.0, supE0: 12, supEstep: 0.4, aiEnergy: 0.3, mCoef: 2.0, fuelCoef: 0.4,
  erosion: 1.0, hedgeCoef: 0.8, hedgePower: 1.0, hedgeDemand: 0.5, buildDemand: 0.4, poach: 0.004, crisisThr: 0.6, crisisCut: 0.5,
  crisisConf: 0.1, flightThr: 2.5, flightFrom: 4, flightMult: 0.7, taiwanSize: 3.0, taiwanTurn: 7,
  // v3.2.4 [ASM]: red tape holds a share (k.red) of infrastructure and lab money in approvals for a year, and delays
  // cost a quarter of it (redLoss); it also keeps private investors away (redPrivate x red); cutting it
  // costs cash and confidence. A lab below the frontier still earns from home adoption ("sovereign models") once it
  // reaches sovShare of the frontier.
  reformCut: 0.1, reformCash: 0.5, reformConf: 0.02, redFloor: 0.05, redLoss: 0.25, redPrivate: 0.5, sovRate: 0.12, sovShare: 0.4,
};

export const SCENARIOS = {
  calm: { label: 'Calm world', rowMult: 1.0, note: 'The rest of the world grows its energy demand at the normal pace.' },
  race: { label: 'Energy race', rowMult: 1.5, note: 'The rest of the world chases energy 50% harder. Importers feel it first.' },
};

export const PROFILE = {
  India: { flag: '\u{1F1EE}\u{1F1F3}', portrait: 'india-a', map: ['india'],
    hand: 'Talent and a huge market, but thin power and water, and talent that leaves.',
    goal: 'Reach 45% AI adoption and keep talent at 5 or more.',
    says: 'Says: "We will build sovereign frontier models."', does: 'Bot does: funds adoption and quick fixes, licenses breakthroughs for cash.' },
  UAE: { flag: '\u{1F1E6}\u{1F1EA}', portrait: 'uae-a', map: ['uae'],
    hand: 'Cash, cheap power and fast approvals, but little water, few researchers and borrowed chips.',
    goal: 'Earn 3.5 a year from hosting other countries’ AI and reach innovation 9: more than a landlord.',
    says: 'Says: "We will be a sovereign AI lab."', does: 'Bot does: buys infrastructure and hosts others, rents talent.' },
  EU: { flag: '\u{1F1EA}\u{1F1FA}', portrait: 'france-a', map: ['germany', 'france'],
    hand: 'Talent, rules and rich customers, but costly power, slow grid hook-ups and thin venture money.',
    goal: 'Reach 80% AI adoption while owning 90% of your AI stack.',
    says: 'Says: "We will lead with trustworthy AI."', does: 'Bot does: regulates first, funds research, rents American clouds.' },
  Indonesia: { flag: '\u{1F1EE}\u{1F1E9}', portrait: 'indonesia-a', map: ['indonesia'],
    hand: 'Land, nickel and a young population, but thin power on Java and few senior engineers.',
    goal: 'Reach 45% AI adoption and compute of 6.',
    says: 'Says: "We will be Southeast Asia’s AI hub."', does: 'Bot does: sells land and power to neighbours’ data centres, chases adoption.' },
  Australia: { flag: '\u{1F1E6}\u{1F1FA}', portrait: 'australia-a', map: ['australia'],
    hand: 'Sun, land, minerals and allied chips, but a small talent base and few factories.',
    goal: 'Reach innovation 10 and earn 2.5 a year from hosting: process what you dig.',
    says: 'Says: "We will be a clean-energy AI superpower."', does: 'Bot does: hosts others’ data centres, ships raw minerals.' },
  US: { flag: '\u{1F1FA}\u{1F1F8}', portrait: 'usa-a', map: ['usa'],
    hand: 'The frontier labs, the chips and the money, but a slow grid and a heavy interest bill.',
    goal: 'Keep the lab at or above the frontier, with interest at 1.6 or less.',
    says: 'Says: "The government will win the AI race."', does: 'Bot does: leaves bets to private money, guards the grid and the lab.' },
  China: { flag: '\u{1F1E8}\u{1F1F3}', portrait: 'china-a', map: ['china'],
    hand: 'Factories, a fast grid and state money, but cut off from the best chips.',
    goal: 'Keep the lab within 1 of the frontier and chips at 6 or more.',
    says: 'Says: "Self-reliance in every layer."', does: 'Bot does: pours state money into chips and power, gives models away to win users.' },
};

export const BUCKET_HELP = [
  'Builds your weakest link: power, grid, water, data centres or chips.',
  'Bets on new ideas. Returns are slow and uncertain, but innovation compounds.',
  'Keeps researchers at home and trains more. Stops the talent leak.',
  'Gets businesses and government using AI. Value even on rented compute.',
  'Builds an AI lab. At the frontier it earns frontier rent; below it, a lab at 40% of the frontier earns as a sovereign model for home users. Needs talent and compute.',
  'Nuclear, storage and long-term fuel deals. Comes online after 2 years.',
];

const SIG3 = ['Enterprise AI agents show strong returns worldwide',
  'Double down: commit 2 now, faster innovation for 3 years (shared with everyone who doubles down)',
  'License the know-how to a global firm: +2 now', [['Cash', -2], ['Boost', 0.15]], [['Cash', 2]]];
const SIG6 = ['AI-designed materials cut battery costs',
  'Double down: commit 2 now, faster innovation for 3 years (shared with everyone who doubles down)',
  'License the know-how to a global firm: +2 now', [['Cash', -2], ['Boost', 0.15]], [['Cash', 2]]];

// turn -> [headline, A text, B text, A effects, B effects]. Every option costs or gains something real.
// 'US4' = 3 if the US approved chip exports in year 4, else 1. 'Supply' adds to world energy supply for everyone.
export const DECK = {
  India: {
    1: ['Foreign cloud giants pledge data centres in India and ask for fast land, power and water approvals',
      'Fast-track them: more data centres quickly, more strain on water',
      'Approve only campuses with an Indian partner: slower, but you keep the know-how',
      [['DC', 2], ['Water', -0.5], ['Conf', 0.05]], [['DC', 1], ['Innov', 0.5]]],
    2: ['A cohort of top AI researchers weighs offers from US labs', 'Fund research chairs at home (cost 1.5)',
      'Let them go and court their networks later (+0.5 saved)', [['Cash', -1.5], ['Talent', 1.5]], [['Cash', 0.5], ['Talent', -1]]],
    3: SIG3,
    4: ['A startup wants to run a cheaper foreign model on Indian servers', 'Allow it: faster adoption, more dependence',
      'Block it and fund a local model (cost 1)', [['Host', 1], ['Adopt', 0.02], ['Conf', 0.05]], [['Cash', -1], ['Lab', 1]]],
    5: ['Monsoon fails and tech-hub reservoirs run low', 'Ration industrial water',
      'Fund water recycling plants (cost 1.5)', [['Water', -1]], [['Cash', -1.5], ['Water', 1]]],
    6: SIG6,
    7: ['US offers advanced chip access in return for alignment', 'Sign the deal',
      'Stay non-aligned and buy from several suppliers', [['Chip', 'US4'], ['Conf', 0.05]], [['Chip', 1]]],
    8: ['Bond markets question the deficit', 'Cut AI spending this year (cost 1)',
      'Keep spending and accept a higher rate', [['Cash', -1], ['Rate', -0.01]], [['Rate', 0.01]]],
    9: ['Election year: voters want AI jobs', 'National skilling drive (cost 1)',
      'Announce a national frontier lab (cost 2)', [['Cash', -1], ['Adopt', 0.03]], [['Cash', -2], ['Lab', 2]]],
  },
  UAE: {
    1: ['A US cloud giant proposes a gigawatt campus', 'Accept US-only chip terms',
      'Keep options open with other suppliers', [['Chip', 2], ['Conf', 0.05]], [['Chip', 1]]],
    2: ['Top AI researchers want visas and labs', 'Fund a research institute (cost 2)',
      'Hire experts on contract (cost 0.5)', [['Cash', -2], ['Talent', 2]], [['Cash', -0.5], ['Talent', 0.5]]],
    3: SIG3,
    4: ['Desalination for data centres needs more power', 'Build solar plus desalination (cost 2)',
      'Partner on cooling technology (cost 1)', [['Cash', -2], ['Water', 2]], [['Cash', -1], ['Water', 1]]],
    5: ['An Arabic language model wins regional customers', 'Expand regionally: +1 now',
      'Open-source it to build the ecosystem', [['Cash', 1], ['Adopt', 0.02]], [['Innov', 1], ['Conf', 0.05]]],
    6: SIG6,
    7: ['Chip export approvals come with security rules', 'Accept the rules',
      'Diversify suppliers (cost 1)', [['Chip', 'US4'], ['Conf', 0.05]], [['Cash', -1], ['Chip', 1]]],
    8: ['Oil prices fall and the budget tightens', 'Borrow to keep investing: +2 now',
      'Slow projects (cost 1)', [['Cash', 2], ['Rate', 0.005]], [['Cash', -1]]],
    9: ['Neighbours bid for the same AI tenants', 'Cut power prices for tenants (cost 1.5)',
      'Compete on speed of approvals', [['Cash', -1.5], ['DC', 2]], [['Conf', 0.05]]],
  },
  EU: {
    1: ['AI Act obligations kick in for general-purpose models', 'Enforce on schedule: trust up, launches slower',
      'Delay with a simplification package: launches faster, critics cry foul', [['Adopt', -0.02], ['Innov', 0.5], ['Conf', 0.05]], [['Adopt', 0.02], ['Conf', -0.05]]],
    2: ['Gas prices spike as LNG markets tighten', 'Sign long-term LNG contracts with the US (cost 1)',
      'Restart and extend nuclear plants (cost 2, protests follow)', [['Cash', -1], ['H', 1]], [['Cash', -2], ['Power', 2], ['H', 1], ['Conf', -0.05]]],
    3: SIG3,
    4: ['A European AI lab’s model goes global', 'Back it as a European champion (cost 1.5)',
      'Let a US cloud giant buy it: +1.5 now', [['Cash', -1.5], ['Lab', 1.5]], [['Cash', 1.5], ['Lab', -1]]],
    5: ['US cloud giants offer “sovereign clouds” run from Europe', 'Accept: fast capacity, US control',
      'Fund an EU-owned cloud (cost 2)', [['DC', 2], ['Host', 1]], [['Cash', -2], ['DC', 1], ['Innov', 0.5]]],
    6: SIG6,
    7: ['A chipmaker shelves its European fab', 'Raise the subsidy to keep it (cost 2)',
      'Buy chips from Taiwan and the US instead', [['Cash', -2], ['Chip', 1.5]], [['Chip', 0.5]]],
    8: ['US labs hire Europe’s best researchers', 'Fast-track AI talent visas and fund chairs (cost 1)',
      'Hold the line on spending', [['Cash', -1], ['Talent', 1]], [['Talent', -1]]],
    9: ['Elections: populists attack AI spending', 'Keep spending and borrow for it',
      'Cut AI budgets: +1.5 now', [['Rate', 0.005], ['Conf', 0.05]], [['Cash', 1.5], ['Conf', -0.1]]],
  },
  Indonesia: {
    1: ['Singapore runs out of land for data centres', 'Open special zones on Batam: fast capacity, thin margins',
      'Demand local partners and data rules: slower, more know-how', [['DC', 2], ['Conf', 0.05]], [['DC', 1], ['Innov', 0.5]]],
    2: ['EV makers want refined nickel', 'Ban raw ore exports to force local refining (cost 1, trade dispute)',
      'Keep exporting raw ore: +2 now', [['Cash', -1], ['Innov', 0.7], ['Conf', -0.05]], [['Cash', 2]]],
    3: SIG3,
    4: ['Java’s grid is at capacity', 'Build coal plants fast (cost 1)',
      'Push geothermal and storage (cost 2)', [['Cash', -1], ['Power', 2], ['Conf', -0.05]], [['Cash', -2], ['Power', 1.5], ['H', 1]]],
    5: ['Digital ID and public services for 280 million people', 'Build a state cloud (cost 1.5)',
      'Hire a US cloud: faster, more dependence', [['Cash', -1.5], ['DC', 1], ['Adopt', 0.03]], [['Adopt', 0.04], ['Host', 1]]],
    6: SIG6,
    7: ['China offers a smart-city package with cheap loans', 'Accept: +1 now and fast data centres',
      'Take a US-Japan package instead (cost 1, better chips)', [['Cash', 1], ['DC', 1.5], ['Rate', 0.005]], [['Cash', -1], ['Chip', 1.5]]],
    8: ['Plenty of young coders, few senior engineers', 'Fund a million AI apprenticeships (cost 1.5)',
      'Import senior engineers on contract (cost 0.5)', [['Cash', -1.5], ['Talent', 1.5]], [['Cash', -0.5], ['Talent', 0.5]]],
    9: ['The new capital, Nusantara, wants a smart-city budget', 'Fund it (cost 2)',
      'Delay it and fix Java’s grid instead', [['Cash', -2], ['DC', 1], ['Conf', 0.05]], [['Power', 1]]],
  },
  Australia: {
    1: ['Cloud giants want gigawatt campuses in the outback', 'Fast-track them with solar and wind',
      'Approve only campuses that process local data and minerals', [['DC', 2], ['Conf', 0.05]], [['DC', 1], ['Innov', 0.5]]],
    2: ['Critical minerals: refine at home or ship raw?', 'Subsidise local refining (cost 2)',
      'Ship raw to China: +2 now', [['Cash', -2], ['Innov', 0.8]], [['Cash', 2]]],
    3: SIG3,
    4: ['Allies offer priority access to advanced chips', 'Align fully with the US',
      'Keep options open', [['Chip', 2], ['Conf', 0.05]], [['Chip', 1]]],
    5: ['Drought: farmers and data centres fight over water', 'Cap data-centre water use',
      'Build desalination for data centres (cost 1.5)', [['Water', 1], ['DC', -1]], [['Cash', -1.5], ['Water', 1]]],
    6: SIG6,
    7: ['China slaps tariffs on Australian exports after a spat', 'Hold firm (cost 1.5)',
      'Apologise quietly: +0.5 now', [['Cash', -1.5], ['Conf', 0.05]], [['Cash', 0.5], ['Conf', -0.1]]],
    8: ['Top graduates leave for US labs', 'Fund national AI fellowships (cost 1)',
      'Let them go', [['Cash', -1], ['Talent', 1]], [['Talent', -0.5]]],
    9: ['Election: the nuclear power debate returns', 'Legalise nuclear (cost 1, protests)',
      'Double down on solar and storage (cost 1)', [['Cash', -1], ['H', 1.5], ['Conf', -0.05]], [['Cash', -1], ['Power', 1]]],
  },
  US: {
    1: ['Data centres wait years for grid connections', 'Push federal permitting reform (lawsuits follow)',
      'Leave it to utilities and states', [['Grid', 2], ['Conf', -0.05]], []],
    2: ['Venezuela’s oil industry reopens to US firms', 'Back US firms to run the revival: more oil for the world',
      'Stay out and let the market decide', [['Supply', 1.0], ['Cash', 0.5], ['Conf', -0.05]], [['Supply', 0.3]]],
    3: SIG3,
    4: ['Allies ask for advanced chip export licences', 'Approve with security conditions: +1.5 from sales',
      'Restrict exports to protect the lead', [['Cash', 1.5]], [['Conf', -0.05], ['Innov', 0.5]]],
    5: ['Treasury refinancing: rates jump', 'Raise taxes on tech profits',
      'Absorb the higher rate', [['Conf', -0.1]], [['Rate', 0.02]]],
    6: SIG6,
    7: ['A rival releases a cheap open model', 'Match the price and burn cash (cost 1.5)',
      'Move up-market and cede the low end', [['Cash', -1.5], ['Lab', 1]], [['Lab', -1], ['Cash', 1]]],
    8: ['Towns oppose new data centres over water', 'Build cold-climate campuses in Greenland under the new security deal (cost 1.5)',
      'Override local objections at home', [['Cash', -1.5], ['DC', 1.5], ['Water', 1], ['Conf', -0.05]], [['Conf', -0.1], ['DC', 1]]],
    9: ['Visa rules for AI researchers tighten', 'Carve out an exemption for AI talent',
      'Hold the line on immigration', [['Talent', 0.5]], [['Talent', -1.5]]],
  },
  China: {
    1: ['New export controls cut off advanced chips', 'Pour state money into domestic chips (cost 2)',
      'Stockpile and route around the controls', [['Cash', -2], ['Chip', 1], ['Innov', 0.5]], [['Chip', 1], ['Conf', -0.05]]],
    2: ['The first small modular reactor goes live', 'Build a fleet at home (cost 1.5)',
      'Export reactors to partners: +1 now', [['Cash', -1.5], ['Power', 1.5], ['H', 1]], [['Cash', 1], ['Supply', 0.5]]],
    3: SIG3,
    4: ['A Chinese open-weight model tops global charts', 'Give it away to win users worldwide',
      'Keep the best version closed', [['Adopt', 0.03], ['Innov', 0.5], ['Lab', -0.5]], [['Lab', 1]]],
    5: ['A property slump drains local government budgets', 'Bail out local governments (cost 2)',
      'Let them restructure', [['Cash', -2], ['Conf', 0.05]], [['Conf', -0.1]]],
    6: SIG6,
    7: ['Rare-earth export licences become a bargaining chip', 'Tighten licences: +1 now, partners furious',
      'Keep supplies flowing', [['Cash', 1], ['Conf', -0.05]], [['Conf', 0.05]]],
    8: ['Graduate unemployment hits a record', 'Fund AI skilling (cost 1)',
      'Send graduates to factories', [['Cash', -1], ['Adopt', 0.03]], [['Talent', -1]]],
    9: ['Partners ask China to finance data centres abroad', 'Finance them (cost 1.5)',
      'Build at home instead', [['Cash', -1.5], ['Conf', 0.05], ['Supply', 0.3]], [['DC', 2]]],
  },
};

const TAIWAN = ['Taiwan Strait blockade', 'Taiwan Strait tension: chip supply at risk next year. Own innovation cushions it.',
  'Always', '>', -1, [['Chip', -3]]];
// turn -> [name, warning shown the year before, metric, comparator, threshold, effects]
export const SHOCKS = {
  India: {
    4: ['Heatwave strains the grid', 'Heatwave forecast for next year: keep power at 4 or more.', 'Power', '<', 4,
      [['Power', -2], ['Conf', -0.15], ['Adopt', -0.02]]],
    7: TAIWAN,
    8: ['Brain-drain wave as foreign labs hire', 'Foreign labs plan a hiring spree: keep talent at 6 or more.', 'Talent', '<', 6,
      [['Talent', -1.5], ['Innov', -1]]],
  },
  UAE: {
    5: ['Strait of Hormuz closed for months', 'Tension around the Strait of Hormuz: keep water at 5 or more.', 'Water', '<', 5,
      [['Water', -2], ['Cash', -2], ['Conf', -0.1]]],
    7: TAIWAN,
    8: ['Expats leave after a regional scare', 'Expat sentiment is fragile: keep talent at 5 or more.', 'Talent', '<', 5,
      [['Talent', -1.5]]],
  },
  EU: {
    3: ['Winter gas squeeze', 'Gas traders expect a hard winter: keep energy security at 6 or more.', 'H', '<', 6,
      [['Power', -1.5], ['Cash', -1], ['Conf', -0.1]]],
    7: TAIWAN,
    8: ['Compliance backlog stalls AI launches', 'Regulators plan a wave of AI audits: keep innovation at 8 or more.', 'Innov', '<', 8,
      [['Adopt', -0.03], ['Conf', -0.05]]],
  },
  Indonesia: {
    4: ['Java blackout', 'Grid operators warn of blackouts: keep power at 4 or more.', 'Power', '<', 4,
      [['Power', -1.5], ['Conf', -0.1], ['Adopt', -0.01]]],
    7: TAIWAN,
    8: ['Nickel price crash', 'Nickel prices look shaky: keep innovation at 4 or more to have something else to sell.', 'Innov', '<', 4,
      [['Cash', -2], ['Conf', -0.1]]],
  },
  Australia: {
    5: ['Bushfires cut transmission lines', 'A fierce fire season is forecast: keep grid at 7 or more.', 'Grid', '<', 7,
      [['Grid', -2], ['DC', -1]]],
    7: TAIWAN,
    8: ['Mineral prices slump', 'Mineral buyers are cutting orders: keep innovation at 6 or more.', 'Innov', '<', 6,
      [['Cash', -2], ['Conf', -0.05]]],
  },
  US: {
    6: ['Bond markets revolt', 'Bond markets are watching the interest bill: keep it under 1.3.', 'Interest', '>', 1.3,
      [['Rate', 0.015], ['Conf', -0.15]]],
    7: TAIWAN,
    8: ['Grid freeze: utilities halt new hook-ups', 'Utilities warn of a hook-up freeze: get grid to 7 or more.', 'Grid', '<', 7,
      [['DC', -2], ['Conf', -0.1]]],
  },
  China: {
    4: ['Chip controls tighten again', 'Washington plans wider chip controls: keep innovation at 12 or more.', 'Innov', '<', 12,
      [['Chip', -2]]],
    7: ['Taiwan Strait crisis: sanctions bite', 'Taiwan Strait tension: sanctions likely next year. Own innovation cushions it.',
      'Always', '>', -1, [['Chip', -3], ['Conf', -0.1]]],
    8: ['Graduate protests', 'Graduate unemployment is rising: keep adoption at 30% or more.', 'Adopt', '<', 0.3,
      [['Conf', -0.15]]],
  },
};

// Quota: change to this year's chip licence quota. Shield: share of cyber risk removed. WaterCut: share of water build cost removed.
export const VARS = ['Cash', 'Chip', 'Conf', 'Rate', 'Talent', 'Boost', 'Host', 'Water', 'Grid', 'DC', 'Adopt', 'Lab', 'Innov',
  'Power', 'H', 'Supply', 'Quota', 'Shield', 'WaterCut'];
