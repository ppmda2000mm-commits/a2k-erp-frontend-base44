export type CustomerDiscountGroups = {
  company: string;
  customerCode: string;
  enabled: boolean;
  rows: {
    code: string;
    imGroup: string;
    discount: number | null;
    addDist: number | null;
    addDist2: number | null;
    exchangeRate: number | null;
    roundOff: boolean;
  }[];
};
