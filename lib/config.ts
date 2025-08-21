export const APP = {
  name: "ReviewPilot",
  moneyBackDays: 30,
  noFreeTrial: true,
};

export const AUTO_REPLY = {
  positiveThreshold: 4, // >=4 => appreciation
  negativeThreshold: 2, // <=2 => apology + escalate if serious indicators
  highSeverityKeywords: [
    "lawsuit","legal","sue","safety","injury","poison","data breach",
    "harassment","discrimination","fire","theft","fraud","police",
  ],
  seriousIndicators: [
    "refund","chargeback","broken","defective","manager","never again",
    "boycott","report","bbb","attorney","complaint",
  ],
  silenceIf: [
    "spam","test","lorem","http://","https://"
  ]
};
