export const minimumComparisonProducts = 2;
export const comparisonBatchSize = 25;

export type ComparisonProduct = {
  slug: string;
  name: string;
  category: string;
  image: string | null;
  price: string;
  inStock: boolean;
  specifications: string[];
};
