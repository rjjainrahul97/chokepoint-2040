// CHOKEPOINT v3 rules data. Mirrors design/v3-resolver/model2.py (the calibration source).
// Change balance in model2.py first, rerun its sweeps, then copy constants here and refresh the golden fixture.

export const COUNTRIES = ['India', 'US', 'UAE'];
export const BUCKETS = ['Infrastructure', 'R&D bets', 'Talent', 'Adoption', 'Frontier lab', 'Energy security'];
export const LINKS = ['Power', 'Grid', 'Water', 'Data centres'];
export const TURNS = 9;
export const START_YEAR = 2027;

export const C = {
  India: { d: 0.40, N: 8, pref: [0.30, 0.10, 0.05, 0.40, 0.10, 0.05], Power0: 2, Grid0: 6, Water0: 2, DC0: 6, Chip0: 4,
    cost: [1.5, 1.5, 2.5, 1.0], Talent0: 5, TalCap: 10, leak0: 0.10, Innov0: 3, Lab0: 4, Adopt0: 0.157,
    Debt0: 6, Rate0: 0.07, E: 8, importDep: 0.6, exportGain: 0.0, H0: 3 },
  US: { d: 0.15, N: 16, pref: [0.20, 0.30, 0.05, 0.10, 0.30, 0.05], Power0: 10, Grid0: 4, Water0: 6, DC0: 10, Chip0: 9,
    cost: [2.0, 3.0, 2.0, 1.2], Talent0: 10, TalCap: 10, leak0: 0.0, Innov0: 8, Lab0: 10, Adopt0: 0.283,
    Debt0: 24, Rate0: 0.04, E: 10, importDep: 0.1, exportGain: 0.0, H0: 7 },
  UAE: { d: 0.75, N: 14, pref: [0.40, 0.10, 0.10, 0.20, 0.10, 0.10], Power0: 10, Grid0: 10, Water0: 2, DC0: 4, Chip0: 3,
    cost: [1.5, 1.0, 2.0, 1.0], Talent0: 5, TalCap: 6, leak0: 0.025, Innov0: 2, Lab0: 4, Adopt0: 0.64,
    Debt0: 1, Rate0: 0.03, E: 3, importDep: 0.0, exportGain: 0.3, H0: 8 },
};

export const G = {
  F0: 10, Fstep: 1.5, labDecay: 0.85, g0: 0.06, adoptRate: 0.15, adoptCoef: 0.006, labCap: 8, Imax: 30,
  rentBase: 1.5, rentStep: 0.25, rentMax: 4, upkeep: 0.06, accBase: 0.6, accC: 0.04, hostBonus: 0.3,
  talCoef: 0.4, retain: 0.01, rdCoef: 0.25, labCoef: 0.6, vcBase: 0.7, vcC: 0.03, ownDiv: 20, rentShare: 0.3,
  innovRent: 0.15, hostCoef: 0.5, demandCoef: 0.8, incCost: 0.5, drift: 0.05, reversal: 0.15, tilt: 0.3,
  rdPower: 0.7, rowE0: 6.0, rowEstep: 1.0, supE0: 10.0, supEstep: 0.5, aiEnergy: 0.3, mCoef: 2.0, fuelCoef: 0.4,
  erosion: 1.0, hedgeCoef: 0.8, hedgePower: 1.0, hedgeDemand: 0.5, poach: 0.01, crisisThr: 0.6, crisisCut: 0.5,
  crisisConf: 0.1, flightThr: 2.5, flightFrom: 4, flightMult: 0.7, taiwanSize: 3.0, taiwanTurn: 7,
};

export const SCENARIOS = {
  calm: { label: 'Calm world', rowMult: 1.0, note: 'China and the rest of the world grow their energy demand at the normal pace.' },
  race: { label: 'Energy race', rowMult: 1.5, note: 'China and the rest of the world chase energy 50% harder. Importers feel it first.' },
};

export const PROFILE = {
  India: {
    flag: '🇮🇳', hand: 'Talent and a huge market, but thin power and water, and talent that leaves.',
    goal: 'Reach 45% AI adoption and keep talent at 5 or more.',
    says: 'Says: "We will build sovereign frontier models."',
    does: 'Bot does: spends on adoption and quick fixes, keeps R&D thin.',
  },
  US: {
    flag: '🇺🇸', hand: 'The frontier lab, the chips and the money, but a slow grid and a heavy interest bill.',
    goal: 'Keep the lab at or above the frontier, with interest at 1.6 or less.',
    says: 'Says: "The government will win the AI race."',
    does: 'Bot does: leaves most bets to private money and guards the grid.',
  },
  UAE: {
    flag: '🇦🇪', hand: 'Cash, cheap power and fast approvals, but little water, few researchers and borrowed chips.',
    goal: 'Earn at least 1.0 a year from hosting other countries’ AI.',
    says: 'Says: "We will be a sovereign AI lab."',
    does: 'Bot does: buys infrastructure and hosts others, rents talent.',
  },
};

