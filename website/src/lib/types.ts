export interface PlayerPrediction {
  status: string;
  destination: string;
  alternatives: string[];
  competingBidders: string[];
  numBidders: number;
  estimatedPriceCr: number | null;
  priceLowCr: number | null;
  priceHighCr: number | null;
  fairValueCr: number | null;
  valueSurplusCr: number | null;
  destinationConfidence: string;
  priceConfidence: string;
  winnerFitIndex: number | null;
  buybackExplanation: string;
  selectionReason: string;
}

export interface PlayerImage {
  url: string;
  assetId: string;
  creator: string;
  source: string;
  sourceUrl: string;
  licence: string;
  attribution: string;
}

export interface PlayerRecord {
  id: string;
  name: string;
  poolCategory: string;
  inOfficialAuctionList: boolean;
  auctionSerial: number | null;
  auctionSet: string;
  auctionSetNumber: number | null;
  country: string;
  isOverseas: boolean;
  stateAssociation: string;
  dob: string;
  age: number | null;
  officialSpecialism: string;
  primaryRole: string;
  secondaryRole: string;
  battingHand: string;
  bowlingStyle: string;
  bowlingType: string;
  isSpecialistWk: boolean;
  canKeepWickets: boolean;
  battingPositionRange: string;
  cappedStatus: string;
  basePriceLakh: number | null;
  basePriceCr: number | null;
  testCaps: number | null;
  odiCaps: number | null;
  t20Caps: number | null;
  iplAppearancesListed: number | null;
  ipl2026Team: string;
  releasedFromTeam: string;
  releasedPriorSalaryCr: number | null;
  retainedTeam: string;
  retainedSalaryCr: number | null;
  tradedMarker: boolean;
  eligibility: {
    status: string;
    predictionEligible: boolean;
    xiEligible: boolean;
    availabilityWindow: string;
    sourceId: string;
    sourceUrl: string;
    sourceDate: string;
    evidence: string;
    confidence: string;
  };
  ratings: {
    overall: number | null;
    batting: number | null;
    bowling: number | null;
    fielding: number | null;
    recentForm: number | null;
    consistency: number | null;
    experience: number | null;
    sampleConfidence: string;
    sampleConfidenceScore: number | null;
    hasBallByBall: boolean;
    strengths: string[];
    weaknesses: string[];
  };
  stats: {
    t20Matches: number | null;
    t20Runs: number | null;
    t20Balls: number | null;
    t20BatAvg: number | null;
    t20BatSr: number | null;
    t20BoundaryPct: number | null;
    t20SixPct: number | null;
    t20Fifties: number | null;
    t20Hundreds: number | null;
    t20Wickets: number | null;
    t20Overs: number | null;
    t20BowlEcon: number | null;
    t20BowlAvg: number | null;
    t20BowlSr: number | null;
    t20DotPct: number | null;
    t20Catches: number | null;
    t20Stumpings: number | null;
    iplMatches: number | null;
    iplRuns: number | null;
    iplBatAvg: number | null;
    iplBatSr: number | null;
    iplWickets: number | null;
    iplBowlEcon: number | null;
    recent3Matches: number | null;
    recent3Runs: number | null;
    recent3BatSr: number | null;
    recent3Wickets: number | null;
    recent3BowlEcon: number | null;
    y2026Matches: number | null;
    y2026Runs: number | null;
    y2026BatSr: number | null;
    y2026Wickets: number | null;
    y2026BowlEcon: number | null;
    phase: {
      batPpSr: number | null;
      batMidSr: number | null;
      batDeathSr: number | null;
      bowlPpEcon: number | null;
      bowlMidEcon: number | null;
      bowlDeathEcon: number | null;
    };
    recentCompetitions: {
      competition: string;
      format: string;
      season: number | null;
      matches: number | null;
      runs: number | null;
      sr: number | null;
      wickets: number | null;
      econ: number | null;
    }[];
  };
  valuation: {
    fairValueMlCr: number | null;
    estimatedMarketCr: number | null;
    lowCr: number | null;
    highCr: number | null;
    confidence: string;
    tier: string;
  } | null;
  predictions: {
    balanced: PlayerPrediction | null;
    conservative: PlayerPrediction | null;
    aggressive: PlayerPrediction | null;
  } | null;
  topTeamFits: {
    teamCode: string;
    compatibilityIndex: number | null;
    tacticalNeed: number | null;
    improvesXI: boolean;
    fitExplanation: string;
  }[];
  image: PlayerImage | null;
}

