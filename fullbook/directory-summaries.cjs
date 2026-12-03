// Store directory copy in the lightweight catalog so all chapter descriptions
// are available even when a lesson has never been opened.
const {guides} = require('../reader/guide.mjs');
const additions = require('./directory-summaries.json');

const questionsEn={
  '01a':'How would you test energy and dipole moment when a cloud of charges is rotated and translated?',
  '01b':'How can two successive rotations test whether nine components transform consistently?',
  '02a':'How many numbers are in 16×0e + 8×1o, and which must rotate together?',
  '02b':'Which operations preserve the squared norm of a harmonic block: doubling the bond length, rotating the bond or reversing it?',
  '03a':'Why do the dot product, cross product and symmetric traceless product of two vectors need different output types?',
  '03b':'Which indices carry the fixed Clebsch–Gordan coefficients, and which carry the learned weights?',
  '04':'Why can componentwise tanh fail a rotation test while a shared scalar gate passes?',
  '05a':'How can one atom in a unit cell have twelve distinct nearest-neighbour displacement vectors?',
  '05b':'If a function vanishes at the cutoff, under what additional condition does the force vanish there?',
  '06a':'Where do the distance, direction and sending-node features enter the message, and how does a receiver combine messages?',
  '06b':'Which information must the output retain to distinguish two mirror-image point clouds?',
  '07a':'How can a scalar-feature model predict forces that rotate with the molecule?',
  '07b':'Which inputs change if two central bond lengths stay fixed while their angle changes from 60° to 90°?',
  '07c':'How would you isolate the effect of an explicit angular basis in a comparison of force errors?',
  '08a':'With only even scalars at the input, can the first layer produce every requested 0o and 1e channel?',
  '08b':'Which geometry, force and cutoff tests should already pass before the first parameter update?',
  '08c':'How can a loss on coordinate derivatives supply a gradient with respect to model parameters?',
  '09a':'Can another layer make an edge depend on an atom beyond its local cutoff?',
  '09b':'How can code ensure that each feature passed from an environment tensor product to the energy readout is 0e?',
  '10a':'Why does multiplying two neighbour sums include terms in which both factors use the same neighbour?',
  '10b':'How do increasing correlation order in one layer and adding a message-passing layer change the geometric dependence?',
  '12a':'Why can a component array with the right dimension give the wrong vector in a different library?'
};

function directorySummary(id, authored = additions) {
  const guide = guides[id];
  const entry = guide ? {zh: guide.question, en: questionsEn[id]} : authored[id];
  for (const language of ['zh','en']) {
    if (typeof entry?.[language] !== 'string' || !entry[language].trim()) {
      throw new Error('Missing directory summary: ' + id + ' (' + language + ')');
    }
  }
  return {zh: entry.zh.trim(), en: entry.en.trim()};
}

module.exports = directorySummary;
