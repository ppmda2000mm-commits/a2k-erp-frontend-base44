// Arithmetic port of MVC Content/js/general_new.js, with persistence side effects removed.
export function RD(value: number, decimals: number): number {
  if (value == null || value === 0) return 0;
  const sign = value < 0 ? -1 : 1;
  const scaled = Math.abs(value) * Math.pow(10, decimals);
  const remainder = scaled - Math.trunc(scaled);
  const epsilon = Number("0." + "0000000000".substring(0, Math.trunc(decimals) + 1) + "1");
  return (
    ((scaled - remainder + (remainder + epsilon >= 0.5 ? 1 : 0)) / Math.pow(10, decimals)) * sign
  );
}

type FooterOptions = {
  rows: number[][];
  gstIndex: number;
  inclusive: boolean;
  fixed: number;
  discount: number;
  quantity: number;
  price: number;
  discounts: number[];
  consign: number;
  ph: boolean;
  discountAmount: number;
  withholding: number;
  pwd?: number;
  decimals: number;
  country: string;
};
function calculate(o: FooterOptions) {
  let subtotal = 0,
    gstAmount = 0,
    consignAmount = 0;
  let billAmount: number;
  let totalLessTax = 0,
    totalDiscount = 0,
    withholdingTax = 0,
    pwdDiscount = 0;
  for (const row of o.rows) {
    const gross = row[o.quantity] * row[o.price];
    let net =
      gross * (1 - row[o.discounts[0]]) * (1 - row[o.discounts[1]]) * (1 - row[o.discounts[2]]);
    // Preserve PH's grouped multiplication order before subtracting PWD.
    if (o.pwd != null)
      net =
        gross *
          ((1 - row[o.discounts[0]]) * (1 - row[o.discounts[1]]) * (1 - row[o.discounts[2]])) -
        row[o.pwd];
    if (o.decimals === 4) net = RD(net, 4);
    const lineSubtotal =
      o.ph && (o.pwd != null || o.country === "PH")
        ? o.decimals === 4
          ? RD(gross, 4)
          : gross
        : net;
    subtotal = RD(subtotal, o.decimals) + RD(lineSubtotal, o.decimals);
    const tax = o.inclusive
      ? (net / (1 + row[o.gstIndex])) * row[o.gstIndex]
      : net * row[o.gstIndex];
    if (o.decimals === 4) {
      gstAmount = !o.ph && o.inclusive ? gstAmount + RD(tax, 4) : RD(gstAmount + RD(tax, 4), 4);
    } else gstAmount += o.ph ? tax : RD(tax, 8);
    consignAmount += Number(row[o.consign]) * row[o.price];
    if (o.ph) {
      const withholding = o.inclusive
        ? (net / (1 + row[o.gstIndex])) * row[o.withholding]
        : net * row[o.withholding];
      if (o.decimals === 4 || (o.pwd != null && o.inclusive))
        withholdingTax = RD(withholdingTax + RD(withholding, 4), 4);
      else withholdingTax += withholding;
      totalDiscount += row[o.discountAmount];
      if (o.pwd != null) pwdDiscount += row[o.pwd];
    }
  }
  gstAmount = (o.ph ? gstAmount : RD(gstAmount, 8)) + o.fixed;
  if (o.ph) {
    totalLessTax = subtotal - totalDiscount - (o.inclusive ? gstAmount : 0);
    billAmount = RD(totalLessTax, 2) + RD(gstAmount, 2) - RD(withholdingTax, 2);
    if (o.pwd != null) billAmount -= RD(pwdDiscount, 2);
  } else {
    totalLessTax = RD(subtotal, 2) - RD(o.discount, 2) - (o.inclusive ? RD(gstAmount, 2) : 0);
    billAmount =
      RD(subtotal, 2) - RD(o.discount, 2) + (o.inclusive ? -RD(gstAmount, 2) : RD(gstAmount, 2));
  }
  return {
    subtotal,
    gstAmount,
    billAmount,
    consignAmount,
    totalLessTax,
    totalDiscount,
    withholdingTax,
    pwdDiscount,
  };
}

// Keep the MVC positional signatures for differential verification.
export function CalFooters(
  rows: number[][],
  totalIndex: number,
  gstIndex: number,
  inclusive: boolean,
  fixed: number,
  discount: number,
  quantity: number,
  price: number,
  line1: number,
  line2: number,
  line3: number,
  consign = 0,
  ph = false,
  valueBeforeDiscount = 0,
  discountAmount = 0,
  gstAmountIndex = 0,
  withholding = 0,
  decimals = 2,
  country = "",
) {
  void [totalIndex, valueBeforeDiscount, gstAmountIndex];
  return calculate({
    rows,
    gstIndex,
    inclusive,
    fixed,
    discount,
    quantity,
    price,
    discounts: [line1, line2, line3],
    consign,
    ph,
    discountAmount,
    withholding,
    decimals,
    country,
  });
}
export function PH_CalFooters(
  rows: number[][],
  totalIndex: number,
  gstIndex: number,
  inclusive: boolean,
  fixed: number,
  discount: number,
  quantity: number,
  price: number,
  line1: number,
  line2: number,
  line3: number,
  consign = 0,
  ph = false,
  valueBeforeDiscount = 0,
  discountAmount = 0,
  gstAmountIndex = 0,
  withholding = 0,
  pwd = 0,
  decimals = 2,
  country = "",
) {
  void [totalIndex, valueBeforeDiscount, gstAmountIndex, ph];
  return calculate({
    rows,
    gstIndex,
    inclusive,
    fixed,
    discount,
    quantity,
    price,
    discounts: [line1, line2, line3],
    consign,
    ph: true,
    discountAmount,
    withholding,
    pwd,
    decimals,
    country,
  });
}