export interface XIPlayer {
  batting_position: number;
  player_id: string;
  player_name: string;
  country: string;
  is_overseas: boolean;
  acquisition_type: "RETAINED" | "PREDICTED_AUCTION_BUY";
  price_crore: number;
  primary_role: string;
  batting_hand: string;
  bowling_type: string;
  is_designated_wk: boolean;
  is_specialist_wk: boolean;
  xi_slot_label: string;
  overall_quality_score: number;
  eligibility_status: string;
}

export interface XIConfig {
  label: string;
  xi_average_quality: number;
  overseas_count: number;
  overseas_players: string[];
  primary_wicketkeeper: string;
  backup_wicketkeepers: string[];
  left_handers_top_7: number;
  genuine_bowling_options: number;
  pace_options: string[];
  spin_options: string[];
  batting_order: XIPlayer[];
  bowling_phases: {
    powerplay: string[];
    middle_overs: string[];
    death_overs: string[];
  };
  impact_player_candidates: {
    player_id: string;
    player_name: string;
    primary_role: string;
    is_overseas: boolean;
    acquisition_type: string;
    impact_role: string;
    overall_quality_score: number;
  }[];
  bench: {
    player_id: string;
    player_name: string;
    primary_role: string;
    is_overseas: boolean;
    acquisition_type: string;
    overall_quality_score: number;
    eligibility_status: string;
  }[];
  strengths: string[];
  weaknesses: string[];
  selection_explanation: string;
}

export interface TeamRecord {
  code: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  homeVenue: string;
  strategySummary: string;
  purse: {
    workingBaselineCr: number;
    pdf18NovCr: number;
    activeRetainedSpendCr: number;
    expectedAuctionSpendCr: number;
    projectedRemainingCr: number;
    reconciliationNote: string;
  };
  slots: {
    activeRetained: number;
    activeOverseas: number;
    available: number;
    availableOverseas: number;
    predictedBuys: number;
    predictedOverseasBuys: number;
  };
  needs: {
    opener: number;
    middleOrder: number;
    finisher: number;
    wicketkeeper: number;
    pace: number;
    deathPace: number;
    spin: number;
    paceAllRounder: number;
    spinAllRounder: number;
  };
  strongestAreas: string[];
  weakestAreas: string[];
  essentialRequirements: string[];
  optionalRequirements: string[];
  activeRetainedSquad: {
    playerId: string;
    name: string;
    role: string;
    isOverseas: boolean;
    isTraded: boolean;
    salaryCr: number;
    quality: number;
    isSpecialistWk: boolean;
  }[];
  unavailableSinceRetention: {
    playerId: string;
    name: string;
    role: string;
    salaryRestoredCr: number;
    note: string;
  }[];
  predictedBuys: {
    playerId: string;
    name: string;
    role: string;
    country: string;
    isOverseas: boolean;
    priceCr: number;
    priceLowCr: number;
    priceHighCr: number;
    quality: number;
    numBidders: number;
    competingBidders: string[];
    confidence: string;
    reason: string;
    buybackExplanation: string;
  }[];
  alternativeTargets: {
    playerId: string;
    name: string;
    role: string;
    isOverseas: boolean;
    estPriceCr: number;
    fitIndex: number;
    improvesXI: boolean;
    explanation: string;
  }[];
  predictedXI: {
    team_code: string;
    team_name: string;
    best_xi: XIConfig;
    alternative_xi: XIConfig;
  };
}

export interface CompactPrediction {
  playerId: string;
  name: string;
  country: string;
  isOverseas: boolean;
  role: string;
  set: string;
  basePriceCr: number;
  quality: number;
  destination: string;
  alternatives: string[];
  competingBidders: string[];
  numBidders: number;
  priceCr: number;
  priceLowCr: number;
  priceHighCr: number;
  fairValueCr: number;
  destinationConfidence: string;
  priceConfidence: string;
  buybackExplanation: string;
  reason: string;
  eligibilityStatus: string;
}

export interface ImageRegistryItem {
  asset_id: string;
  player_id: string;
  local_path: string;
  public_path: string;
  subject: string;
  category: string;
  creator: string;
  source: string;
  source_url: string;
  licence: string;
  licence_url: string;
  attribution_required: string;
  retrieval_date: string;
  verification_status: string;
  placement: string;
}
