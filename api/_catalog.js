/**
 * CB TRENDZ — Authoritative Server Master Catalog & Order Tag Codec
 *
 * Single source of truth used by both Vercel serverless routes (api/*) and
 * the local Express server (server/server.js) so client prices, names, or
 * product totals are never trusted blindly.
 */
'use strict';

const SERVER_CATALOG = {
  1: { id: 1, name: 'Kanchi cotton Saree', price: 1350, category: 'cotton', image: 'images/IMG_6513.webp', images: ['images/IMG_6513.webp', 'images/IMG_6511.webp', 'images/IMG_6510.webp'] },
  2: { id: 2, name: 'Semi silk Saree', price: 850, category: 'silk', image: 'images/Teal and Gold Banarasi Saree Fold.png' },
  3: {
    id: 3,
    name: 'Semi silk Saree',
    price: 650,
    category: 'silk',
    image: 'images/IMG_6514_enhanced_straight.webp',
    images: ['images/IMG_6514_enhanced_straight.webp', 'images/IMG_6515_enhanced_straight.webp', 'images/IMG_6516_enhanced_straight.webp'],
    colors: [
      { id: 'yellow', name: 'Mustard Yellow', hex: '#E5A510', borderHex: '#B2184B', image: 'images/IMG_6514_enhanced_straight.webp', images: ['images/IMG_6514_enhanced_straight.webp', 'images/IMG_6515_enhanced_straight.webp', 'images/IMG_6516_enhanced_straight.webp'] },
      { id: 'green', name: 'Olive Green', hex: '#7A8C18', borderHex: '#0892A5', image: 'images/green_turquoise_saree.webp', images: ['images/green_turquoise_saree.webp'] }
    ]
  },
  4: {
    id: 4,
    name: 'Daily wear Georgette Saree',
    price: 550,
    category: 'party',
    image: 'images/IMG_6523_enhanced_straight.webp',
    images: ['images/IMG_6523_enhanced_straight.webp', 'images/IMG_6524_enhanced_straight.webp'],
    colors: [
      { id: 'yellow', name: 'Mustard Yellow', label: 'Yellow', hex: '#C99A1C', borderHex: '#D4AF70', image: 'images/IMG_6523_enhanced_straight.webp', images: ['images/IMG_6523_enhanced_straight.webp', 'images/IMG_6524_enhanced_straight.webp'] },
      { id: 'red', name: 'Festive Red', label: 'Red', hex: '#A7171C', borderHex: '#D4AF70', image: 'images/IMG_6525_enhanced_straight.webp', images: ['images/IMG_6525_enhanced_straight.webp', 'images/IMG_6526_enhanced_straight.webp'] },
      { id: 'pink', name: 'Coral Pink', label: 'Pink', hex: '#E65D65', borderHex: '#D4AF70', image: 'images/IMG_6527_enhanced_straight.webp', images: ['images/IMG_6527_enhanced_straight.webp', 'images/IMG_6528_enhanced_straight.webp'] },
      { id: 'violet', name: 'Royal Violet', label: 'Violet', hex: '#3E2468', borderHex: '#D4AF70', image: 'images/IMG_6529_enhanced_straight.webp', images: ['images/IMG_6529_enhanced_straight.webp', 'images/IMG_6530_enhanced_straight.webp'] },
      { id: 'blue', name: 'Royal Blue', label: 'Blue', hex: '#162866', borderHex: '#D4AF70', image: 'images/IMG_6531_enhanced_straight.webp', images: ['images/IMG_6531_enhanced_straight.webp', 'images/IMG_6532_enhanced_straight.webp'] }
    ]
  },
  5: {
    id: 5,
    name: 'Moonga Silk Saree',
    price: 1150,
    category: 'designer',
    image: 'images/IMG_6535_enhanced_straight.webp',
    images: ['images/IMG_6535_enhanced_straight.webp', 'images/IMG_6536_enhanced_straight.webp'],
    colors: [
      { id: 'sage_green', name: 'Sage Green', label: 'Sage Green', hex: '#8FA88B', borderHex: '#4B6347', image: 'images/IMG_6535_enhanced_straight.webp', images: ['images/IMG_6535_enhanced_straight.webp', 'images/IMG_6536_enhanced_straight.webp'] },
      { id: 'lite_green', name: 'Lite Green', label: 'Lite Green', hex: '#9EC264', borderHex: '#5B8023', image: 'images/IMG_6538_enhanced_straight.webp', images: ['images/IMG_6538_enhanced_straight.webp', 'images/IMG_6539_enhanced_straight.webp'] },
      { id: 'lite_violet', name: 'Lite Violet', label: 'Lite Violet', hex: '#A48EB6', borderHex: '#5E4970', image: 'images/IMG_6542_enhanced_straight.webp', images: ['images/IMG_6542_enhanced_straight.webp', 'images/IMG_6543_enhanced_straight.webp'] }
    ]
  },
  6: { id: 6, name: 'Linen cotton sarees', price: 799, category: 'silk', image: 'images/image.png_1dbc01cd_2K.webp' },
  7: {
    id: 7,
    name: 'Shimmer linen Saree',
    price: 799,
    category: 'party',
    image: 'images/IMG_6544_enhanced_straight.webp',
    images: ['images/IMG_6544_enhanced_straight.webp', 'images/IMG_6545_enhanced_straight.webp'],
    colors: [
      { id: 'pink', name: 'Blush Pink', label: 'Pink', hex: '#D88CA3', borderHex: '#9A4B62', image: 'images/IMG_6544_enhanced_straight.webp', images: ['images/IMG_6544_enhanced_straight.webp', 'images/IMG_6545_enhanced_straight.webp'] },
      { id: 'brown', name: 'Terracotta Brown', label: 'Brown', hex: '#9B5738', borderHex: '#5C2B14', image: 'images/IMG_6547_enhanced_straight.webp', images: ['images/IMG_6547_enhanced_straight.webp', 'images/IMG_6548_enhanced_straight.webp'] },
      { id: 'orange', name: 'Lite Orange', label: 'Lite Orange', hex: '#E58C46', borderHex: '#A05118', image: 'images/IMG_6549_enhanced_straight.webp', images: ['images/IMG_6549_enhanced_straight.webp', 'images/IMG_6550_enhanced_straight.webp'] },
      { id: 'green', name: 'Meadow Green', label: 'Green', hex: '#3E8E41', borderHex: '#1F5C22', image: 'images/IMG_6551_enhanced_straight.webp', images: ['images/IMG_6551_enhanced_straight.webp', 'images/IMG_6552_enhanced_straight.webp', 'images/IMG_6553_enhanced_straight.webp', 'images/IMG_6554_enhanced_straight.webp'] }
    ]
  },
  8: { id: 8, name: 'Cotton Saree', price: 499, category: 'cotton', image: 'images/image.png_f03ac051_2K.webp' },
  9: {
    id: 9,
    name: 'Cotton Saree',
    price: 1,
    freeDelivery: true,
    category: 'cotton',
    image: 'images/IMG_6555_enhanced_straight.webp',
    images: ['images/IMG_6555_enhanced_straight.webp'],
    selectedColor: 'brown',
    colors: [
      { id: 'brown', name: 'Terracotta Brown', label: 'Brown', hex: '#8B4513', borderHex: '#D4AF70', image: 'images/IMG_6555_enhanced_straight.webp', images: ['images/IMG_6555_enhanced_straight.webp'] },
      { id: 'green', name: 'Emerald Green', label: 'Green', hex: '#1E7E34', borderHex: '#D4AF70', image: 'images/IMG_6557_enhanced_straight.webp', images: ['images/IMG_6557_enhanced_straight.webp', 'images/IMG_6558_enhanced_straight.webp'] }
    ]
  },
  10: {
    id: 10,
    name: 'Net designer saree',
    price: 2149,
    category: 'designer',
    image: 'images/IMG_6519_enhanced_straight.webp',
    images: ['images/IMG_6519_enhanced_straight.webp', 'images/IMG_6520_enhanced_straight.webp'],
    colors: [
      { id: 'green', name: 'Emerald Green', label: 'Green', hex: '#1B5E3C', borderHex: '#D4AF70', image: 'images/IMG_6519_enhanced_straight.webp', images: ['images/IMG_6519_enhanced_straight.webp', 'images/IMG_6520_enhanced_straight.webp'] },
      { id: 'red', name: 'Ruby Red', label: 'Red', hex: '#9B111E', borderHex: '#D4AF70', image: 'images/IMG_6521_enhanced_straight.webp', images: ['images/IMG_6521_enhanced_straight.webp', 'images/IMG_6522_enhanced_straight.webp'] }
    ]
  },
  11: {
    id: 11,
    name: 'Designer chiffon saree',
    price: 1249,
    category: 'designer',
    image: 'images/IMG_6559_enhanced_straight.webp',
    images: ['images/IMG_6559_enhanced_straight.webp', 'images/IMG_6560_enhanced_straight.webp'],
    colors: [
      { id: 'wine', name: 'Wine Maroon', label: 'Wine', hex: '#4A1521', borderHex: '#D4AF70', image: 'images/IMG_6559_enhanced_straight.webp', images: ['images/IMG_6559_enhanced_straight.webp', 'images/IMG_6560_enhanced_straight.webp'] },
      { id: 'pink', name: 'Rose Pink', label: 'Pink', hex: '#D96B87', borderHex: '#D4AF70', image: 'images/IMG_6561_enhanced_straight.webp', images: ['images/IMG_6561_enhanced_straight.webp', 'images/IMG_6562_enhanced_straight.webp'] },
      { id: 'violet', name: 'Soft Violet', label: 'Violet', hex: '#9B7EAA', borderHex: '#D4AF70', image: 'images/IMG_6563_enhanced_straight.webp', images: ['images/IMG_6563_enhanced_straight.webp', 'images/IMG_6564_enhanced_straight.webp'] },
      { id: 'white', name: 'Pristine White', label: 'White', hex: '#F7F5F0', borderHex: '#C5BCAB', image: 'images/IMG_6565_enhanced_straight.webp', images: ['images/IMG_6565_enhanced_straight.webp', 'images/IMG_6566_enhanced_straight.webp'] },
      { id: 'red', name: 'Cherry Red', label: 'Red', hex: '#A61732', borderHex: '#D4AF70', image: 'images/IMG_6568_enhanced_straight.webp', images: ['images/IMG_6568_enhanced_straight.webp', 'images/IMG_6569_enhanced_straight.webp'] }
    ]
  },
  12: {
    id: 12,
    name: 'Celebrity inspired cotton saree',
    price: 1059,
    category: 'cotton',
    image: 'images/IMG_6570_enhanced_straight.webp',
    images: ['images/IMG_6570_enhanced_straight.webp', 'images/IMG_6571_enhanced_straight.webp'],
    colors: [
      { id: 'violet', name: 'Royal Violet', label: 'Violet', hex: '#4B174A', borderHex: '#D4AF70', image: 'images/IMG_6570_enhanced_straight.webp', images: ['images/IMG_6570_enhanced_straight.webp', 'images/IMG_6571_enhanced_straight.webp'] },
      { id: 'black', name: 'Jet Black', label: 'Black', hex: '#1A1A1A', borderHex: '#D4AF70', image: 'images/IMG_6573_enhanced_straight.webp', images: ['images/IMG_6573_enhanced_straight.webp', 'images/IMG_6572_enhanced_straight.webp'] },
      { id: 'red', name: 'Crimson Red', label: 'Red', hex: '#99141D', borderHex: '#D4AF70', image: 'images/IMG_6574_enhanced_straight.webp', images: ['images/IMG_6574_enhanced_straight.webp', 'images/IMG_6575_enhanced_straight.webp'] },
      { id: 'blue', name: 'Sapphire Blue', label: 'Blue', hex: '#1557A8', borderHex: '#D4AF70', image: 'images/IMG_6576_enhanced_straight.webp', images: ['images/IMG_6576_enhanced_straight.webp', 'images/IMG_6577_enhanced_straight.webp'] },
      { id: 'yellow_green', name: 'Light Yellow with Green', label: 'Yellow-Green', hex: '#709E18', borderHex: '#E6CF42', image: 'images/IMG_6579_enhanced_straight.webp', images: ['images/IMG_6579_enhanced_straight.webp', 'images/IMG_6578_enhanced_straight.webp'] },
      { id: 'yellow_violet', name: 'Light Yellow with Violet', label: 'Yellow-Violet', hex: '#6A1E5C', borderHex: '#A89E18', image: 'images/IMG_6580_enhanced_straight.webp', images: ['images/IMG_6580_enhanced_straight.webp', 'images/IMG_6581_enhanced_straight.webp'] }
    ]
  },
  13: {
    id: 13,
    name: 'Kalyani cotton saree',
    price: 1050,
    category: 'cotton',
    image: 'images/IMG_6584_enhanced_straight.webp',
    images: ['images/IMG_6584_enhanced_straight.webp', 'images/IMG_6585_enhanced_straight.webp'],
    colors: [
      { id: 'green_black', name: 'Parrot Green with Black', label: 'Green & Black', hex: '#8CA818', borderHex: '#1A1A1A', image: 'images/IMG_6584_enhanced_straight.webp', images: ['images/IMG_6584_enhanced_straight.webp', 'images/IMG_6585_enhanced_straight.webp'] },
      { id: 'orange_red', name: 'Mustard Orange with Red', label: 'Red & Orange', hex: '#E5A012', borderHex: '#C2185B', image: 'images/IMG_6586_enhanced_straight.webp', images: ['images/IMG_6586_enhanced_straight.webp', 'images/IMG_6587_enhanced_straight.webp'] },
      { id: 'blue_black', name: 'Jet Black with Royal Blue', label: 'Blue & Black', hex: '#1A1A1A', borderHex: '#1976D2', image: 'images/IMG_6588_enhanced_straight.webp', images: ['images/IMG_6588_enhanced_straight.webp', 'images/IMG_6589_enhanced_straight.webp'] }
    ]
  },
  14: {
    id: 14,
    name: 'Kanchipuram handloom silk saree',
    price: 4500,
    category: 'wedding',
    image: 'images/IMG_6488_enhanced_straight.webp',
    images: ['images/IMG_6488_enhanced_straight.webp'],
    colors: [
      { id: 'magenta', name: 'Royal Magenta', label: 'Magenta', hex: '#8E1658', borderHex: '#D4AF70', image: 'images/IMG_6488_enhanced_straight.webp', images: ['images/IMG_6488_enhanced_straight.webp'] },
      { id: 'red', name: 'Crimson Red', label: 'Red', hex: '#B31828', borderHex: '#D4AF70', image: 'images/IMG_6489_enhanced_straight.webp', images: ['images/IMG_6489_enhanced_straight.webp', 'images/IMG_6490_enhanced_straight.webp'] },
      { id: 'green_border', name: 'Copper with Mint Green Border', label: 'Light Green Border', hex: '#6B2337', borderHex: '#38B29C', image: 'images/IMG_6491_enhanced_straight.webp', images: ['images/IMG_6491_enhanced_straight.webp', 'images/IMG_6492_enhanced_straight.webp'] }
    ]
  },
  15: {
    id: 15,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6493_enhanced_straight.webp',
    images: ['images/IMG_6493_enhanced_straight.webp', 'images/IMG_6494_enhanced_straight.webp'],
    colors: [
      { id: 'red_mint', name: 'Crimson Red with Mint Border', label: 'Red & Mint', hex: '#B31828', borderHex: '#4CB8A5', image: 'images/IMG_6493_enhanced_straight.webp', images: ['images/IMG_6493_enhanced_straight.webp', 'images/IMG_6494_enhanced_straight.webp'] },
      { id: 'lite_green', name: 'Emerald Green with Maroon Border', label: 'Lite Green', hex: '#1D7A56', borderHex: '#8B1E2D', image: 'images/IMG_6495_enhanced_straight.webp', images: ['images/IMG_6495_enhanced_straight.webp', 'images/IMG_6496_enhanced_straight.webp'] }
    ]
  },
  16: {
    id: 16,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6498_enhanced_straight.webp',
    images: ['images/IMG_6498_enhanced_straight.webp', 'images/IMG_6497_enhanced_straight.webp'],
    colors: [
      { id: 'violet_green', name: 'Royal Violet with Sea Green Border', label: 'Violet & Green', hex: '#3E1854', borderHex: '#2BAE92', image: 'images/IMG_6498_enhanced_straight.webp', images: ['images/IMG_6498_enhanced_straight.webp', 'images/IMG_6497_enhanced_straight.webp'] },
      { id: 'yellow_maroon', name: 'Mustard Yellow with Maroon Border', label: 'Yellow', hex: '#DCA212', borderHex: '#7E1628', image: 'images/IMG_6499_enhanced_straight.webp', images: ['images/IMG_6499_enhanced_straight.webp', 'images/IMG_6500_enhanced_straight.webp'] }
    ]
  },
  17: {
    id: 17,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6502_enhanced_straight.webp',
    images: ['images/IMG_6502_enhanced_straight.webp', 'images/IMG_6505_enhanced_straight.webp', 'images/IMG_6506_enhanced_straight.webp'],
    colors: [
      { id: 'mustard_purple', name: 'Mustard Yellow with Royal Purple Border', label: 'Mustard & Purple', hex: '#C59A1A', borderHex: '#4A1D65', image: 'images/IMG_6502_enhanced_straight.webp', images: ['images/IMG_6502_enhanced_straight.webp', 'images/IMG_6505_enhanced_straight.webp', 'images/IMG_6506_enhanced_straight.webp'] }
    ]
  },
  18: {
    id: 18,
    name: 'Semi silk saree',
    price: 1050,
    category: 'silk',
    image: 'images/IMG_6507_enhanced_straight.webp',
    images: ['images/IMG_6507_enhanced_straight.webp', 'images/IMG_6508_enhanced_straight.webp'],
    colors: [
      { id: 'rani_pink', name: 'Rani Pink with Copper & Green Border', label: 'Rani Pink', hex: '#D81B60', borderHex: '#B87333', image: 'images/IMG_6507_enhanced_straight.webp', images: ['images/IMG_6507_enhanced_straight.webp', 'images/IMG_6508_enhanced_straight.webp'] }
    ]
  },
  19: {
    id: 19,
    name: 'Semi modal silk saree',
    price: 1100,
    category: 'party',
    image: 'images/IMG_6483.webp',
    images: ['images/IMG_6483.webp', 'images/IMG_6484.webp'],
    colors: [
      { id: 'black', name: 'Jet Black with Gold Mirror Border', label: 'Black', hex: '#181818', borderHex: '#D4AF70', image: 'images/IMG_6483.webp', images: ['images/IMG_6483.webp', 'images/IMG_6484.webp'] }
    ]
  },
  20: {
    id: 20,
    name: 'Crush chiffon saree',
    price: 750,
    category: 'party',
    image: 'images/IMG_6477.webp',
    images: ['images/IMG_6477.webp'],
    colors: [
      { id: 'mauve', name: 'Mauve Rose', label: 'Mauve', hex: '#B85278', borderHex: '#D4AF70', image: 'images/IMG_6477.webp', images: ['images/IMG_6477.webp'] },
      { id: 'yellow', name: 'Mustard Yellow', label: 'Yellow', hex: '#D4B826', borderHex: '#D4AF70', image: 'images/IMG_6479.webp', images: ['images/IMG_6479.webp'] },
      { id: 'sky_blue', name: 'Sky Blue', label: 'Sky Blue', hex: '#5B9BB0', borderHex: '#D4AF70', image: 'images/IMG_6480.webp', images: ['images/IMG_6480.webp'] },
      { id: 'violet', name: 'Royal Violet', label: 'Violet', hex: '#4A1E5C', borderHex: '#D4AF70', image: 'images/IMG_6481.webp', images: ['images/IMG_6481.webp', 'images/IMG_6482.webp'] }
    ]
  },
  21: {
    id: 21,
    name: 'Semi silk saree',
    price: 850,
    category: 'silk',
    image: 'images/IMG_6475.webp',
    images: ['images/IMG_6475.webp', 'images/IMG_6474.webp', 'images/IMG_6476.webp'],
    colors: [
      { id: 'purple', name: 'Royal Purple with Golden Zari', label: 'Purple', hex: '#4B2163', borderHex: '#D4AF70', image: 'images/IMG_6475.webp', images: ['images/IMG_6475.webp', 'images/IMG_6474.webp', 'images/IMG_6476.webp'] },
      { id: 'pink', name: 'Rani Pink with Golden Zari', label: 'Pink', hex: '#B82860', borderHex: '#D4AF70', image: 'images/IMG_6472.webp', images: ['images/IMG_6472.webp', 'images/IMG_6473.webp'] }
    ]
  },
  22: {
    id: 22,
    name: 'Semi banarasi saree',
    price: 1100,
    category: 'silk',
    image: 'images/IMG_6467.webp',
    images: ['images/IMG_6467.webp', 'images/image.webp'],
    colors: [
      { id: 'royal_blue', name: 'Royal Blue with Turquoise Cyan Border', label: 'Royal Blue', hex: '#183884', borderHex: '#18A2B8', image: 'images/IMG_6467.webp', images: ['images/IMG_6467.webp', 'images/image.webp'] }
    ]
  },
  23: {
    id: 23,
    name: 'Golden soft tissue saree',
    price: 850,
    category: 'silk',
    image: 'images/IMG_6471.webp',
    images: ['images/IMG_6471.webp', 'images/IMG_6470.webp'],
    colors: [
      { id: 'gold', name: 'Metallic Champagne Gold', label: 'Gold', hex: '#D4AF37', borderHex: '#E6CA65', image: 'images/IMG_6471.webp', images: ['images/IMG_6471.webp', 'images/IMG_6470.webp'] }
    ]
  },
  24: {
    id: 24,
    name: 'Bridal tissue pure silk saree',
    price: 4499,
    category: 'silk',
    image: 'images/IMG_6485.webp',
    images: ['images/IMG_6485.webp', 'images/IMG_6486.webp'],
    colors: [
      { id: 'gold_purple', name: 'Champagne Gold with Royal Purple Border', label: 'Gold & Purple', hex: '#D1C27D', borderHex: '#521469', image: 'images/IMG_6485.webp', images: ['images/IMG_6485.webp', 'images/IMG_6486.webp'] }
    ]
  }
};

