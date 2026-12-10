// Library sections, shared by the browser and the API

export const LIBRARY_KINDS = ["top", "bottom", "other", "skincare", "essential"];

export const KIND_LABEL = {
  top: "Tops",
  bottom: "Bottoms",
  other: "Others",
  skincare: "Skincare",
  essential: "Essentials",
};

export const KIND_HINT = {
  top: "T-shirts, shirts, hoodies, jackets",
  bottom: "Jeans, trousers, shorts, skirts",
  other: "Shoes, watches, belts, accessories",
  skincare: "Face wash, sunscreen, perfume, hair care",
  essential: "Charger, wallet, headphones, documents",
};

// Which library sections can go into which package category type
export const KINDS_FOR_CATEGORY = {
  outfits: ["top", "bottom", "other"],
  skincare: ["skincare"],
  other: ["essential"],
  custom: LIBRARY_KINDS,
};
