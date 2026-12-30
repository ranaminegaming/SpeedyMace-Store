
const CURRENCY = "PKR";

const PRODUCTS = [
  // CRATE KEYS
  { id: "samurai", name: "Samurai Crate Key", price: 999, category: "crate" },
  { id: "bloodmoon", name: "BloodMoon Crate Key", price: 799, category: "crate" },
  { id: "dragonsoul", name: "DragonSoul Crate Key", price: 699, category: "crate" },
  { id: "shadow", name: "Shadow Crate Key", price: 599, category: "crate" },
  { id: "demon", name: "Demon Crate Key", price: 499, category: "crate" },
  { id: "emperor", name: "Emperor Crate Key", price: 399, category: "crate" },
  { id: "ronin", name: "Ronin Crate Key", price: 299, category: "crate" },
  { id: "shogun", name: "Shogun Crate Key", price: 199, category: "crate" },

  // RANKS
  { id: "vip", name: "VIP Rank", price: 499, category: "rank" },
  { id: "mvp", name: "MVP Rank", price: 999, category: "rank" },
  { id: "legend", name: "LEGEND Rank", price: 1999, category: "rank" },
  { id: "king", name: "KING Rank", price: 2999, category: "rank" }
];

function formatPrice(price) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0
  }).format(price);
}