function getAllowedImagesForProduct(product) {
  const allowed = new Set();
  if (!product) return allowed;
  if (product.image) allowed.add(product.image);
  if (Array.isArray(product.images)) product.images.forEach(img => allowed.add(img));
  if (Array.isArray(product.colors)) {
    product.colors.forEach(c => {
      if (c.image) allowed.add(c.image);
      if (Array.isArray(c.images)) c.images.forEach(img => allowed.add(img));
    });
  }
  return allowed;
}

function resolveCatalogImage(product, requestedImage) {
  if (!product) return 'images/IMG_6555_enhanced_straight.webp';
  const candidate = String(requestedImage || '').trim();
  const allowed = getAllowedImagesForProduct(product);
  if (candidate && allowed.has(candidate)) {
    return candidate;
  }
  return product.image;
}

function isTamilNaduState(state) {
  const norm = String(state || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!norm) return true;
  return norm.includes('tamilnadu') || norm === 'tn' || norm === 'tamil';
}

/**
 * Computes delivery charge on server side:
 * - Tamil Nadu: ₹80 per saree (1 saree = ₹80, 2 sarees = ₹160, ...)
 * - Other states: ₹200 flat
 */
function calculateDeliveryCharge(totalQty = 1, state = '') {
  const qty = parseInt(totalQty, 10) || 0;
  if (qty <= 0) return 0;
  return isTamilNaduState(state) ? (80 * qty) : 200;
}

