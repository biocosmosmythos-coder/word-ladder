#!/usr/bin/env node
// Validates chains.js: each chain must be 6 words of length 3..8, all with
// distinct letters, where word[i] contains every letter of word[i-1] plus
// exactly one new letter. Run in CI on every push (see
// .github/workflows/validate.yml) so a bad edit to the word list fails the
// build instead of shipping a broken level.

const CHAINS = require('../chains.js');

const EXPECTED_LENGTHS = [3, 4, 5, 6, 7, 8];
let failures = 0;

CHAINS.forEach((chain, chainIdx) => {
  if (chain.length !== 6) {
    console.error(`Chain ${chainIdx} (${chain.join(' -> ')}): has ${chain.length} words, expected 6`);
    failures++;
    return;
  }

  let prevLetters = null;
  chain.forEach((word, i) => {
    const label = `Chain ${chainIdx} "${word}" (level ${i + 1})`;

    if (word.length !== EXPECTED_LENGTHS[i]) {
      console.error(`${label}: length ${word.length}, expected ${EXPECTED_LENGTHS[i]}`);
      failures++;
    }

    const letters = new Set(word.split(''));
    if (letters.size !== word.length) {
      console.error(`${label}: contains repeated letters`);
      failures++;
    }

    if (!/^[A-Z]+$/.test(word)) {
      console.error(`${label}: must be uppercase A-Z only`);
      failures++;
    }

    if (prevLetters) {
      const missing = [...prevLetters].filter((l) => !letters.has(l));
      if (missing.length > 0) {
        console.error(`${label}: missing letter(s) from previous word: ${missing.join(', ')}`);
        failures++;
      }
      const added = [...letters].filter((l) => !prevLetters.has(l));
      if (added.length !== 1) {
        console.error(`${label}: adds ${added.length} new letter(s) (${added.join(', ')}), expected exactly 1`);
        failures++;
      }
    }

    prevLetters = letters;
  });
});

if (failures > 0) {
  console.error(`\n${failures} problem(s) found across ${CHAINS.length} chains.`);
  process.exit(1);
}

console.log(`All ${CHAINS.length} chains valid.`);
