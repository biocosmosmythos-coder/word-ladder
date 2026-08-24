// ---------------------------------------------------------------------------
// Word Ladder chains: each chain is 6 real English words of length 3-8 where
// every word contains all the letters of the previous word plus exactly one
// new one. Mined from a real dictionary + frequency list and verified by
// scripts/validate-chains.js (run in CI on every push — see
// .github/workflows/validate.yml).
// ---------------------------------------------------------------------------

const CHAINS = [
  ['BET', 'BELT', 'BELTS', 'SUBTLE', 'STUMBLE', 'STUMBLED'],
  ['RIG', 'GIRL', 'GRAIL', 'GARLIC', 'GLACIER', 'CLEARING'],
  ['SOD', 'PODS', 'POSED', 'POISED', 'IMPOSED', 'PROMISED'],
  ['GET', 'GATE', 'GREAT', 'GATHER', 'GATHERS', 'SHORTAGE'],
  ['ROE', 'ROPE', 'PRONE', 'PERSON', 'RESPOND', 'SPLENDOR'],
  ['SHE', 'HERS', 'HORSE', 'ASHORE', 'ROACHES', 'POACHERS'],
  ['ICE', 'MICE', 'MINCE', 'INCOME', 'DEMONIC', 'COMEDIAN'],
  ['CAP', 'CAMP', 'CRAMP', 'CRAMPS', 'CAMPERS', 'COMPARES'],
  ['PIT', 'TRIP', 'TRIPE', 'PERMIT', 'PERMITS', 'IMPOSTER'],
  ['ROT', 'SORT', 'SPORT', 'SPROUT', 'POSTURE', 'PROUDEST'],
  ['ODE', 'RODE', 'ADORE', 'ROAMED', 'COMRADE', 'COMPARED'],
  ['NAP', 'PAIN', 'PLAIN', 'ALPINE', 'SPANIEL', 'EXPLAINS'],
];

// Works as a plain global (loaded via <script> in index.html) and as a
// CommonJS module (required by the Node-based CI validator).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CHAINS;
}