/**
 * Strictly validates cart items against SERVER_CATALOG and computes authoritative totals.
 */
function verifyCartItems(items, state = '') {
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Shopping cart is empty.');
  }

  let subtotalInINR = 0;
  let chargeableQty = 0;
  const verifiedItems = items.map(item => {
    const product = SERVER_CATALOG[item.id];
    if (!product) {
      throw new Error(`Product with ID ${item.id} does not exist in catalog.`);
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    const itemTotal = product.price * qty;
    subtotalInINR += itemTotal;
    if (!product.freeDelivery) {
      chargeableQty += qty;
    }
    const verifiedImage = resolveCatalogImage(product, item.image);

    return {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      itemTotal,
      image: verifiedImage
    };
  });

  const deliveryCharge = calculateDeliveryCharge(chargeableQty, state);
  const totalInINR = subtotalInINR + deliveryCharge;

  return {
    verifiedItems,
    subtotalInINR,
    deliveryCharge,
    totalInINR,
    totalInPaise: totalInINR * 100
  };
}

function sanitizeTagField(val, maxLen = 120) {
  return String(val || '')
    .replace(/[\r\n|{}<>"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Packs trusted verified items & customer/delivery metadata into <= 8 Cashfree order_tags keys
 * without JSON braces or quotes (which Cashfree PG API rejects in order_tags).
 */
function buildCashfreeOrderTags(verifiedItems, customer, deliveryCharge, orderCreatedAt) {
  const packedEntries = verifiedItems.map(it => `${it.id}~${it.quantity}~${it.image}`);
  const chunks = [];
  let current = '';
  for (const entry of packedEntries) {
    const candidate = current ? `${current};${entry}` : entry;
    if (candidate.length <= 250) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = entry.slice(0, 250);
    }
  }
  if (current) chunks.push(current);

  const itemsSummary = sanitizeTagField(
    verifiedItems.map(it => `${it.name} (x${it.quantity} - Rs.${it.itemTotal})`).join(', '),
    250
  );

  const cust = customer || {};
  const cleanPhone = String(cust.phone || '').replace(/\D/g, '').slice(-10);
  const custName = sanitizeTagField(cust.name || 'Valued Customer', 70);
  const custEmail = sanitizeTagField(cust.email || '', 80);
  const addrText = sanitizeTagField(cust.address || 'N/A', 120);
  const cityText = sanitizeTagField(cust.city || '', 40);
  const stateText = sanitizeTagField(cust.state || '', 40);
  const pinText = String(cust.pincode || '').replace(/\D/g, '').slice(0, 10);
  const deliveryFee = Number(deliveryCharge || 0);

  const tags = {
    items_1: (chunks[0] || '').slice(0, 250),
    items_summary: itemsSummary || 'CB Trendz Saree',
    photo_path: String((verifiedItems[0] && verifiedItems[0].image) || 'images/IMG_6555_enhanced_straight.webp').slice(0, 250),
    cust_info: `${custName}|${cleanPhone}|${custEmail}`.slice(0, 250),
    addr_info: `${addrText}|${cityText}|${stateText}|${pinText}|${deliveryFee}`.slice(0, 250),
    order_ts: String(orderCreatedAt || new Date().toISOString()).slice(0, 40)
  };

  if (chunks[1]) {
    tags.items_2 = chunks[1].slice(0, 250);
  }
  return tags;
}

function tryParseJson(str) {
  if (!str || typeof str !== 'string') return null;
  try {
    return JSON.parse(str);
  } catch (_) {
    return null;
  }
}

/**
 * Reconstructs trusted multi-item order details & customer metadata from Cashfree order_tags
 * using SERVER_CATALOG as the authority for product names & prices.
 */
function reconstructOrderFromCashfree(orderData = {}) {
  const tags = orderData.order_tags || {};
  const cfCust = orderData.customer_details || {};

  const rawItemsStr = [tags.items_1, tags.items_2].filter(Boolean).join(';');
  const items = [];

  if (rawItemsStr) {
    for (const part of rawItemsStr.split(';')) {
      const [idStr, qtyStr, imgPath] = part.split('~');
      const id = parseInt(idStr, 10);
      const product = SERVER_CATALOG[id];
      if (!product) continue;
      const quantity = Math.max(1, parseInt(qtyStr, 10) || 1);
      const image = resolveCatalogImage(product, imgPath);
      items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity,
        itemTotal: product.price * quantity,
        image
      });
    }
  }

  const custParts = typeof tags.cust_info === 'string' ? tags.cust_info.split('|') : [];
  const addrParts = typeof tags.addr_info === 'string' ? tags.addr_info.split('|') : [];
  const custMeta = tryParseJson(tags.cust_meta) || {};
  const addrMeta = tryParseJson(tags.addr_meta) || {};

  const subtotalInINR = items.reduce((sum, it) => sum + it.itemTotal, 0);
  const totalParsedQty = items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0) || 1;
  const parsedDelivery = addrParts[4] !== undefined && addrParts[4] !== ''
    ? Number(addrParts[4])
    : (typeof addrMeta.d === 'number' ? addrMeta.d : calculateDeliveryCharge(totalParsedQty, state));
  const deliveryCharge = Number.isFinite(parsedDelivery) ? parsedDelivery : 0;
  const trustedTotalInINR = items.length > 0 ? (subtotalInINR + deliveryCharge) : null;

  const rawEmail = custParts[2] || custMeta.e || tags.cust_email || cfCust.customer_email || '';
  const cleanEmail = rawEmail && !String(rawEmail).endsWith('@cbtrendz.com') ? rawEmail : '';

  const customer = {
    name: custParts[0] || custMeta.n || tags.cust_name || cfCust.customer_name || 'Customer',
    phone: custParts[1] || custMeta.p || tags.cust_phone || cfCust.customer_phone || '',
    email: cleanEmail,
    address: addrParts[0] || addrMeta.a || tags.cust_address || 'N/A',
    city: addrParts[1] || addrMeta.c || tags.cust_city || '',
    state: addrParts[2] || addrMeta.s || tags.cust_state || '',
    pincode: addrParts[3] || addrMeta.z || tags.cust_pin || ''
  };

  return {
    items,
    subtotalInINR: items.length > 0 ? subtotalInINR : Number(orderData.order_amount || 0),
    deliveryCharge,
    trustedTotalInINR,
    customer,
    orderCreatedAt: tags.order_ts || orderData.created_at || null
  };
}

module.exports = {
  SERVER_CATALOG,
  verifyCartItems,
  resolveCatalogImage,
  calculateDeliveryCharge,
  buildCashfreeOrderTags,
  reconstructOrderFromCashfree
};
