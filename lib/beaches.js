// Facts match the beach guide. Scores: how well each beach suits an answer.
export const beaches = {
  ksamil: {
    name: 'Ksamil', why: 'Shallow, calm, very clear water and small islands just offshore.',
    know: 'It gets packed. In July and August, arrive before 10am or book loungers.',
    travel: 'About 20 minutes south by bus or taxi.', by: ['bus', 'car'],
    score: { water: 5, quiet: 0, party: 3, easy: 2, kids: 5, two: 2, friends: 4 }
  },
  pulebardha: {
    name: 'Pulëbardha', why: 'A quieter cove with very clear water and a relaxed taverna.',
    know: 'It is pebbly, so bring water shoes.',
    travel: 'By taxi, scooter or car, between Saranda and Ksamil.', by: ['car'],
    score: { water: 4, quiet: 5, party: 0, easy: 1, kids: 2, two: 5, friends: 2 }
  },
  mirror: {
    name: 'Mirror Beach', why: 'A small, beautiful cove with water so still it reflects the cliffs.',
    know: 'Go early in the day, before the boats arrive.',
    travel: 'By taxi, scooter or car, on the way to Ksamil.', by: ['car'],
    score: { water: 5, quiet: 3, party: 1, easy: 1, kids: 2, two: 4, friends: 3 }
  },
  mango: {
    name: 'Mango Beach', why: 'A lively beach club stretch with loungers, music and cocktails.',
    know: 'You pay for loungers here, so ask the price first.',
    travel: 'About 3 km south. Ksamil buses pass it, or take a taxi.', by: ['bus', 'car'],
    score: { water: 2, quiet: 0, party: 6, easy: 3, kids: 1, two: 2, friends: 5 }
  },
  town: {
    name: 'The town beaches', why: 'Swim, dry off, and be at a seafront café minutes later.',
    know: 'They are small and pebbly. Come for convenience, not for the postcard view.',
    travel: 'On foot, along the promenade.', by: ['walk', 'bus', 'car'],
    score: { water: 0, quiet: 0, party: 1, easy: 7, kids: 3, two: 1, friends: 1 }
  },
  kakome: {
    name: 'Kakome Bay', why: 'Wild, undeveloped and spectacular, and you arrive by sea.',
    know: 'There are no facilities. Bring water, food and shade. Boats depend on the weather.',
    travel: 'By boat trip from Saranda. Book a day ahead in summer.', by: ['boat'],
    score: { water: 4, quiet: 6, party: 0, easy: 0, kids: 0, two: 3, friends: 3 }
  }
};

export const questions = [
  { id: 'want', text: 'What matters most?', options: [['water', 'The clearest water'], ['quiet', 'Peace and quiet'], ['party', 'Music and drinks'], ['easy', 'Something close and easy']] },
  { id: 'who', text: 'Who is going?', options: [['kids', 'A family with children'], ['two', 'Just me, or the two of us'], ['friends', 'A group of friends']] },
  { id: 'how', text: 'How will you get there?', options: [['walk', 'On foot'], ['bus', 'By bus'], ['car', 'By car, taxi or scooter'], ['boat', 'On a boat trip']] }
];

const WISH = { water: 'the clearest water', quiet: 'real peace and quiet', party: 'music and drinks', easy: 'something close and easy' };

export const wish = (want) => WISH[want];

export function pickBeach({ want, who, how }) {
  const total = (b) => b.score[want] * 2 + b.score[who];
  const ranked = Object.values(beaches).sort((a, b) => total(b) - total(a));
  const best = ranked.find((b) => b.by.includes(how));
  // Be honest when nothing they can reach really has what they asked for
  const compromise = best.score[want] <= 1;
  return { best, other: ranked.find((b) => b !== best), compromise };
}
