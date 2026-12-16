import milk from "@/assets/art/milk-whole.svg";
import croissant from "@/assets/art/croissant.svg";
import strawberries from "@/assets/art/strawberries.svg";
import orangeJuice from "@/assets/art/orange-juice.svg";
import yogurt from "@/assets/art/yogurt-strawberry.svg";
import honey from "@/assets/art/honey.svg";
import chocolate from "@/assets/art/milk-chocolate.svg";
import salmon from "@/assets/art/salmon.svg";
import popsicles from "@/assets/art/popsicles.svg";
import avocado from "@/assets/art/avocado.svg";

export interface AisleLook {
  art: string;
  /** pastel tile colour, matching the illustration backgrounds */
  tint: string;
  blurb: string;
}

const LOOKS: Record<string, AisleLook> = {
  dairy: { art: milk, tint: "#EAF2FB", blurb: "Milk & cheese" },
  chilled: { art: yogurt, tint: "#EAF2FB", blurb: "Yogurt, eggs & butter" },
  bakery: { art: croissant, tint: "#FBF1E1", blurb: "Baked every morning" },
  produce: { art: strawberries, tint: "#FDECE6", blurb: "Fruit & vegetables" },
  beverages: { art: orangeJuice, tint: "#E3F4F3", blurb: "Juices, coffee & fizz" },
  pantry: { art: honey, tint: "#F6F0E5", blurb: "Pasta, oils & spreads" },
  "snacks & sweets": { art: chocolate, tint: "#FCEBF2", blurb: "Chips, chocolate & nuts" },
  "meat & fish": { art: salmon, tint: "#FBEAE7", blurb: "Butcher & fishmonger" },
  frozen: { art: popsicles, tint: "#E8F4FC", blurb: "Ice cream & pizza" },
};

/** Visual identity of a category tile. Unknown categories (added by staff) get a neutral look. */
export function aisleLook(name: string, description?: string): AisleLook {
  return LOOKS[name.trim().toLowerCase()] ?? { art: avocado, tint: "#E7F5EA", blurb: description || "Fresh picks" };
}
