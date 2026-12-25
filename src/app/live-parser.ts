import { Product } from './models';

export interface ParsedComment {
  ok: boolean;
  product?: Product;
  size?: string;
  color?: string;
  quantity: number;
  reason?: string;
}

/** Parse live order shorthand while preserving unclear comments for manual review. */
export function parseLiveComment(raw: string, products: Product[]): ParsedComment {
  const digits: Record<string, string> = {
    '០': '0',
    '១': '1',
    '២': '2',
    '៣': '3',
    '៤': '4',
    '៥': '5',
    '៦': '6',
    '៧': '7',
    '៨': '8',
    '៩': '9',
  };
  const input = raw
    .trim()
    .replace(/[០-៩]/g, (d) => digits[d] ?? d)
    .replace(/\s+/g, ' ');
  const aliases: Record<string, string> = {
    ខ្មៅ: 'black',
    ពណ៌ខ្មៅ: 'black',
    ស: 'white',
    ពណ៌ស: 'white',
    សរ: 'white',
    ខៀវ: 'blue',
    ពណ៌ខៀវ: 'blue',
    ត្នោត: 'beige',
    បន៍ត្នោត: 'beige',
    តូច: 'S',
    មធ្យម: 'M',
    ធំ: 'L',
    ធំៗ: 'XL',
  };
  const tokens = input
    .split(' ')
    .filter(Boolean)
    .map((token) => aliases[token.toLowerCase()] ?? token);
  if (tokens.length < 2) return { ok: false, quantity: 1, reason: 'ខ្វះលេខម៉ូដ ឬទំហំ' };
  const product = products.find(
    (p) =>
      p.liveCode.toLowerCase() === tokens[0].toLowerCase() ||
      p.sku.toLowerCase() === tokens[0].toLowerCase(),
  );
  if (!product) return { ok: false, quantity: 1, reason: 'រកមិនឃើញលេខម៉ូដ' };
  const colors = [...new Set(product.variants.map((v) => v.color.toLowerCase()))];
  const sizes = [...new Set(product.variants.map((v) => v.size.toUpperCase()))];
  const rest = tokens.slice(1);
  let quantity = 1;
  const last = rest.at(-1) ?? '';
  if (/^\d+$/.test(last)) quantity = Math.max(1, Number(rest.pop()));
  const sizeIndex = rest.findIndex((t) => sizes.includes(t.toUpperCase()));
  const colorIndex = rest.findIndex((t) => colors.includes(t.toLowerCase()));
  const size = sizeIndex >= 0 ? rest[sizeIndex].toUpperCase() : undefined;
  const color = colorIndex >= 0 ? rest[colorIndex].toLowerCase() : undefined;
  if (!size) return { ok: false, product, quantity, reason: 'សូមបញ្ជាក់ size' };
  if (
    colorIndex >= 0 &&
    !product.variants.some((v) => v.size.toUpperCase() === size && v.color.toLowerCase() === color)
  )
    return { ok: false, product, quantity, reason: 'ពណ៌ និង size មិនត្រូវគ្នា' };
  if (
    !product.variants.some(
      (v) => v.size.toUpperCase() === size && (!color || v.color.toLowerCase() === color),
    )
  )
    return { ok: false, product, quantity, reason: 'មិនមាន variant នេះទេ' };
  return { ok: true, product, size, color, quantity };
}
