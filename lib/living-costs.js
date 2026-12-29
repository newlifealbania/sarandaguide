// Monthly planning figures in euros: [careful, comfortable].
// Same numbers as page 11 of the Moving to Saranda guide. Change both together.
export const costs = {
  1: {
    rent: [350, 550],
    items: [
      ['Electricity and water', 50, 90],
      ['Internet and phone', 25, 35],
      ['Groceries', 170, 250],
      ['Eating out and coffee', 60, 150],
      ['Health insurance', 40, 100],
      ['Local transport', 20, 50],
      ['Fun, clothes and other', 60, 150]
    ]
  },
  2: {
    rent: [400, 700],
    items: [
      ['Electricity and water', 60, 110],
      ['Internet and phone', 35, 50],
      ['Groceries', 280, 400],
      ['Eating out and coffee', 100, 250],
      ['Health insurance', 80, 200],
      ['Local transport', 30, 70],
      ['Fun, clothes and other', 100, 250]
    ]
  }
};

// style: 0 careful, 0.5 in between, 1 comfortable
export function estimate(people, rent, style) {
  const rows = costs[people].items.map(([name, low, high]) => [
    name,
    Math.round((low + (high - low) * style) / 5) * 5
  ]);
  return { rows, total: rent + rows.reduce((s, r) => s + r[1], 0) };
}