export const BUCKET_HELP = [
  'Builds your weakest physical link: power, grid, water or data centres.',
  'Bets on new ideas. Returns are slow and uncertain, but innovation compounds.',
  'Keeps researchers at home and trains more. Stops the talent leak.',
  'Gets businesses and government using AI. Value even on rented compute.',
  'Builds a frontier lab. It only earns once it reaches the frontier.',
  'Nuclear, storage and long-term fuel deals. Comes online after 2 years.',
];

const SIG3 = ['Enterprise AI agents show strong returns worldwide',
  'Double down: commit 2 now, faster innovation for 3 years (shared with others who double down)',
  'License the know-how to a global firm: +2 now', [['Cash', -2], ['Boost', 0.15]], [['Cash', 2]]];
const SIG6 = ['AI-designed materials cut battery costs',
  'Double down: commit 2 now, faster innovation for 3 years (shared with others who double down)',
  'License the know-how to a global firm: +2 now', [['Cash', -2], ['Boost', 0.15]], [['Cash', 2]]];

// turn -> [headline, A text, B text, A effects, B effects]. 'US4' = 3 if the US approved chip exports in year 4, else 1.
export const DECK = {
  India: {
    1: ['Cloud giants offer data centres if data stays in India', 'Fast-track land and power approvals',
      'Insist on Indian partners in every deal', [['DC', 2], ['Conf', 0.05]], [['DC', 1]]],
    2: ['A cohort of top AI researchers weighs offers from US labs', 'Fund research chairs at home (cost 1.5)',
      'Let them go and court their networks later', [['Cash', -1.5], ['Talent', 1.5]], [['Cash', 0.5], ['Talent', -1]]],
    3: SIG3,
    4: ['A startup wants to host a cheaper foreign model', 'Allow it: faster adoption, more dependence',
      'Block it and fund a local model (cost 1)', [['Host', 1], ['Conf', 0.05]], [['Cash', -1], ['Lab', 1]]],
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
  US: {
    1: ['Data centres wait years for grid connections', 'Push federal permitting reform (lawsuits follow)',
      'Leave it to utilities and states', [['Grid', 2], ['Conf', -0.05]], []],
    2: ['Visa rules for AI researchers tighten', 'Carve out an exemption for AI talent',
      'Hold the line on immigration', [['Talent', 0.5]], [['Talent', -1.5]]],
    3: SIG3,
    4: ['Allies ask for advanced chip export licences', 'Approve with security conditions: +1.5 from sales',
      'Restrict exports to protect the lead', [['Cash', 1.5]], [['Conf', -0.05], ['Innov', 0.5]]],
    5: ['Treasury refinancing: rates jump', 'Raise taxes on tech profits',
      'Absorb the higher rate', [['Conf', -0.1]], [['Rate', 0.02]]],
    6: SIG6,
    7: ['A rival releases a cheap open model', 'Match the price and burn cash (cost 1.5)',
      'Move up-market and cede the low end', [['Cash', -1.5], ['Lab', 1]], [['Lab', -1], ['Cash', 1]]],
    8: ['Towns oppose new data centres over water', 'Mandate dry cooling (cost 1)',
      'Override local objections', [['Cash', -1], ['Water', 1]], [['Conf', -0.1], ['DC', 1]]],
    9: ['Midterms: AI subsidies under fire', 'Keep subsidies and borrow for them',
      'Cut subsidies: +1.5 now', [['Rate', 0.005], ['Conf', 0.05]], [['Cash', 1.5], ['Conf', -0.1]]],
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
  US: {
    6: ['Bond markets revolt', 'Bond markets are watching the interest bill: keep it under 1.3.', 'Interest', '>', 1.3,
      [['Rate', 0.015], ['Conf', -0.15]]],
    7: TAIWAN,
    8: ['Grid freeze: utilities halt new hook-ups', 'Utilities warn of a hook-up freeze: get grid to 7 or more.', 'Grid', '<', 7,
      [['DC', -2], ['Conf', -0.1]]],
  },
  UAE: {
    5: ['Strait of Hormuz closed for months', 'Tension around the Strait of Hormuz: keep water at 5 or more.', 'Water', '<', 5,
      [['Water', -2], ['Cash', -2], ['Conf', -0.1]]],
    7: TAIWAN,
    8: ['Expats leave after a regional scare', 'Expat sentiment is fragile: keep talent at 5 or more.', 'Talent', '<', 5,
      [['Talent', -1.5]]],
  },
};

export const VARS = ['Cash', 'Chip', 'Conf', 'Rate', 'Talent', 'Boost', 'Host', 'Water', 'Grid', 'DC', 'Adopt', 'Lab', 'Innov', 'Power'];
