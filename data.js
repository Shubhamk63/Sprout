export const groceries = [
  "Spinach",
  "Milk",
  "Tomato",
  "Bread",
  "Avocado",
  "Paneer",
  "Carrot",
  "Egg",
  "Banana",
  "Yogurt",
  "Pasta",
  "Broccoli",
  "Apple",
  "Lemon",
  "Grains",
];
export const tips = [
  "Keep dry in a lined container in the fridge. Wash just before eating.",
  "Keep chilled on an inside shelf. Close the cap promptly after pouring.",
  "Ripen at room temperature. Refrigerate cut tomatoes promptly in a covered container.",
  "Keep tightly wrapped and freeze extra slices. Discard the whole loaf if mould appears.",
  "Ripen on the counter and refrigerate when ripe. Cover and chill cut halves.",
  "Keep refrigerated in a sealed container and check the after-opening instructions.",
  "Remove green tops and refrigerate in the vegetable drawer.",
  "Keep refrigerated in the original carton, away from the fridge door.",
  "Keep away from other fruit to slow ripening. Peel and freeze ripe extras.",
  "Refrigerate promptly and use a clean spoon each time.",
  "Store dry pasta in a sealed jar in a cool cupboard. Refrigerate cooked pasta promptly.",
  "Refrigerate unwashed in a loosely closed bag. Keep away from ripening apples.",
  "Keep in the fridge away from leafy greens to slow ripening.",
  "Keep whole lemons in the fridge. Cover and chill cut halves.",
  "Keep dry grains in airtight containers away from heat and moisture.",
];
export const kinds = [
  "Produce",
  "Dairy",
  "Produce",
  "Bakery",
  "Produce",
  "Dairy",
  "Produce",
  "Other",
  "Produce",
  "Dairy",
  "Pantry",
  "Produce",
  "Produce",
  "Produce",
  "Pantry",
];
export const locations = ["Fridge", "Pantry", "Freezer", "Counter", "Other"];
export const types = ["Use-by", "Best-before", "Personal reminder", "Unknown"];
export const units = ["g", "kg", "ml", "L", "pcs", "slices", "packs"];
export const recipes = [
  [
    "Creamy Spinach & Tomato Pasta",
    20,
    [0, 1, 2, 10],
    "180 g penne, 100 g spinach, 150 g cherry tomatoes, 120 ml milk, 1 tsp flour, 1 tbsp olive oil, 2 garlic cloves, parmesan, salt and pepper.",
    [
      "Boil penne in salted water according to the packet. Drain and reserve a little pasta water.",
      "Sauté chopped garlic and halved tomatoes in oil for 3 minutes. Stir in flour for a minute.",
      "Slowly stir in milk. Simmer until thickened, then wilt the spinach in the sauce.",
      "Toss in pasta, loosen with pasta water and finish with parmesan and pepper.",
    ],
  ],
  [
    "Palak Paneer",
    30,
    [0, 5],
    "250 g spinach, 200 g paneer, 1 onion, 2 garlic cloves, 1 tsp cumin, ½ tsp garam masala, 1 tbsp oil, 2 tbsp cream and salt.",
    [
      "Blanch washed spinach in boiling water for 2 minutes. Cool and blend with a little water.",
      "Heat oil, toast cumin and soften chopped onion and garlic. Stir in the spinach and spices.",
      "Add cubed paneer and salt. Simmer for 5 minutes until hot throughout. Swirl in cream.",
    ],
  ],
  [
    "Tomato Avocado Toast",
    10,
    [3, 4, 2, 13],
    "4 bread slices, 1 ripe avocado, 2 tomatoes, ½ lemon, olive oil, herbs, pepper and salt.",
    [
      "Toast the bread until golden. Wash and slice the tomatoes.",
      "Mash avocado with lemon juice, salt and pepper. Spread over the toast.",
      "Top with tomatoes, herbs and a drizzle of olive oil. Serve immediately.",
    ],
  ],
  [
    "Lemon Vegetable Poha",
    15,
    [6, 13],
    "1½ cups thick poha, 1 chopped carrot, ½ cup peas, ½ lemon, 2 tbsp peanuts, ½ tsp each mustard seeds and turmeric, 1 tbsp oil, coriander and salt.",
    [
      "Rinse poha briefly and drain. Set aside to soften.",
      "Heat oil, pop the mustard seeds and toast peanuts. Add carrot and peas and cook until tender.",
      "Stir in turmeric, salt and poha. Cover and steam until hot, about 3 minutes. Finish with lemon and coriander.",
    ],
  ],
];
export function date(offset = 0, base) {
  const d = base ? new Date(base + "T12:00:00") : new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function deadline(x) {
  return [x.exp, x.open && +x.after ? date(+x.after, x.open) : ""]
    .filter(Boolean)
    .sort()[0];
}
export const days = (x) =>
  deadline(x)
    ? (Date.parse(deadline(x)) - Date.parse(date())) / 86400000
    : Infinity;
export const id = () => crypto.getRandomValues(new Uint32Array(4)).join("-");
export function starter(demo) {
  const db = {
    name: demo ? "Shubham" : "",
    house: demo ? "Shubham’s kitchen" : "My kitchen",
    role: "Home cook",
    items: [],
    log: [],
    list: [],
    saved: [],
  };
  if (!demo) return db;
  const rows = [
    ["Baby spinach", 150, 0, 0, 45, 70],
    ["Fresh milk", 500, 2, 1, 32, 200],
    ["Cherry tomatoes", 250, 0, 2, 65, 60],
    ["Whole wheat bread", 6, 5, 3, 35, 2],
    ["Avocado", 2, 4, 5, 130],
    ["Paneer", 200, 0, 6, 90],
    ["Carrots", 400, 0, 8, 32],
    ["Eggs", 6, 4, 10, 48],
    ["Bananas", 4, 4, 4, 28],
    ["Greek yogurt", 300, 0, 7, 95],
    ["Penne pasta", 500, 0, 80, 130],
    ["Lemons", 3, 4, 12, 15],
  ];
  db.items = rows.map(([name, qty, u, d, price, rate], i) => ({
    id: id(),
    name,
    qty,
    unit: units[u],
    exp: date(i === 1 ? 4 : d),
    type:
      i === 1 || i === 5
        ? "Use-by"
        : [3, 9, 10].includes(i)
          ? "Best-before"
          : "Personal reminder",
    open: i === 1 ? date(-1) : "",
    after: i === 1 ? 2 : "",
    rate: rate || "",
    price,
    place: [3, 10].includes(i)
      ? "Pantry"
      : [4, 8].includes(i)
        ? "Counter"
        : "Fridge",
    kind: kinds[i === 11 ? 13 : i],
    notes: "",
  }));
  db.log = [0, 1, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 1, 2, 0].map((i, j) => ({
    ...db.items[i],
    id: id(),
    when: date(-1 - Math.floor(j / 2)),
    waste: j === 3 || j === 14,
  }));
  return db;
}
