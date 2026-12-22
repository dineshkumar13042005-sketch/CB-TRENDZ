/**
 * CB TRENDZ — Ladies Fashion & Accessories
 * Core JavaScript Engine (Matching Mockup with Full Interactivity)
 */

'use strict';

/* ============================================================
   1. STORE CONFIGURATION & PRODUCT DATABASE
   ============================================================ */
const STORE_CONFIG = {
  name: 'CB TRENDZ',
  tagline: 'Ladies Fashion & Accessories',
  whatsappNumber: '918778522690',
  currencySymbol: '₹',
  itemsPerPage: 8
};

// Saree Products Collection
const PRODUCTS = [
  {
    id: 1,
    name: 'Kanchi cotton Saree',
    price: 1350,
    category: 'cotton',
    isBestSeller: true,
    badge: 'Best Seller',
    stockLeft: 0,
    isOutOfStock: true,
    image: 'images/IMG_6513.webp',
    images: [
      'images/IMG_6513.webp',
      'images/IMG_6511.webp',
      'images/IMG_6510.webp'
    ],
    description: 'Exquisite authentic Kanchipuram pure silk saree with heavy golden zari pallu and intricate border weave. Ideal for weddings and grand festive celebrations.'
  },
  {
    id: 2,
    name: 'Semi silk Saree',
    price: 850,
    category: 'silk',
    stockLeft: 4,
    image: 'images/Teal and Gold Banarasi Saree Fold.png',
    description: 'Traditional off-white Kerala Kasavu cotton saree featuring a vibrant bottle green border with delicate golden thread accents.'
  },
  {
    id: 3,
    name: 'Semi silk Saree',
    price: 650,
    category: 'silk',
    image: 'images/IMG_6514_enhanced_straight.webp',
    images: [
      'images/IMG_6514_enhanced_straight.webp',
      'images/IMG_6515_enhanced_straight.webp',
      'images/IMG_6516_enhanced_straight.webp'
    ],
    selectedColor: 'yellow',
    colors: [
      {
        id: 'yellow',
        name: 'Mustard Yellow',
        label: 'Yellow',
        hex: '#E5A510',
        borderHex: '#B2184B',
        image: 'images/IMG_6514_enhanced_straight.webp',
        images: [
          'images/IMG_6514_enhanced_straight.webp',
          'images/IMG_6515_enhanced_straight.webp',
          'images/IMG_6516_enhanced_straight.webp'
        ]
      },
      {
        id: 'green',
        name: 'Olive Green',
        label: 'Green',
        hex: '#7A8C18',
        borderHex: '#0892A5',
        image: 'images/green_turquoise_saree.webp',
        images: [
          'images/green_turquoise_saree.webp'
        ]
      }
    ],
    description: 'Gorgeous semi-silk saree adorned with rich golden buttas and elegant zari woven border. Available in vibrant Olive Green with Cyan-Teal border and Mustard Yellow with Rani Pink border. Lightweight, graceful, and perfect for festivals and special celebrations.'
  },
  {
    id: 4,
    name: 'Daily wear Georgette Saree',
    price: 550,
    category: 'party',
    badge: 'Our Choice',
    badgeType: 'our-choice',
    image: 'images/IMG_6523_enhanced_straight.webp',
    images: [
      'images/IMG_6523_enhanced_straight.webp',
      'images/IMG_6524_enhanced_straight.webp'
    ],
    selectedColor: 'yellow',
    colors: [
      {
        id: 'yellow',
        name: 'Mustard Yellow',
        label: 'Yellow',
        hex: '#C99A1C',
        borderHex: '#D4AF70',
        image: 'images/IMG_6523_enhanced_straight.webp',
        images: [
          'images/IMG_6523_enhanced_straight.webp',
          'images/IMG_6524_enhanced_straight.webp'
        ]
      },
      {
        id: 'red',
        name: 'Festive Red',
        label: 'Red',
        hex: '#A7171C',
        borderHex: '#D4AF70',
        image: 'images/IMG_6525_enhanced_straight.webp',
        images: [
          'images/IMG_6525_enhanced_straight.webp',
          'images/IMG_6526_enhanced_straight.webp'
        ]
      },
      {
        id: 'pink',
        name: 'Coral Pink',
        label: 'Pink',
        hex: '#E65D65',
        borderHex: '#D4AF70',
        image: 'images/IMG_6527_enhanced_straight.webp',
        images: [
          'images/IMG_6527_enhanced_straight.webp',
          'images/IMG_6528_enhanced_straight.webp'
        ]
      },
      {
        id: 'violet',
        name: 'Royal Violet',
        label: 'Violet',
        hex: '#3E2468',
        borderHex: '#D4AF70',
        image: 'images/IMG_6529_enhanced_straight.webp',
        images: [
          'images/IMG_6529_enhanced_straight.webp',
          'images/IMG_6530_enhanced_straight.webp'
        ]
      },
      {
        id: 'blue',
        name: 'Royal Blue',
        label: 'Blue',
        hex: '#162866',
        borderHex: '#D4AF70',
        image: 'images/IMG_6531_enhanced_straight.webp',
        images: [
          'images/IMG_6531_enhanced_straight.webp',
          'images/IMG_6532_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Charming daily wear georgette saree crafted with soft lightweight fabric, vibrant hibiscus floral digital prints, and subtle gold zari border weave. Comes with matching blouse piece. Available in Mustard Yellow, Festive Red, Coral Pink, Royal Violet, and Royal Blue.'
  },
  {
    id: 5,
    name: 'Moonga Silk Saree',
    price: 1150,
    category: 'designer',
    image: 'images/IMG_6535_enhanced_straight.webp',
    images: [
      'images/IMG_6535_enhanced_straight.webp',
      'images/IMG_6536_enhanced_straight.webp'
    ],
    selectedColor: 'sage_green',
    colors: [
      {
        id: 'sage_green',
        name: 'Sage Green',
        label: 'Sage Green',
        hex: '#8FA88B',
        borderHex: '#4B6347',
        image: 'images/IMG_6535_enhanced_straight.webp',
        images: [
          'images/IMG_6535_enhanced_straight.webp',
          'images/IMG_6536_enhanced_straight.webp'
        ]
      },
      {
        id: 'lite_green',
        name: 'Lite Green',
        label: 'Lite Green',
        hex: '#9EC264',
        borderHex: '#5B8023',
        image: 'images/IMG_6538_enhanced_straight.webp',
        images: [
          'images/IMG_6538_enhanced_straight.webp',
          'images/IMG_6539_enhanced_straight.webp'
        ]
      },
      {
        id: 'lite_violet',
        name: 'Lite Violet',
        label: 'Lite Violet',
        hex: '#A48EB6',
        borderHex: '#5E4970',
        image: 'images/IMG_6542_enhanced_straight.webp',
        images: [
          'images/IMG_6542_enhanced_straight.webp',
          'images/IMG_6543_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Exquisite authentic Amor Munga Silk Saree featuring delicate handloom texture, elegant botanical floral motif prints, contrasting woven border stripes, and rich hand-knotted black tassels. Comes with matching running blouse piece. Available in Sage Green, Lite Green, and Lite Violet.'
  },
  {
    id: 6,
    name: 'Linen cotton sarees',
    price: 799,
    category: 'silk',
    image: 'images/image.png_1dbc01cd_2K.webp',
    description: 'Charming sky blue and magenta pink linen cotton saree with geometric zig-zag ikat pattern and contrasting vibrant border. Breathable, lightweight, and elegant.'
  },
  {
    id: 7,
    name: 'Shimmer linen Saree',
    price: 799,
    category: 'party',
    image: 'images/IMG_6544_enhanced_straight.webp',
    images: [
      'images/IMG_6544_enhanced_straight.webp',
      'images/IMG_6545_enhanced_straight.webp'
    ],
    selectedColor: 'pink',
    colors: [
      {
        id: 'pink',
        name: 'Blush Pink',
        label: 'Pink',
        hex: '#D88CA3',
        borderHex: '#9A4B62',
        image: 'images/IMG_6544_enhanced_straight.webp',
        images: [
          'images/IMG_6544_enhanced_straight.webp',
          'images/IMG_6545_enhanced_straight.webp'
        ]
      },
      {
        id: 'brown',
        name: 'Terracotta Brown',
        label: 'Brown',
        hex: '#9B5738',
        borderHex: '#5C2B14',
        image: 'images/IMG_6547_enhanced_straight.webp',
        images: [
          'images/IMG_6547_enhanced_straight.webp',
          'images/IMG_6548_enhanced_straight.webp'
        ]
      },
      {
        id: 'orange',
        name: 'Lite Orange',
        label: 'Lite Orange',
        hex: '#E58C46',
        borderHex: '#A05118',
        image: 'images/IMG_6549_enhanced_straight.webp',
        images: [
          'images/IMG_6549_enhanced_straight.webp',
          'images/IMG_6550_enhanced_straight.webp'
        ]
      },
      {
        id: 'green',
        name: 'Meadow Green',
        label: 'Green',
        hex: '#3E8E41',
        borderHex: '#1F5C22',
        image: 'images/IMG_6551_enhanced_straight.webp',
        images: [
          'images/IMG_6551_enhanced_straight.webp',
          'images/IMG_6552_enhanced_straight.webp',
          'images/IMG_6553_enhanced_straight.webp',
          'images/IMG_6554_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Exquisite Saakshi shimmer linen saree woven with subtle metallic gold zari threads, intricate artistic prints, and elegant borders. Available in Blush Pink, Terracotta Brown, Lite Orange, and Meadow Green.'
  },
  {
    id: 8,
    name: 'Cotton Saree',
    price: 499,
    category: 'cotton',
    image: 'images/image.png_f03ac051_2K.webp',
    description: 'Comfortable and breathable soft cotton saree with authentic ethnic prints and elegant border design. Perfect for daily wear and warm weather.'
  },
  {
    id: 9,
    name: 'Cotton Saree',
    price: 599,
    category: 'cotton',
    image: 'images/IMG_6555_enhanced_straight.webp',
    images: [
      'images/IMG_6555_enhanced_straight.webp'
    ],
    selectedColor: 'brown',
    colors: [
      {
        id: 'brown',
        name: 'Terracotta Brown',
        label: 'Brown',
        hex: '#8B4513',
        borderHex: '#D4AF70',
        image: 'images/IMG_6555_enhanced_straight.webp',
        images: [
          'images/IMG_6555_enhanced_straight.webp'
        ]
      },
      {
        id: 'green',
        name: 'Emerald Green',
        label: 'Green',
        hex: '#1E7E34',
        borderHex: '#D4AF70',
        image: 'images/IMG_6557_enhanced_straight.webp',
        images: [
          'images/IMG_6557_enhanced_straight.webp',
          'images/IMG_6558_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Vibrant multicolor Look N Like exclusive fancy cotton saree featuring modern geometric motifs, temple borders, and elegant bronze-gold zari pallu. Breathable, comfortable, and perfect for casual and festive occasions. Available in Terracotta Brown and Emerald Green.'
  },
  {
    id: 10,
    name: 'Net designer saree',
    price: 2149,
    category: 'designer',
    image: 'images/IMG_6519_enhanced_straight.webp',
    images: [
      'images/IMG_6519_enhanced_straight.webp',
      'images/IMG_6520_enhanced_straight.webp'
    ],
    selectedColor: 'green',
    colors: [
      {
        id: 'green',
        name: 'Emerald Green',
        label: 'Green',
        hex: '#1B5E3C',
        borderHex: '#D4AF70',
        image: 'images/IMG_6519_enhanced_straight.webp',
        images: [
          'images/IMG_6519_enhanced_straight.webp',
          'images/IMG_6520_enhanced_straight.webp'
        ]
      },
      {
        id: 'red',
        name: 'Ruby Red',
        label: 'Red',
        hex: '#9B111E',
        borderHex: '#D4AF70',
        image: 'images/IMG_6521_enhanced_straight.webp',
        images: [
          'images/IMG_6521_enhanced_straight.webp',
          'images/IMG_6522_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Exquisite net designer saree featuring delicate vertical gold zari stripes and an opulent scalloped floral embroidered border with subtle sequin highlights. Available in rich Emerald Green and celebratory Ruby Red. Lightweight and glamorous for weddings, parties, and celebrations.'
  },
  {
    id: 11,
    name: 'Designer chiffon saree',
    price: 1249,
    category: 'designer',
    image: 'images/IMG_6559_enhanced_straight.webp',
    images: [
      'images/IMG_6559_enhanced_straight.webp',
      'images/IMG_6560_enhanced_straight.webp'
    ],
    selectedColor: 'wine',
    colors: [
      {
        id: 'wine',
        name: 'Wine Maroon',
        label: 'Wine',
        hex: '#4A1521',
        borderHex: '#D4AF70',
        image: 'images/IMG_6559_enhanced_straight.webp',
        images: [
          'images/IMG_6559_enhanced_straight.webp',
          'images/IMG_6560_enhanced_straight.webp'
        ]
      },
      {
        id: 'pink',
        name: 'Rose Pink',
        label: 'Pink',
        hex: '#D96B87',
        borderHex: '#D4AF70',
        image: 'images/IMG_6561_enhanced_straight.webp',
        images: [
          'images/IMG_6561_enhanced_straight.webp',
          'images/IMG_6562_enhanced_straight.webp'
        ]
      },
      {
        id: 'violet',
        name: 'Soft Violet',
        label: 'Violet',
        hex: '#9B7EAA',
        borderHex: '#D4AF70',
        image: 'images/IMG_6563_enhanced_straight.webp',
        images: [
          'images/IMG_6563_enhanced_straight.webp',
          'images/IMG_6564_enhanced_straight.webp'
        ]
      },
      {
        id: 'white',
        name: 'Pristine White',
        label: 'White',
        hex: '#F7F5F0',
        borderHex: '#C5BCAB',
        image: 'images/IMG_6565_enhanced_straight.webp',
        images: [
          'images/IMG_6565_enhanced_straight.webp',
          'images/IMG_6566_enhanced_straight.webp'
        ]
      },
      {
        id: 'red',
        name: 'Cherry Red',
        label: 'Red',
        hex: '#A61732',
        borderHex: '#D4AF70',
        image: 'images/IMG_6568_enhanced_straight.webp',
        images: [
          'images/IMG_6568_enhanced_straight.webp',
          'images/IMG_6569_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Exclusive designer chiffon saree featuring vibrant multicolor floral thread embroidery, delicate crystal stonework highlights, and an exquisite scalloped lace border. Lightweight, fluid drape with matching blouse piece. Available in Wine Maroon, Rose Pink, Soft Violet, Pristine White, and Cherry Red.'
  },
  {
    id: 12,
    name: 'Celebrity inspired cotton saree',
    price: 1059,
    category: 'cotton',
    image: 'images/IMG_6570_enhanced_straight.webp',
    images: [
      'images/IMG_6570_enhanced_straight.webp',
      'images/IMG_6571_enhanced_straight.webp'
    ],
    selectedColor: 'violet',
    colors: [
      {
        id: 'violet',
        name: 'Royal Violet',
        label: 'Violet',
        hex: '#4B174A',
        borderHex: '#D4AF70',
        image: 'images/IMG_6570_enhanced_straight.webp',
        images: [
          'images/IMG_6570_enhanced_straight.webp',
          'images/IMG_6571_enhanced_straight.webp'
        ]
      },
      {
        id: 'black',
        name: 'Jet Black',
        label: 'Black',
        hex: '#1A1A1A',
        borderHex: '#D4AF70',
        image: 'images/IMG_6573_enhanced_straight.webp',
        images: [
          'images/IMG_6573_enhanced_straight.webp',
          'images/IMG_6572_enhanced_straight.webp'
        ]
      },
      {
        id: 'red',
        name: 'Crimson Red',
        label: 'Red',
        hex: '#99141D',
        borderHex: '#D4AF70',
        image: 'images/IMG_6574_enhanced_straight.webp',
        images: [
          'images/IMG_6574_enhanced_straight.webp',
          'images/IMG_6575_enhanced_straight.webp'
        ]
      },
      {
        id: 'blue',
        name: 'Sapphire Blue',
        label: 'Blue',
        hex: '#1557A8',
        borderHex: '#D4AF70',
        image: 'images/IMG_6576_enhanced_straight.webp',
        images: [
          'images/IMG_6576_enhanced_straight.webp',
          'images/IMG_6577_enhanced_straight.webp'
        ]
      },
      {
        id: 'yellow_green',
        name: 'Light Yellow with Green',
        label: 'Yellow-Green',
        hex: '#709E18',
        borderHex: '#E6CF42',
        image: 'images/IMG_6579_enhanced_straight.webp',
        images: [
          'images/IMG_6579_enhanced_straight.webp',
          'images/IMG_6578_enhanced_straight.webp'
        ]
      },
      {
        id: 'yellow_violet',
        name: 'Light Yellow with Violet',
        label: 'Yellow-Violet',
        hex: '#6A1E5C',
        borderHex: '#A89E18',
        image: 'images/IMG_6580_enhanced_straight.webp',
        images: [
          'images/IMG_6580_enhanced_straight.webp',
          'images/IMG_6581_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Celebrity inspired cotton saree adorned with intricate antique gold zari diamond woven borders, delicate butta motifs, and hand-knotted tassel pallu. Lightweight, regal drape ideal for temple visits, weddings, and festive celebrations. Available in Royal Violet, Jet Black, Crimson Red, Sapphire Blue, Yellow-Green, and Yellow-Violet.'
  },
  {
    id: 13,
    name: 'Kalyani cotton saree',
    price: 1050,
    category: 'cotton',
    image: 'images/IMG_6584_enhanced_straight.webp',
    images: [
      'images/IMG_6584_enhanced_straight.webp',
      'images/IMG_6585_enhanced_straight.webp'
    ],
    selectedColor: 'green_black',
    colors: [
      {
        id: 'green_black',
        name: 'Parrot Green with Black',
        label: 'Green & Black',
        hex: '#8CA818',
        borderHex: '#1A1A1A',
        image: 'images/IMG_6584_enhanced_straight.webp',
        images: [
          'images/IMG_6584_enhanced_straight.webp',
          'images/IMG_6585_enhanced_straight.webp'
        ]
      },
      {
        id: 'orange_red',
        name: 'Mustard Orange with Red',
        label: 'Red & Orange',
        hex: '#E5A012',
        borderHex: '#C2185B',
        image: 'images/IMG_6586_enhanced_straight.webp',
        images: [
          'images/IMG_6586_enhanced_straight.webp',
          'images/IMG_6587_enhanced_straight.webp'
        ]
      },
      {
        id: 'blue_black',
        name: 'Jet Black with Royal Blue',
        label: 'Blue & Black',
        hex: '#1A1A1A',
        borderHex: '#1976D2',
        image: 'images/IMG_6588_enhanced_straight.webp',
        images: [
          'images/IMG_6588_enhanced_straight.webp',
          'images/IMG_6589_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Distinctive dual-tone contrast Kalyani cotton saree featuring traditional paisley and temple border motifs in antique gold zari, finished with handcrafted matching tassels. Available in Parrot Green with Black, Mustard Orange with Red, and Jet Black with Royal Blue.'
  },
  {
    id: 14,
    name: 'Kanchipuram handloom silk saree',
    price: 4500,
    category: 'wedding',
    badge: 'Best Choice',
    badgeType: 'best-choice',
    stockLeft: 0,
    isOutOfStock: true,
    image: 'images/IMG_6488_enhanced_straight.webp',
    images: [
      'images/IMG_6488_enhanced_straight.webp'
    ],
    selectedColor: 'magenta',
    colors: [
      {
        id: 'magenta',
        name: 'Royal Magenta',
        label: 'Magenta',
        hex: '#8E1658',
        borderHex: '#D4AF70',
        image: 'images/IMG_6488_enhanced_straight.webp',
        images: [
          'images/IMG_6488_enhanced_straight.webp'
        ]
      },
      {
        id: 'red',
        name: 'Crimson Red',
        label: 'Red',
        hex: '#B31828',
        borderHex: '#D4AF70',
        image: 'images/IMG_6489_enhanced_straight.webp',
        images: [
          'images/IMG_6489_enhanced_straight.webp',
          'images/IMG_6490_enhanced_straight.webp'
        ]
      },
      {
        id: 'green_border',
        name: 'Copper with Mint Green Border',
        label: 'Light Green Border',
        hex: '#6B2337',
        borderHex: '#38B29C',
        image: 'images/IMG_6491_enhanced_straight.webp',
        images: [
          'images/IMG_6491_enhanced_straight.webp',
          'images/IMG_6492_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Magnificent royal bridal Kanjivaram silk saree adorned with opulent all-over antique gold zari floral jaal weaving, grand meenakari pallu, and intricately woven border. Exquisite drape perfect for weddings, receptions, and grand festivities. Available in Royal Magenta, Crimson Red, and Copper with Mint Green Border.'
  },
  {
    id: 15,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6493_enhanced_straight.webp',
    images: [
      'images/IMG_6493_enhanced_straight.webp',
      'images/IMG_6494_enhanced_straight.webp'
    ],
    selectedColor: 'red_mint',
    colors: [
      {
        id: 'red_mint',
        name: 'Crimson Red with Mint Border',
        label: 'Red & Mint',
        hex: '#B31828',
        borderHex: '#4CB8A5',
        image: 'images/IMG_6493_enhanced_straight.webp',
        images: [
          'images/IMG_6493_enhanced_straight.webp',
          'images/IMG_6494_enhanced_straight.webp'
        ]
      },
      {
        id: 'lite_green',
        name: 'Emerald Green with Maroon Border',
        label: 'Lite Green',
        hex: '#1D7A56',
        borderHex: '#8B1E2D',
        image: 'images/IMG_6495_enhanced_straight.webp',
        images: [
          'images/IMG_6495_enhanced_straight.webp',
          'images/IMG_6496_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Traditional handloom finish soft silk saree featuring rich antique gold zari contrast borders, delicate gold butta motifs, and an opulent woven pallu. Graceful drape suited for auspicious occasions, temple ceremonies, and festivals. Available in Crimson Red with Mint Border and Emerald Green with Maroon Border.'
  },
  {
    id: 16,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6498_enhanced_straight.webp',
    images: [
      'images/IMG_6498_enhanced_straight.webp',
      'images/IMG_6497_enhanced_straight.webp'
    ],
    selectedColor: 'violet_green',
    colors: [
      {
        id: 'violet_green',
        name: 'Royal Violet with Sea Green Border',
        label: 'Violet & Green',
        hex: '#3E1854',
        borderHex: '#2BAE92',
        image: 'images/IMG_6498_enhanced_straight.webp',
        images: [
          'images/IMG_6498_enhanced_straight.webp',
          'images/IMG_6497_enhanced_straight.webp'
        ]
      },
      {
        id: 'yellow_maroon',
        name: 'Mustard Yellow with Maroon Border',
        label: 'Yellow',
        hex: '#DCA212',
        borderHex: '#7E1628',
        image: 'images/IMG_6499_enhanced_straight.webp',
        images: [
          'images/IMG_6499_enhanced_straight.webp',
          'images/IMG_6500_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Authentic soft silk saree adorned with gleaming gold zari floral and geometric borders, traditional medallion buttas, and rich woven pallu. Lightweight with an elegant fall, perfect for weddings, pujas, and celebrations. Available in Royal Violet with Sea Green Border and Mustard Yellow with Maroon Border.'
  },
  {
    id: 17,
    name: 'Soft silk saree',
    price: 3499,
    category: 'silk',
    image: 'images/IMG_6502_enhanced_straight.webp',
    images: [
      'images/IMG_6502_enhanced_straight.webp',
      'images/IMG_6505_enhanced_straight.webp',
      'images/IMG_6506_enhanced_straight.webp'
    ],
    selectedColor: 'mustard_purple',
    colors: [
      {
        id: 'mustard_purple',
        name: 'Mustard Yellow with Royal Purple Border',
        label: 'Mustard & Purple',
        hex: '#C59A1A',
        borderHex: '#4A1D65',
        image: 'images/IMG_6502_enhanced_straight.webp',
        images: [
          'images/IMG_6502_enhanced_straight.webp',
          'images/IMG_6505_enhanced_straight.webp',
          'images/IMG_6506_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Exquisite traditional soft silk saree featuring a radiant mustard gold body with delicate zari pinstripes and geometric square buttas, paired with an opulent royal purple contrast border and pallu intricately woven with gold jacquard floral motifs.'
  },
  {
    id: 18,
    name: 'Semi silk saree',
    price: 1050,
    category: 'silk',
    image: 'images/IMG_6507_enhanced_straight.webp',
    images: [
      'images/IMG_6507_enhanced_straight.webp',
      'images/IMG_6508_enhanced_straight.webp'
    ],
    selectedColor: 'rani_pink',
    colors: [
      {
        id: 'rani_pink',
        name: 'Rani Pink with Copper & Green Border',
        label: 'Rani Pink',
        hex: '#D81B60',
        borderHex: '#B87333',
        image: 'images/IMG_6507_enhanced_straight.webp',
        images: [
          'images/IMG_6507_enhanced_straight.webp',
          'images/IMG_6508_enhanced_straight.webp'
        ]
      }
    ],
    description: 'Opulent traditional semi silk saree in an alluring Rani Pink tone, embellished with delicate micro-buttas, a striking metallic copper zari border with deep bottle green contrast tipping, and a rich textured zari pallu. Graceful, lustrous, and ideal for weddings and celebrations.'
  },
  {
    id: 19,
    name: 'Semi modal silk saree',
    price: 1100,
    category: 'party',
    image: 'images/IMG_6483.webp',
    images: [
      'images/IMG_6483.webp',
      'images/IMG_6484.webp'
    ],
    selectedColor: 'black',
    colors: [
      {
        id: 'black',
        name: 'Jet Black with Gold Mirror Border',
        label: 'Black',
        hex: '#181818',
        borderHex: '#D4AF70',
        image: 'images/IMG_6483.webp',
        images: [
          'images/IMG_6483.webp',
          'images/IMG_6484.webp'
        ]
      }
    ],
    description: 'Stunning semi modal silk saree adorned with traditional white bandhej pattern motifs, embedded mirror work, an opulent heavy scalloped cutwork gold lace border with genuine mirrors, and vibrant Kalamkari printed inner contrast pleats. Comes with matching blouse piece. Perfect for parties, weddings, and festive celebrations.'
  },
  {
    id: 20,
    name: 'Crush chiffon saree',
    price: 750,
    category: 'party',
    image: 'images/IMG_6477.webp',
    images: [
      'images/IMG_6477.webp'
    ],
    selectedColor: 'mauve',
    colors: [
      {
        id: 'mauve',
        name: 'Mauve Rose',
        label: 'Mauve',
        hex: '#B85278',
        borderHex: '#D4AF70',
        image: 'images/IMG_6477.webp',
        images: ['images/IMG_6477.webp']
      },
      {
        id: 'yellow',
        name: 'Mustard Yellow',
        label: 'Yellow',
        hex: '#D4B826',
        borderHex: '#D4AF70',
        image: 'images/IMG_6479.webp',
        images: ['images/IMG_6479.webp']
      },
      {
        id: 'sky_blue',
        name: 'Sky Blue',
        label: 'Sky Blue',
        hex: '#5B9BB0',
        borderHex: '#D4AF70',
        image: 'images/IMG_6480.webp',
        images: ['images/IMG_6480.webp']
      },
      {
        id: 'violet',
        name: 'Royal Violet',
        label: 'Violet',
        hex: '#4A1E5C',
        borderHex: '#D4AF70',
        image: 'images/IMG_6481.webp',
        images: ['images/IMG_6481.webp', 'images/IMG_6482.webp']
      }
    ],
    description: 'Chic Rangoli NX exclusive designer saree crafted from soft crush chiffon fabric adorned with delicate golden sequin stripe embroidery and artisan handcrafted tassels. Drapes effortlessly and offers a graceful, modern festive look. Available in Mauve, Mustard Yellow, Sky Blue, and Royal Violet.'
  },
  {
    id: 21,
    name: 'Semi silk saree',
    price: 850,
    category: 'silk',
    image: 'images/IMG_6475.webp',
    images: [
      'images/IMG_6475.webp',
      'images/IMG_6474.webp',
      'images/IMG_6476.webp'
    ],
    selectedColor: 'purple',
    colors: [
      {
        id: 'purple',
        name: 'Royal Purple with Golden Zari',
        label: 'Purple',
        hex: '#4B2163',
        borderHex: '#D4AF70',
        image: 'images/IMG_6475.webp',
        images: [
          'images/IMG_6475.webp',
          'images/IMG_6474.webp',
          'images/IMG_6476.webp'
        ]
      },
      {
        id: 'pink',
        name: 'Rani Pink with Golden Zari',
        label: 'Pink',
        hex: '#B82860',
        borderHex: '#D4AF70',
        image: 'images/IMG_6472.webp',
        images: [
          'images/IMG_6472.webp',
          'images/IMG_6473.webp'
        ]
      }
    ],
    description: 'Majestic traditional semi silk saree featuring classic kattam checks woven with radiant gold zari threads, accompanied by a magnificent heritage Temple Gopuram architectural zari pallu. Suited for weddings, temple festivals, and auspicious ceremonies. Available in Royal Purple and Rani Pink.'
  },
  {
    id: 22,
    name: 'Semi banarasi saree',
    price: 1100,
    category: 'silk',
    image: 'images/IMG_6467.webp',
    images: [
      'images/IMG_6467.webp',
      'images/image.webp'
    ],
    selectedColor: 'royal_blue',
    colors: [
      {
        id: 'royal_blue',
        name: 'Royal Blue with Turquoise Cyan Border',
        label: 'Royal Blue',
        hex: '#183884',
        borderHex: '#18A2B8',
        image: 'images/IMG_6467.webp',
        images: [
          'images/IMG_6467.webp',
          'images/image.webp'
        ]
      }
    ],
    description: 'Exquisite semi banarasi saree in majestic royal blue adorned with delicate silver zari pinstripes and floral buttas, contrasted with an opulent turquoise cyan zari woven border and grand brocade pallu. Perfect for festive celebrations, weddings, and traditional events.'
  },
  {
    id: 23,
    name: 'Golden soft tissue saree',
    price: 850,
    category: 'silk',
    image: 'images/IMG_6471.webp',
    images: [
      'images/IMG_6471.webp',
      'images/IMG_6470.webp'
    ],
    selectedColor: 'gold',
    colors: [
      {
        id: 'gold',
        name: 'Metallic Champagne Gold',
        label: 'Gold',
        hex: '#D4AF37',
        borderHex: '#E6CA65',
        image: 'images/IMG_6471.webp',
        images: [
          'images/IMG_6471.webp',
          'images/IMG_6470.webp'
        ]
      }
    ],
    description: 'Radiant golden soft tissue saree woven with lustrous golden zari threads, featuring an elegant chevron texture, diamond jaal pallu, and finished with rich handcrafted golden zari tassels (kuchu). Perfect for weddings, receptions, and festive celebrations.'
  },
  {
    id: 24,
    name: 'Bridal tissue pure silk saree',
    price: 4499,
    category: 'silk',
    image: 'images/IMG_6485.webp',
    images: [
      'images/IMG_6485.webp',
      'images/IMG_6486.webp'
    ],
    selectedColor: 'gold_purple',
    colors: [
      {
        id: 'gold_purple',
        name: 'Champagne Gold with Royal Purple Border',
        label: 'Gold & Purple',
        hex: '#D1C27D',
        borderHex: '#521469',
        image: 'images/IMG_6485.webp',
        images: [
          'images/IMG_6485.webp',
          'images/IMG_6486.webp'
        ]
      }
    ],
    description: 'Regal bridal tissue pure silk saree in radiant champagne gold featuring an all-over floral jaal weave, complemented by a majestic royal purple border enriched with traditional golden zari motifs. Ideal for grand weddings, receptions, and festive celebrations.'
  }
];

/* ============================================================
   2. APPLICATION STATE
   ============================================================ */
let cart = [];
let wishlist = [];
let activeCategory = 'all';
let activePrice = 'all';
let searchQuery = '';
let activeSort = 'popularity';
let currentPage = 1;

/* ============================================================
   3. UTILITIES & HELPERS
   ============================================================ */
function formatINR(num) {
  if (num === undefined || num === null || num === '' || isNaN(Number(num))) return '';
  return '₹ ' + Number(num).toLocaleString('en-IN');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function saveStorage() {
  try {
    localStorage.setItem('cbtrendz_cart', JSON.stringify(cart));
    localStorage.setItem('cbtrendz_wishlist', JSON.stringify(wishlist));
  } catch (e) {
    console.warn('Storage quota or private mode active');
  }
}

function loadStorage() {
  try {
    localStorage.removeItem('cbtrendz_customer_info');
    const savedCart = localStorage.getItem('cbtrendz_cart');
    const savedWish = localStorage.getItem('cbtrendz_wishlist');
    if (savedCart) cart = JSON.parse(savedCart);
    if (savedWish) wishlist = JSON.parse(savedWish);
  } catch (e) {
    cart = [];
    wishlist = [];
  }
}

/* ============================================================
   4. FILTER, SORT & PAGINATION ENGINE
   ============================================================ */
let outOfStockKeys = [];
let remainingStockByKey = {};

function loadLocalOutOfStockKeys() {
  try {
    const raw = localStorage.getItem('cbtrendz_out_of_stock_keys');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(k => String(k || '').trim().toLowerCase()).filter(Boolean) : [];
  } catch (e) {
    return [];
  }
}

function loadLocalRemainingByKey() {
  try {
    const raw = localStorage.getItem('cbtrendz_remaining_stock_by_key');
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveLocalStockState(keys, remMap) {
  try {
    localStorage.setItem('cbtrendz_out_of_stock_keys', JSON.stringify(keys));
    if (remMap && typeof remMap === 'object') {
      localStorage.setItem('cbtrendz_remaining_stock_by_key', JSON.stringify(remMap));
    }
  } catch (e) { }
}

function getEffectiveStockLeft(product, colorId) {
  if (!product) return 1;
  if (product.isOutOfStock || product.stockLeft === 0) return 0;
  const key = getProductVariantKey(product, colorId);
  if (outOfStockKeys.includes(key)) return 0;
  if (remainingStockByKey[key] !== undefined) {
    return Math.max(0, Number(remainingStockByKey[key]));
  }
  return product.stockLeft ? Number(product.stockLeft) : 1;
}

function getProductVariantKey(product, colorId) {
  if (!product) return '';
  if (product.colors && product.colors.length > 0) {
    const cId = colorId || product.selectedColor || product.colors[0].id;
    return `${product.id}:${String(cId).toLowerCase()}`;
  }
  return `${product.id}:default`;
}

function isVariantOutOfStock(productId, colorId) {
  const p = PRODUCTS.find(prod => prod.id === parseInt(productId, 10));
  if (!p) return false;
  if (p.isOutOfStock || p.stockLeft === 0) return true;
  return outOfStockKeys.includes(getProductVariantKey(p, colorId));
}

function resolveClientItemVariantKey(item) {
  if (!item || !item.id) return '';
  const p = PRODUCTS.find(prod => prod.id === parseInt(item.id, 10));
  if (!p) return '';
  if (item.colorId) return `${p.id}:${String(item.colorId).toLowerCase()}`;
  if (p.colors && p.colors.length > 0) {
    const colorLower = String(item.color || '').trim().toLowerCase();
    const nameLower = String(item.name || '').trim().toLowerCase();
    const matched = p.colors.find(c =>
      (colorLower && (c.id.toLowerCase() === colorLower || (c.name || '').toLowerCase() === colorLower)) ||
      (nameLower && c.name && nameLower.includes(c.name.toLowerCase()))
    );
    return getProductVariantKey(p, matched ? matched.id : p.selectedColor);
  }
  return `${p.id}:default`;
}

function markLocalItemsOutOfStock(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const set = new Set(outOfStockKeys);
  const nextRem = { ...remainingStockByKey };
  let changed = false;
  items.forEach(item => {
    const key = resolveClientItemVariantKey(item);
    if (!key) return;
    const p = PRODUCTS.find(prod => prod.id === parseInt(item.id, 10));
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    const starting = nextRem[key] !== undefined
      ? Number(nextRem[key])
      : (set.has(key) ? 0 : (p && p.stockLeft ? Number(p.stockLeft) : 1));
    const updated = Math.max(0, starting - qty);
    nextRem[key] = updated;
    if (updated <= 0) set.add(key);
    changed = true;
  });
  if (changed) {
    outOfStockKeys = Array.from(set);
    remainingStockByKey = nextRem;
    saveLocalStockState(outOfStockKeys, remainingStockByKey);
    renderProducts();
  }
}

async function fetchStockStatus() {
  outOfStockKeys = loadLocalOutOfStockKeys();
  remainingStockByKey = loadLocalRemainingByKey();
  try {
    const res = await fetch(`${API_BASE}/api/stock`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.outOfStockKeys)) {
        const merged = new Set([
          ...outOfStockKeys,
          ...data.outOfStockKeys.map(k => String(k || '').trim().toLowerCase()).filter(Boolean)
        ]);
        outOfStockKeys = Array.from(merged);
        if (data.remainingByKey && typeof data.remainingByKey === 'object') {
          remainingStockByKey = { ...remainingStockByKey, ...data.remainingByKey };
        }
        saveLocalStockState(outOfStockKeys, remainingStockByKey);
        renderProducts();
      }
    }
  } catch (e) { }
}

function getFilteredProducts() {
  return PRODUCTS.filter(p => {
    // 1. Category Filter
    if (activeCategory !== 'all') {
      const cat = (p.category || '').toLowerCase();
      const name = (p.name || '').toLowerCase();
      if (activeCategory === 'cotton' && !cat.includes('cotton') && !name.includes('cotton')) return false;
      if (activeCategory === 'silk' && !cat.includes('silk') && !name.includes('silk')) return false;
      if (activeCategory === 'wedding' && !cat.includes('wedding') && !name.includes('wedding') && !name.includes('kanchi')) return false;
      if (activeCategory === 'party' && !cat.includes('party') && !name.includes('georgette')) return false;
      if (activeCategory === 'designer' && !cat.includes('designer') && !name.includes('moonga')) return false;
    }

    // 2. Price Filter
    if (activePrice === 'under800' && p.price >= 800) return false;
    if (activePrice === '800-1200' && (p.price < 800 || p.price > 1200)) return false;
    if (activePrice === 'above1200' && p.price <= 1200) return false;

    // 3. Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (p.name || '').toLowerCase().includes(q);
      const matchSpec = (p.spec || '').toLowerCase().includes(q);
      const matchCat = (p.category || '').toLowerCase().includes(q);
      const matchDesc = (p.description || '').toLowerCase().includes(q);
      if (!matchName && !matchSpec && !matchCat && !matchDesc) return false;
    }

    return true;
  }).sort((a, b) => {
    // 4. Sorting
    if (activeSort === 'price-asc') return a.price - b.price;
    if (activeSort === 'price-desc') return b.price - a.price;
    if (activeSort === 'rating') return (b.reviews || 0) - (a.reviews || 0);
    if (activeSort === 'newest') return b.id - a.id;
    return ((b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0)) || (a.id - b.id); // popularity / bestsellers first
  });
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const emptyState = document.getElementById('empty-state');
  const paginationBar = document.getElementById('pagination-bar');
  if (!grid) return;

  const filtered = getFilteredProducts();

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (paginationBar) paginationBar.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (paginationBar) paginationBar.style.display = 'flex';

  // Calculate Pagination
  const totalPages = Math.ceil(filtered.length / STORE_CONFIG.itemsPerPage);
  if (currentPage > totalPages) currentPage = 1;

  const startIndex = (currentPage - 1) * STORE_CONFIG.itemsPerPage;
  const pageProducts = filtered.slice(startIndex, startIndex + STORE_CONFIG.itemsPerPage);

  // Render Product Cards (Clean, luxury presentation with Add to Cart | Buy Now)
  grid.innerHTML = pageProducts.map(p => {
    const isWish = wishlist.includes(p.id);
    const activeColorObj = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
    const activeColorId = activeColorObj ? activeColorObj.id : 'default';
    const isOOS = isVariantOutOfStock(p.id, activeColorId);
    const currentPrimary = activeColorObj ? activeColorObj.image : p.image;

    return `
      <article class="product-card ${isOOS ? 'is-out-of-stock' : ''}" data-id="${p.id}">
        <!-- Image Thumbnail -->
        <div class="product-thumb">
          ${isOOS
        ? `<span class="product-badge badge-outofstock">Out of Stock</span>`
        : (p.badge || p.isBestSeller ? `<span class="product-badge ${p.badgeType === 'our-choice' ? 'badge-our-choice' : (p.badgeType === 'best-choice' ? 'badge-best-choice' : 'badge-bestseller')}">${p.badgeType ? '✦' : '★'} ${p.badge || 'Best Seller'}</span>` : '')}
          <img src="${currentPrimary}" alt="${p.name}${activeColorObj ? ' (' + activeColorObj.name + ')' : ''} — CB TRENDZ Saree Collection" width="400" height="500" loading="lazy" decoding="async" style="object-position: center center; object-fit: contain;" onerror="this.onerror=null; this.src='images/saree1.webp';" />
          <button class="product-wish-btn ${isWish ? 'active' : ''}" data-id="${p.id}" aria-label="Add ${p.name} to wishlist" title="Add to wishlist">
            ${isWish ? '♥' : '♡'}
          </button>
          <button type="button" class="product-view-btn" data-id="${p.id}" onclick="event.stopPropagation(); openQuickView(${p.id});" aria-label="Quick view ${p.name}" title="View Saree">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </div>

        <!-- Product Details -->
        <div class="product-info">
          <h3 class="product-title">${p.name}</h3>

          <div class="product-price-line">
            <span class="price-now">${formatINR(p.price)}</span>
          </div>

          <!-- Side-by-side Add to Cart | Buy Now Buttons -->
          <div class="product-btn-group">
            ${isOOS ? `
              <button type="button" class="btn-card-outofstock" disabled aria-disabled="true">Out of Stock</button>
            ` : `
              <button class="btn-card-cart" data-id="${p.id}" aria-label="Add ${p.name} to cart">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 01-8 0"></path>
                </svg>
                <span>Add to Cart</span>
              </button>
              <button class="btn-card-buynow" data-id="${p.id}">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <span>Buy Now</span>
              </button>
            `}
          </div>
          ${p.stockLeft && !isOOS ? `<div class="product-stock-corner"><span class="stock-left-pill">🔥 Only ${getEffectiveStockLeft(p, activeColorId)} left</span></div>` : ''}
        </div>
      </article>
    `;
  }).join('');

  // Render Pagination Bar
  renderPagination(totalPages);

  // Initialize interactive touch swipe for multi-image sliders
  initCardSliderTouch();
}

/**
 * Slide Product Card Carousel (Prev/Next or Direct Index)
 */
function slideCardImage(productId, stepOrIndex, isAbsolute = false) {
  const p = PRODUCTS.find(item => item.id === productId);
  if (!p) return;
  const activeColorObj = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
  const currentImages = activeColorObj ? activeColorObj.images : p.images;
  if (!currentImages || currentImages.length <= 1) return;

  const slider = document.querySelector(`.card-slider[data-id="${productId}"]`);
  if (!slider) return;

  const track = slider.querySelector('.card-slider-track');
  const dots = slider.querySelectorAll('.card-slider-dot');
  const badge = slider.querySelector('.card-slider-badge');
  const total = currentImages.length;

  let current = parseInt(slider.dataset.index || '0', 10);
  let nextIndex;

  if (isAbsolute) {
    nextIndex = Math.max(0, Math.min(total - 1, stepOrIndex));
  } else {
    nextIndex = (current + stepOrIndex + total) % total;
  }

  slider.dataset.index = nextIndex;

  if (track) {
    track.style.transform = `translateX(-${nextIndex * 100}%)`;
  }

  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === nextIndex);
  });

  if (badge) {
    badge.textContent = `${nextIndex + 1} / ${total}`;
  }
}

/**
 * Initialize Touch Swipe Gestures for Mobile Browsers
 */
function initCardSliderTouch() {
  const sliders = document.querySelectorAll('.card-slider');
  sliders.forEach(slider => {
    if (slider.dataset.touchInit === 'true') return;
    slider.dataset.touchInit = 'true';

    let startX = 0;
    let startY = 0;
    let isTouching = false;

    slider.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isTouching = true;
      }
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      if (!isTouching || e.changedTouches.length === 0) return;
      isTouching = false;
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = endX - startX;
      const diffY = endY - startY;

      // Detect intentional horizontal swipe
      if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
        const id = parseInt(slider.dataset.id, 10);
        if (diffX < 0) {
          slideCardImage(id, 1);
        } else {
          slideCardImage(id, -1);
        }
      }
    }, { passive: true });
  });
}

function renderPagination(totalPages) {
  const paginationBar = document.getElementById('pagination-bar');
  if (!paginationBar) return;

  if (totalPages <= 1) {
    paginationBar.style.display = 'none';
    return;
  }

  paginationBar.style.display = 'flex';
  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  if (currentPage < totalPages) {
    html += `<button class="page-btn next-btn" data-page="next" aria-label="Next page">›</button>`;
  }
  paginationBar.innerHTML = html;
}

/* ============================================================
   5. CART & WISHLIST MANAGEMENT
   ============================================================ */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const activeColor = product.colors
    ? product.colors.find(c => c.id === (product.selectedColor || product.colors[0].id))
    : null;
  const activeColorId = activeColor ? activeColor.id : 'default';

  if (isVariantOutOfStock(productId, activeColorId)) {
    showToast(activeColor ? `${activeColor.name} is Out of Stock. Try another color!` : 'This saree is currently Out of Stock');
    return;
  }

  const existing = cart.find(item => item.id === productId && (item.colorId || 'default') === activeColorId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: productId,
      quantity: 1,
      colorId: activeColorId,
      colorName: activeColor ? activeColor.name : undefined
    });
  }

  saveStorage();
  updateCartUI();

  if (window.CBMetaTracker) {
    window.CBMetaTracker.trackAddToCart(product, 1);
  }
  showToast(`✓ "${product.name}" added to bag!`);
  openCartDrawer();
}

function changeQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }

  saveStorage();
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveStorage();
  updateCartUI();
  showToast('Item removed from bag');
}

function toggleWishlist(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const idx = wishlist.indexOf(productId);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast(`Removed "${product.name}" from wishlist`);
  } else {
    wishlist.push(productId);
    showToast(`♥ Added "${product.name}" to wishlist!`);
  }

  saveStorage();
  updateWishlistUI();
  renderProducts(); // refresh heart buttons
}

function updateCartUI() {
  const count = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Update Badges
  const badge = document.getElementById('cart-count');
  const mobBadge = document.getElementById('mobile-cart-count');
  const drawerCount = document.getElementById('cart-drawer-count');
  if (badge) badge.textContent = count;
  if (mobBadge) mobBadge.textContent = count;
  if (drawerCount) drawerCount.textContent = `(${count})`;

  const container = document.getElementById('cart-items-container');
  const emptyState = document.getElementById('cart-empty');
  const footer = document.getElementById('cart-footer');
  const subtotalEl = document.getElementById('cart-subtotal');

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'flex';
    if (footer) footer.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (footer) footer.style.display = 'block';

  let subtotal = 0;
  container.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    subtotal += product.price * item.quantity;

    return `
      <div class="drawer-item" data-id="${product.id}">
        <img src="${product.image}" alt="${product.name}" class="drawer-item-img" onerror="this.onerror=null; this.src='images/saree1.webp';" />
        <div class="drawer-item-details">
          <div>
            <h4 class="drawer-item-title">${product.name}</h4>
            <div class="drawer-item-price">${formatINR(product.price)}</div>
          </div>
          <div class="drawer-item-qty">
            <button class="qty-btn" onclick="changeQuantity(${product.id}, -1)">−</button>
            <span class="qty-count">${item.quantity}</span>
            <button class="qty-btn" onclick="changeQuantity(${product.id}, 1)">+</button>
          </div>
        </div>
        <button class="drawer-item-remove" onclick="removeFromCart(${product.id})" aria-label="Remove item">✕</button>
      </div>
    `;
  }).join('');

  if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
}

function updateWishlistUI() {
  const count = wishlist.length;
  const badge = document.getElementById('wishlist-count');
  const mobBadge = document.getElementById('mobile-wishlist-count');
  const drawerCount = document.getElementById('wishlist-drawer-count');
  if (badge) badge.textContent = count;
  if (mobBadge) mobBadge.textContent = count;
  if (drawerCount) drawerCount.textContent = `(${count})`;

  const container = document.getElementById('wishlist-items-container');
  const emptyState = document.getElementById('wishlist-empty');
  if (!container) return;

  if (wishlist.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'flex';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  container.innerHTML = wishlist.map(id => {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return '';

    return `
      <div class="drawer-item" data-id="${product.id}">
        <img src="${product.image}" alt="${product.name}" class="drawer-item-img" onerror="this.onerror=null; this.src='images/saree1.webp';" />
        <div class="drawer-item-details">
          <div>
            <h4 class="drawer-item-title">${product.name}</h4>
            <div class="drawer-item-price">${formatINR(product.price)}</div>
          </div>
          <button class="btn-card-cart" onclick="addToCart(${product.id}); toggleWishlist(${product.id});" style="padding:6px 12px; font-size:0.78rem;">
            Move to Bag
          </button>
        </div>
        <button class="drawer-item-remove" onclick="toggleWishlist(${product.id})" aria-label="Remove item">✕</button>
      </div>
    `;
  }).join('');
}

/* ============================================================
   6. WHATSAPP CHECKOUT
   ============================================================ */
function checkoutViaWhatsApp() {
  if (cart.length === 0) {
    showToast('Your bag is currently empty!');
    return;
  }

  let total = 0;
  const lines = cart.map((item, idx) => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    if (!p) return '';
    const itemTotal = p.price * item.quantity;
    total += itemTotal;
    const photoUrl = getPublicSareeImageUrl(p.image);
    return `${idx + 1}. *${p.name}* - Qty: ${item.quantity} (₹${p.price.toLocaleString('en-IN')})${photoUrl ? '\n   📸 Photo: ' + photoUrl : ''}`;
  }).filter(Boolean);

  const message = [
    `✦ *ORDER INQUIRY — ${STORE_CONFIG.name}* ✦`,
    `Hello CB TRENDZ! I would like to order the following sarees:`,
    '',
    ...lines,
    '',
    `*Total Order Value:* ₹${total.toLocaleString('en-IN')}`,
    '',
    `Please confirm availability and sharing shipping details. Thank you!`
  ].join('\n');

  const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/* ============================================================
   7. QUICK VIEW MODAL & COLOR VARIANTS
   ============================================================ */
let currentQvProductId = null;
let currentQvIndex = 0;

/**
 * Switch Product Color Variant (e.g. Green vs Yellow for Semi silk Saree)
 */
function selectProductColor(productId, colorId) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p || !p.colors) return;
  const col = p.colors.find(c => c.id === colorId);
  if (!col) return;

  p.selectedColor = colorId;
  p.image = col.image;
  p.images = col.images;

  // 1. If Quick View modal is currently open for this product:
  const modal = document.getElementById('quick-view-overlay');
  if (modal && modal.classList.contains('open') && currentQvProductId === productId) {
    openQuickView(productId);
  }

  // 2. Re-render shop cards so badge/stock state matches the selected color
  renderProducts();
}

function openQuickView(productId) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;

  const modal = document.getElementById('quick-view-overlay');
  const content = document.getElementById('qv-content');
  if (!modal || !content) return;

  currentQvProductId = productId;
  currentQvIndex = 0;
  const activeColorObj = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
  const activeColorId = activeColorObj ? activeColorObj.id : 'default';
  const isOOS = isVariantOutOfStock(p.id, activeColorId);
  const currentImages = activeColorObj ? activeColorObj.images : p.images;
  const currentPrimary = activeColorObj ? activeColorObj.image : p.image;
  const hasMultipleImages = currentImages && currentImages.length > 1;

  content.innerHTML = `
    ${hasMultipleImages ? `
      <div class="modal-img-box qv-slider-box">
        <div class="qv-main-display">
          <img id="qv-main-img" src="${currentImages[0]}" alt="${p.name}" onerror="this.onerror=null; this.src='images/saree1.webp';" />
          <button type="button" class="qv-slider-btn qv-slider-prev" onclick="slideQuickView(${p.id}, -1)" aria-label="Previous view">‹</button>
          <button type="button" class="qv-slider-btn qv-slider-next" onclick="slideQuickView(${p.id}, 1)" aria-label="Next view">›</button>
          <div class="qv-slider-counter"><span id="qv-counter-cur">1</span> / ${currentImages.length}</div>
        </div>
        <div class="qv-thumbs-row">
          ${currentImages.map((img, i) => `
            <button type="button" class="qv-thumb-btn ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="selectQuickViewImage(${p.id}, ${i})" aria-label="View photo ${i + 1}">
              <img src="${img}" alt="${p.name} view ${i + 1}" onerror="this.onerror=null; this.src='images/saree1.webp';" />
            </button>
          `).join('')}
        </div>
      </div>
    ` : `
      <div class="modal-img-box qv-slider-box">
        <div class="qv-main-display">
          <img id="qv-main-img" src="${currentPrimary}" alt="${p.name}" onerror="this.onerror=null; this.src='images/saree1.webp';" />
        </div>
      </div>
    `}
    <div class="modal-details-box">
      ${isOOS
      ? `<span class="modal-badge-tag badge-outofstock">Out of Stock</span>`
      : (p.badge || p.isBestSeller ? `<span class="modal-badge-tag ${p.badgeType === 'our-choice' ? 'badge-our-choice' : (p.badgeType === 'best-choice' ? 'badge-best-choice' : 'badge-bestseller')}">${p.badgeType ? '✦' : '★'} ${p.badge || 'Best Seller'}</span>` : '')}
      <h2 class="modal-title">${p.name}</h2>

      <div class="modal-price-line">
        <span class="modal-price-now">${formatINR(p.price)}</span>
        ${p.stockLeft && !isOOS ? `<span class="stock-left-pill">Only ${getEffectiveStockLeft(p, activeColorId)} left</span>` : ''}
      </div>

      ${p.colors && p.colors.length > 1 ? `
        <div class="modal-color-picker">
          <span class="modal-color-label">Available Colors:</span>
          <div class="modal-color-options">
            ${p.colors.map(c => {
        const cOOS = isVariantOutOfStock(p.id, c.id);
        return `
              <button type="button" class="qv-color-btn ${c.id === (p.selectedColor || p.colors[0].id) ? 'active' : ''} ${cOOS ? 'is-oos-swatch' : ''}" data-id="${p.id}" data-color="${c.id}" onclick="selectProductColor(${p.id}, '${c.id}')" title="${c.name}${cOOS ? ' (Out of Stock)' : ''}" aria-label="${c.name}${cOOS ? ' Out of Stock' : ''}">
                <span class="qv-color-circle" style="background: ${c.hex}; border: 2.5px solid ${c.borderHex || '#D4AF70'};"></span>
              </button>
            `;
      }).join('')}
          </div>
        </div>
      ` : ''}

      <p class="modal-desc-text">${p.name}${activeColorObj ? ` — ${activeColorObj.name}` : ''}</p>

      <div class="modal-actions">
        ${isOOS ? `
          <button type="button" class="btn-card-outofstock" disabled aria-disabled="true">Out of Stock</button>
        ` : `
          <div class="modal-primary-actions">
            <button type="button" class="btn-modal-addcart btn-card-cart" onclick="addToCart(${p.id}); closeQuickView();" aria-label="Add ${p.name} to cart">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 01-8 0"></path>
              </svg>
              <span>Add to Cart</span>
            </button>
            <button class="btn-modal-buynow btn-card-buynow" onclick="buyNowSingleProduct(${p.id}); closeQuickView();">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>Buy Now</span>
            </button>
          </div>
        `}
        <button type="button" class="btn-modal-share" onclick="shareQuickViewProduct(${p.id})" aria-label="Share ${p.name}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          <span>Share</span>
        </button>
      </div>
    </div>
  `;

  modal.classList.add('open');
  document.body.classList.add('no-scroll');
  if (window.CBMetaTracker) {
    window.CBMetaTracker.trackViewContent(p);
  }
}

function selectQuickViewImage(productId, index) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;
  const activeColorObj = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
  const currentImages = activeColorObj ? activeColorObj.images : p.images;
  if (!currentImages) return;

  currentQvIndex = Math.max(0, Math.min(currentImages.length - 1, index));
  const mainImg = document.getElementById('qv-main-img');
  if (mainImg) {
    mainImg.style.opacity = '0.4';
    mainImg.src = currentImages[currentQvIndex];
    setTimeout(() => { mainImg.style.opacity = '1'; }, 70);
  }
  const counter = document.getElementById('qv-counter-cur');
  if (counter) counter.textContent = currentQvIndex + 1;
  const thumbs = document.querySelectorAll('.qv-thumb-btn');
  thumbs.forEach((t, i) => t.classList.toggle('active', i === currentQvIndex));
}

function slideQuickView(productId, dir) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;
  const activeColorObj = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
  const currentImages = activeColorObj ? activeColorObj.images : p.images;
  if (!currentImages || currentImages.length <= 1) return;

  const nextIdx = (currentQvIndex + dir + currentImages.length) % currentImages.length;
  selectQuickViewImage(productId, nextIdx);
}

function closeQuickView() {
  const modal = document.getElementById('quick-view-overlay');
  if (modal) modal.classList.remove('open');
  document.body.classList.remove('no-scroll');
  if (window.CBMetaTracker) {
    window.CBMetaTracker.resetViewContentGuard();
  }
}

async function shareQuickViewProduct(productId) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;

  const activeColor = p.selectedColor || (p.colors && p.colors[0] ? p.colors[0].id : '');
  const activeColorObj = p.colors ? p.colors.find(c => c.id === activeColor) : null;
  const colorLabel = activeColorObj && activeColorObj.name ? ` (${activeColorObj.name})` : '';

  const shareUrlObj = new URL(window.location.href);
  shareUrlObj.searchParams.set('saree', String(p.id));
  if (activeColor) {
    shareUrlObj.searchParams.set('color', activeColor);
  } else {
    shareUrlObj.searchParams.delete('color');
  }
  const shareUrl = shareUrlObj.toString();
  const shareTitle = `${p.name}${colorLabel} — CB TRENDZ`;
  const shareText = `Check out ${p.name}${colorLabel} (${formatINR(p.price)}) at CB TRENDZ!`;

  if (navigator.share) {
    try {
      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    showToast('Saree link copied to clipboard!');
  } catch (err) {
    const temp = document.createElement('textarea');
    temp.value = `${shareText} ${shareUrl}`;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast('Saree link copied to clipboard!');
  }
}

/* ============================================================
   8. DRAWER CONTROLS
   ============================================================ */
function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('nav-overlay');
  if (drawer) drawer.classList.add('open');
  if (overlay) overlay.classList.add('active');
  document.body.classList.add('no-scroll');
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('nav-overlay');
  if (drawer) drawer.classList.remove('open');
  if (overlay) overlay.classList.remove('active');
  document.body.classList.remove('no-scroll');
}

function openWishlistDrawer() {
  const drawer = document.getElementById('wishlist-drawer');
  const overlay = document.getElementById('nav-overlay');
  if (drawer) drawer.classList.add('open');
  if (overlay) overlay.classList.add('active');
  document.body.classList.add('no-scroll');
}

function closeWishlistDrawer() {
  const drawer = document.getElementById('wishlist-drawer');
  const overlay = document.getElementById('nav-overlay');
  if (drawer) drawer.classList.remove('open');
  if (overlay) overlay.classList.remove('active');
  document.body.classList.remove('no-scroll');
}

/* ============================================================
   9. EVENT LISTENERS & DELEGATION
   ============================================================ */
function initEvents() {
  // 1. Category Pills
  const catPills = document.querySelectorAll('#category-pills .pill-btn');
  catPills.forEach(btn => {
    btn.addEventListener('click', () => {
      catPills.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category || 'all';
      currentPage = 1;
      renderProducts();
    });
  });

  // 2. Collection Cards Click (switches category and scrolls to #shop)
  const colCards = document.querySelectorAll('.col-card');
  colCards.forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.filter;
      if (cat) {
        activeCategory = cat;
        catPills.forEach(b => {
          b.classList.toggle('active', b.dataset.category === cat);
        });
        currentPage = 1;
        renderProducts();

        const shopSec = document.getElementById('shop');
        if (shopSec) shopSec.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // 3. Search Inputs (both top drawer and in-catalog input)
  const catalogSearch = document.getElementById('catalog-search');
  if (catalogSearch) {
    catalogSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      currentPage = 1;
      renderProducts();
    });
  }

  const topSearchInput = document.getElementById('search-input');
  if (topSearchInput) {
    topSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (catalogSearch) catalogSearch.value = searchQuery;
      currentPage = 1;
      renderProducts();
      const shopSec = document.getElementById('shop');
      if (shopSec) shopSec.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // 4. Sort Dropdown
  const sortSelect = document.getElementById('catalog-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      activeSort = e.target.value;
      renderProducts();
    });
  }

  // 5. Price Dropdown
  const priceSelect = document.getElementById('catalog-price');
  if (priceSelect) {
    priceSelect.addEventListener('change', (e) => {
      activePrice = e.target.value;
      currentPage = 1;
      renderProducts();
    });
  }

  // 6. Reset Filters Button
  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeCategory = 'all';
      activePrice = 'all';
      searchQuery = '';
      if (catalogSearch) catalogSearch.value = '';
      if (topSearchInput) topSearchInput.value = '';
      if (priceSelect) priceSelect.value = 'all';
      catPills.forEach(b => b.classList.toggle('active', b.dataset.category === 'all'));
      currentPage = 1;
      renderProducts();
    });
  }

  // 7. Product Grid Delegation (Buy Now, Wishlist Heart, Quick View)
  const grid = document.getElementById('products-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      // 1. Slider Next/Prev arrow button click
      const sliderBtn = e.target.closest('.card-slider-btn');
      if (sliderBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = parseInt(sliderBtn.dataset.id, 10);
        const dir = parseInt(sliderBtn.dataset.dir, 10);
        if (id && dir) slideCardImage(id, dir);
        return;
      }

      // 2. Slider Dot indicator click
      const sliderDot = e.target.closest('.card-slider-dot');
      if (sliderDot) {
        e.preventDefault();
        e.stopPropagation();
        const id = parseInt(sliderDot.dataset.id, 10);
        const index = parseInt(sliderDot.dataset.index, 10);
        if (id !== undefined && !isNaN(index)) slideCardImage(id, index, true);
        return;
      }

      // 3. Color Swatch Pill click (e.g. Green vs Yellow for Semi silk Saree)
      const swatchPill = e.target.closest('.color-swatch-pill');
      if (swatchPill) {
        e.preventDefault();
        e.stopPropagation();
        const id = parseInt(swatchPill.dataset.id, 10);
        const color = swatchPill.dataset.color;
        if (id && color) selectProductColor(id, color);
        return;
      }

      const buyBtn = e.target.closest('.btn-card-buynow');
      if (buyBtn) {
        const id = parseInt(buyBtn.dataset.id || buyBtn.getAttribute('data-id'), 10);
        if (id) buyNowSingleProduct(id);
        return;
      }

      const cartBtn = e.target.closest('.btn-card-cart');
      if (cartBtn) {
        const id = parseInt(cartBtn.dataset.id, 10);
        if (id) addToCart(id);
        return;
      }

      const qvBtn = e.target.closest('.btn-card-quickview');
      if (qvBtn) {
        const id = parseInt(qvBtn.dataset.id, 10);
        if (id) openQuickView(id);
        return;
      }

      const wishBtn = e.target.closest('.product-wish-btn');
      if (wishBtn) {
        const id = parseInt(wishBtn.dataset.id, 10);
        if (id) toggleWishlist(id);
        return;
      }

      // Clicking anywhere on saree card (thumbnail, title, details) except buttons opens Quick View
      const card = e.target.closest('.product-card');
      if (card && !e.target.closest('button') && !e.target.closest('a')) {
        const id = parseInt(card.dataset.id, 10);
        if (id) openQuickView(id);
        return;
      }
    });
  }

  // 8. Pagination Delegation
  const paginationBar = document.getElementById('pagination-bar');
  if (paginationBar) {
    paginationBar.addEventListener('click', (e) => {
      const pageBtn = e.target.closest('.page-btn');
      if (!pageBtn) return;

      const pageVal = pageBtn.dataset.page;
      const filtered = getFilteredProducts();
      const totalPages = Math.ceil(filtered.length / STORE_CONFIG.itemsPerPage);

      if (pageVal === 'next') {
        if (currentPage < totalPages) currentPage += 1;
      } else {
        const num = parseInt(pageVal, 10);
        if (num) currentPage = num;
      }

      renderProducts();
      const shopSec = document.getElementById('shop');
      if (shopSec) shopSec.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // 9. Top Search Bar Toggle
  const searchToggle = document.getElementById('search-toggle-btn');
  const searchDrawer = document.getElementById('search-bar-wrapper');
  const searchClose = document.getElementById('search-close-btn');

  if (searchToggle && searchDrawer) {
    searchToggle.addEventListener('click', () => {
      searchDrawer.classList.toggle('open');
      if (searchDrawer.classList.contains('open')) {
        const input = document.getElementById('search-input');
        if (input) input.focus();
      }
    });
  }
  if (searchClose && searchDrawer) {
    searchClose.addEventListener('click', () => {
      searchDrawer.classList.remove('open');
    });
  }

  // 10. Drawer Toggles
  const cartToggle = document.getElementById('cart-toggle-btn');
  const mobileCartToggle = document.getElementById('mobile-cart-btn');
  const cartClose = document.getElementById('cart-close-btn');

  if (cartToggle) cartToggle.addEventListener('click', openCartDrawer);
  if (mobileCartToggle) mobileCartToggle.addEventListener('click', openCartDrawer);
  if (cartClose) cartClose.addEventListener('click', closeCartDrawer);

  const wishToggle = document.getElementById('wishlist-toggle-btn');
  const mobileWishToggle = document.getElementById('mobile-wishlist-btn');
  const wishClose = document.getElementById('wishlist-close-btn');

  if (wishToggle) wishToggle.addEventListener('click', openWishlistDrawer);
  if (mobileWishToggle) mobileWishToggle.addEventListener('click', openWishlistDrawer);
  if (wishClose) wishClose.addEventListener('click', closeWishlistDrawer);

  // Enforce 10-digit numeric-only input on Mobile Number field
  const custPhoneInput = document.getElementById('cust-phone');
  if (custPhoneInput) {
    custPhoneInput.addEventListener('input', () => {
      const digitsOnly = custPhoneInput.value.replace(/\D/g, '').slice(0, 10);
      if (custPhoneInput.value !== digitsOnly) {
        custPhoneInput.value = digitsOnly;
      }
    });
  }

  // Overlay click closes all drawers & modals
  const overlay = document.getElementById('nav-overlay');
  if (overlay) {
    overlay.addEventListener('click', () => {
      closeCartDrawer();
      closeWishlistDrawer();
      const navMenu = document.getElementById('nav-links');
      if (navMenu) navMenu.classList.remove('open');
    });
  }

  // Modal Close
  const modalClose = document.getElementById('modal-close-btn');
  const qvOverlay = document.getElementById('quick-view-overlay');
  if (modalClose) modalClose.addEventListener('click', closeQuickView);
  if (qvOverlay) {
    qvOverlay.addEventListener('click', (e) => {
      if (e.target === qvOverlay) closeQuickView();
    });
  }

  // Mobile Hamburger Menu
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-links');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      if (overlay) overlay.classList.toggle('active', navMenu.classList.contains('open'));
    });
  }

  // 11. Scroll Interaction Engine (Progress Bar, Sticky Nav Depth, Back-to-Top)
  const progressBar = document.getElementById('scroll-progress-bar');
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Gold Progress Bar
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
    }

    // Navbar scrolled depth
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 20);
    }

    // Back to top button
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 350);
    }
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 12. Checkout Modal (Delivery Details -> Direct Cashfree Payment Page)
  const btnOpenCheckout = document.getElementById('btn-open-checkout');
  const btnCloseCheckout = document.getElementById('checkout-modal-close');
  const btnGotoStep2 = document.getElementById('btn-goto-step-2');
  const checkoutDetailsForm = document.getElementById('checkout-details-form');
  const successModalClose = document.getElementById('success-modal-close');

  if (btnOpenCheckout) btnOpenCheckout.addEventListener('click', () => openCheckoutModal());
  if (btnCloseCheckout) btnCloseCheckout.addEventListener('click', closeCheckoutModal);
  if (btnGotoStep2) {
    btnGotoStep2.addEventListener('click', (e) => {
      if (checkoutDetailsForm && !checkoutDetailsForm.checkValidity()) {
        checkoutDetailsForm.reportValidity();
        return;
      }
      e.preventDefault();
      goToPaymentStep();
    });
  }
  if (checkoutDetailsForm) {
    checkoutDetailsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      goToPaymentStep();
    });
  }
  const custStateInput = document.getElementById('cust-state');
  if (custStateInput) {
    custStateInput.addEventListener('input', updateCheckoutSummaryTotals);
    custStateInput.addEventListener('change', updateCheckoutSummaryTotals);
  }
  if (successModalClose) successModalClose.addEventListener('click', closeOrderSuccessModal);

  // Direct Buy Now click delegation on cards
  document.addEventListener('click', (e) => {
    const buyBtn = e.target.closest('.btn-card-buynow');
    if (buyBtn) {
      const id = parseInt(buyBtn.getAttribute('data-id'), 10);
      if (id) {
        buyNowSingleProduct(id);
      }
    }
  });

  // Close modals on clicking backdrop overlay
  ['checkout-modal', 'order-success-modal', 'quick-view-overlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target === el) {
          el.classList.remove('open');
          document.body.classList.remove('no-scroll');
        }
      });
    }
  });

  // Ensure clean native responsive view (no forced desktop frame)
  try {
    document.documentElement.classList.remove('mobile-preview-active');
    localStorage.removeItem('cbtrendz_view_mode');
  } catch (e) { }
}

function initLogoUploader() {
  const input = document.getElementById('logo-upload-input');
  const uploadTriggers = document.querySelectorAll('[data-logo-upload-trigger]');
  const resetTriggers = document.querySelectorAll('[data-logo-reset-trigger]');

  if (window.CBLogoManager) {
    window.CBLogoManager.syncLogo();
  }

  if (input && uploadTriggers.length) {
    uploadTriggers.forEach((btn) => {
      btn.addEventListener('click', () => input.click());
    });

    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;

      if (!file.type || !file.type.startsWith('image/')) {
        showToast('Please select a valid image file (PNG, JPG, WebP, or SVG)');
        input.value = '';
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        showToast('Logo image must be 2 MB or smaller');
        input.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && window.CBLogoManager) {
          window.CBLogoManager.saveLogo(reader.result);
          showToast('Logo updated across header and favicon!');
        }
        input.value = '';
      };
      reader.onerror = () => {
        showToast('Unable to read the selected logo image');
        input.value = '';
      };
      reader.readAsDataURL(file);
    });
  }

  resetTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.CBLogoManager) {
        window.CBLogoManager.resetLogo();
        showToast('Default CB TRENDZ logo restored');
      }
    });
  });
}

function initSideSupport() {
  const wrap = document.getElementById('side-support-wrap');
  const btn = document.getElementById('side-support-btn');
  const card = document.getElementById('side-support-card');
  const closeBtn = document.getElementById('side-support-close');
  if (!wrap || !btn || !card) return;

  const setOpen = (isOpen) => {
    card.hidden = !isOpen;
    btn.setAttribute('aria-expanded', String(isOpen));
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(card.hidden);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => setOpen(false));
  }

  document.addEventListener('click', (e) => {
    if (!card.hidden && !wrap.contains(e.target)) {
      setOpen(false);
    }
  });
}

/* ============================================================
   10. APPLICATION INITIALIZATION
   ============================================================ */
function initApp() {
  outOfStockKeys = loadLocalOutOfStockKeys();
  remainingStockByKey = loadLocalRemainingByKey();
  loadStorage();
  updateCartUI();
  updateWishlistUI();
  renderProducts();
  initEvents();
  initLogoUploader();
  initSideSupport();
  fetchStockStatus();
  fetchGatewayConfig();
  checkReturnedOrder();

  const shareParams = new URLSearchParams(window.location.search);
  const sharedSareeId = parseInt(shareParams.get('saree'), 10);
  const sharedColor = shareParams.get('color');
  if (sharedSareeId && PRODUCTS.some(prod => prod.id === sharedSareeId)) {
    if (sharedColor) {
      selectProductColor(sharedSareeId, sharedColor);
    }
    openQuickView(sharedSareeId);
  }

  console.log('%c✦ CB TRENDZ — Cashfree & Pure Payment Engine Loaded ✦', 'color:#D4AF70; background:#3E0A16; font-size:1.15rem; padding:8px 14px; font-weight:bold;');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}


/* ============================================================
   11. REAL CASHFREE PAYMENT ENGINE (Dynamic UPI QR & Modal Checkout)
   ============================================================ */
const PAYMENT_FRONTEND_CONFIG = {
  storeName: 'CB TRENDZ',
  whatsappNumber: '918778522690',
  defaultScannerImage: 'images/scanner.jpeg'
};

// Automatic API origin resolution (Uses relative /api/* on localhost:5000 or deployed Vercel/HTTPS domains; falls back to localhost:5000 on file:// or Live Server)
const API_BASE = (typeof window !== 'undefined' && window.location && (
  window.location.protocol === 'file:' ||
  ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port && window.location.port !== '5000')
))
  ? 'http://localhost:5000'
  : '';

let currentCheckoutItems = [];
let currentCustomer = null;
let currentCashfreeOrder = null;
let cashfreeGatewayConfig = null;
let cashfreeSdkInstance = null;
let paymentStatusPollingInterval = null;
let isOrderConfirmed = false;
let isPaymentSignalPending = false;
let hasUserOpenedPhonePe = false;
let isProcessingPayment = false;

const OVERLOAD_STATUS_CODES = new Set([429, 502, 503, 504]);
const FRIENDLY_OVERLOAD_MSG = 'Our website is busy due to high traffic right now. Please wait a few seconds and try again — your cart is safe!';

async function fetchJsonWithRetry(url, options = {}, config = {}) {
  const {
    timeoutMs = 15000,
    retries = 1,
    retryDelayMs = 1200,
    onRetry = null
  } = config;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { ...options, signal: controller.signal } : options);
      if (timer) clearTimeout(timer);

      const data = await res.json().catch(() => null);
      const overloaded = OVERLOAD_STATUS_CODES.has(res.status) || (!res.ok && !data);

      if (overloaded && attempt < retries) {
        if (typeof onRetry === 'function') onRetry(attempt + 1);
        await new Promise(resolve => setTimeout(resolve, retryDelayMs * (attempt + 1)));
        continue;
      }

      return { ok: res.ok, status: res.status, overloaded, timedOut: false, data };
    } catch (err) {
      if (timer) clearTimeout(timer);
      const timedOut = err && err.name === 'AbortError';
      if (attempt < retries) {
        if (typeof onRetry === 'function') onRetry(attempt + 1);
        await new Promise(resolve => setTimeout(resolve, retryDelayMs * (attempt + 1)));
        continue;
      }
      return { ok: false, status: 0, overloaded: true, timedOut, data: null, error: err };
    }
  }
}

// Query backend payment config
async function fetchGatewayConfig() {
  try {
    const result = await fetchJsonWithRetry(`${API_BASE}/api/config`, {}, { timeoutMs: 8000, retries: 1 });
    if (result.ok && result.data && result.data.cashfree) {
      cashfreeGatewayConfig = result.data.cashfree;
    }
  } catch (e) {
    console.warn('Payment gateway config notice:', e.message);
  }
}

// Reset checkout modal to Delivery Details
function resetCheckoutSteps() {
  const step1 = document.getElementById('step-view-details');
  if (step1) step1.style.display = 'block';

  const btnGotoStep2 = document.getElementById('btn-goto-step-2');
  const btnGotoText = document.getElementById('btn-goto-step-2-text');
  if (btnGotoStep2) btnGotoStep2.disabled = false;
  if (btnGotoText) btnGotoText.textContent = 'Proceed to Pay (Cashfree) →';

  isPaymentSignalPending = false;
  hasUserOpenedPhonePe = false;
  isProcessingPayment = false;

  const modalCard = document.querySelector('.checkout-modal-card');
  if (modalCard) modalCard.scrollTop = 0;
}

let hasTrackedInitiateCheckoutForAttempt = false;

// Store confirmed customer for the current active order session
function resetInitiateCheckoutGuard() {
  hasTrackedInitiateCheckoutForAttempt = false;
}
async function goToPaymentStep() {
  const nameEl = document.getElementById('cust-name');
  const phoneEl = document.getElementById('cust-phone');
  const addressEl = document.getElementById('cust-address');
  const cityEl = document.getElementById('cust-city');
  const stateEl = document.getElementById('cust-state');
  const pincodeEl = document.getElementById('cust-pincode');
  const emailEl = document.getElementById('cust-email');

  const name = nameEl?.value.trim();
  const phone = phoneEl?.value.trim();
  const email = emailEl?.value.trim() || '';
  const address = addressEl?.value.trim();
  let city = cityEl?.value.trim();
  const state = stateEl?.value.trim() || '';
  let pincode = pincodeEl?.value.trim();

  if (!name) {
    showToast('Please enter your name');
    nameEl?.focus();
    return;
  }

  const phoneDigits = phone ? phone.replace(/\D/g, '') : '';
  if (!phoneDigits || phoneDigits.length < 10) {
    showToast('Please enter a valid 10-digit mobile number');
    phoneEl?.focus();
    return;
  }

  if (!address) {
    showToast('Please enter complete delivery address');
    addressEl?.focus();
    return;
  }

  if (!pincode && address) {
    const pinMatch = address.match(/\b([1-9][0-9]{5})\b/);
    if (pinMatch) {
      pincode = pinMatch[1];
      if (pincodeEl) pincodeEl.value = pincode;
    }
  }

  if (!city && address) {
    const parts = address.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      city = parts[parts.length - 1].replace(/[0-9]/g, '').trim();
      if (cityEl && city) cityEl.value = city;
    }
  }

  if (!city) {
    showToast('Please enter your city/town');
    cityEl?.focus();
    return;
  }

  if (stateEl && !state) {
    showToast('Please enter your state');
    stateEl.focus();
    return;
  }

  const pinDigits = pincode ? pincode.replace(/\D/g, '') : '';
  if (!pinDigits || pinDigits.length !== 6) {
    showToast('Please enter a valid 6-digit pincode');
    pincodeEl?.focus();
    return;
  }

  // Store confirmed customer for the current active order session
  currentCustomer = {
    name,
    phone: phoneDigits.length === 10 ? phoneDigits : phoneDigits.slice(-10),
    email,
    address,
    city,
    state,
    pincode: pinDigits
  };

  if (!hasTrackedInitiateCheckoutForAttempt && window.CBMetaTracker && Array.isArray(currentCheckoutItems) && currentCheckoutItems.length > 0) {
    hasTrackedInitiateCheckoutForAttempt = true;
    const itemsSubtotal = currentCheckoutItems.reduce(
      (sum, it) => sum + ((Number(it.price) || 0) * (parseInt(it.quantity, 10) || 1)),
      0
    );
    const deliveryFee = calculateClientDeliveryCharge(currentCheckoutItems, currentCustomer.state);
    window.CBMetaTracker.trackInitiateCheckout(currentCheckoutItems, itemsSubtotal + deliveryFee);
  }

  const btnGotoStep2 = document.getElementById('btn-goto-step-2');
  const btnGotoText = document.getElementById('btn-goto-step-2-text');
  if (btnGotoStep2) btnGotoStep2.disabled = true;
  if (btnGotoText) btnGotoText.textContent = 'Connecting to Cashfree...';

  const resetProceedBtn = () => {
    if (btnGotoStep2) btnGotoStep2.disabled = false;
    if (btnGotoText) btnGotoText.textContent = 'Proceed to Pay (Cashfree) →';
  };

  isOrderConfirmed = false;

  // Create verified Cashfree order on backend, then redirect directly to Cashfree Payment Server
  try {
    const result = await fetchJsonWithRetry(
      `${API_BASE}/api/create-order`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: currentCheckoutItems,
          customer: currentCustomer
        })
      },
      {
        timeoutMs: 18000,
        retries: 1,
        retryDelayMs: 1200,
        onRetry: () => {
          if (btnGotoText) btnGotoText.textContent = 'High traffic — retrying...';
        }
      }
    );

    const data = result.data;
    if (!result.ok || !data || !data.success) {
      resetProceedBtn();
      const isLocal = (window.location.protocol === 'file:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (result.status === 0 && isLocal && !result.timedOut) {
        showToast('Payment server is offline. Please run "node server/server.js" and open http://localhost:5000.');
      } else if (result.overloaded) {
        showToast((data && data.message) || FRIENDLY_OVERLOAD_MSG);
      } else {
        showToast((data && data.message) || 'Unable to start checkout right now. Please try again in a moment.');
      }
      return;
    }

    if (data.isSandboxMock || !data.paymentSessionId || String(data.paymentSessionId).startsWith('session_sandbox_demo_')) {
      resetProceedBtn();
      showToast('Cashfree API keys are not configured on the server. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in environment variables.');
      return;
    }

    if (typeof window.Cashfree === 'undefined') {
      resetProceedBtn();
      showToast('Cashfree Checkout SDK failed to load. Please refresh and try again.');
      return;
    }

    currentCashfreeOrder = data;

    try {
      localStorage.setItem('cbtrendz_pending_order', JSON.stringify({
        orderId: data.orderId,
        amount: data.amount,
        items: currentCheckoutItems,
        customer: currentCustomer,
        createdAt: new Date().toISOString()
      }));
    } catch (e) { }

    const cf = getCashfreeSdkInstance();
    if (!cf) {
      resetProceedBtn();
      showToast('Could not initialize Cashfree SDK. Please refresh and try again.');
      return;
    }

    if (btnGotoText) btnGotoText.textContent = 'Redirecting to Cashfree...';
    showToast('Redirecting to Cashfree Payment Server...');

    cf.checkout({
      paymentSessionId: data.paymentSessionId,
      redirectTarget: '_self'
    }).then((result) => {
      resetProceedBtn();
      if (result && result.error) {
        console.warn('Cashfree checkout notice:', result.error);
        showToast(result.error.message || 'Cashfree checkout could not be opened.');
      }
    }).catch((cfErr) => {
      resetProceedBtn();
      console.error('Cashfree checkout error:', cfErr);
      showToast('Error opening Cashfree page: ' + (cfErr.message || 'Please retry.'));
    });
  } catch (err) {
    resetProceedBtn();
    console.error('Error contacting backend server:', err);
    showToast(FRIENDLY_OVERLOAD_MSG);
  }
}

// Stop polling loop
function stopPaymentStatusPolling() {
  if (paymentStatusPollingInterval) {
    clearInterval(paymentStatusPollingInterval);
    paymentStatusPollingInterval = null;
  }
}

// Active polling loop for live payment status from backend
function startPaymentStatusPolling(orderId) {
  stopPaymentStatusPolling();
  if (!orderId) return;

  let pollCount = 0;
  const maxPolls = 360; // 15 minutes (360 * 2.5s)

  paymentStatusPollingInterval = setInterval(async () => {
    pollCount++;
    if (pollCount > maxPolls || isOrderConfirmed) {
      stopPaymentStatusPolling();
      return;
    }
    await checkPaymentStatusOnce(orderId, false);
  }, 2500);
}

// Check payment status once against Cashfree server
async function checkPaymentStatusOnce(orderId, isManualClick = false) {
  if (!orderId || isOrderConfirmed) return;

  try {
    const result = await fetchJsonWithRetry(
      `${API_BASE}/api/verify-payment?order_id=${encodeURIComponent(orderId)}`,
      {},
      { timeoutMs: 12000, retries: 0 }
    );
    const data = result.data;
    if (!result.ok || !data) {
      if (isManualClick) {
        showToast(result.overloaded
          ? 'Busy right now — still checking your payment. Please wait a few seconds.'
          : 'Could not reach payment server. Please verify your internet connection.');
      }
      return;
    }

    if (data.success && data.status === 'PAID') {
      stopPaymentStatusPolling();
      const signalCard = document.getElementById('payment-signal-card');
      const signalTitle = document.getElementById('signal-status-title');
      const signalDesc = document.getElementById('signal-status-desc');
      const signalCore = document.getElementById('signal-radar-core');

      if (signalCard) signalCard.classList.add('signal-detected');
      if (signalCore) signalCore.textContent = '✓';
      if (signalTitle) signalTitle.textContent = '⚡ Payment Verified!';
      if (signalDesc) signalDesc.textContent = `Payment captured (Ref: ${data.transactionRef || data.paymentId}). Confirming your order and opening WhatsApp...`;

      showToast('✓ Payment Verified! Order Confirmed.');

      setTimeout(() => {
        executeOrderConfirmation(data);
      }, 700);
    } else if (data.status === 'FAILED') {
      stopPaymentStatusPolling();
      const signalTitle = document.getElementById('signal-status-title');
      const signalDesc = document.getElementById('signal-status-desc');
      if (signalTitle) signalTitle.textContent = '❌ Payment Failed or Cancelled';
      if (signalDesc) signalDesc.textContent = data.message || 'Payment was not completed. Please retry.';
      showToast('⚠️ Payment was not completed. Please retry.');
    } else if (isManualClick) {
      showToast('⏳ Payment is still pending. If you just paid, please allow 3-5 seconds for bank confirmation.');
    }
  } catch (err) {
    console.warn('Payment status check error:', err);
    if (isManualClick) showToast('Checking payment status...');
  }
}

// Cashfree SDK Instance Loader
let cashfreeSdkMode = null;
function getCashfreeSdkInstance() {
  const targetMode = (
    (currentCashfreeOrder && currentCashfreeOrder.cashfreeEnv) ||
    (cashfreeGatewayConfig && cashfreeGatewayConfig.env)
  ) === 'production' ? 'production' : 'sandbox';

  if (cashfreeSdkInstance && cashfreeSdkMode === targetMode) return cashfreeSdkInstance;
  if (typeof window.Cashfree !== 'undefined') {
    try {
      cashfreeSdkInstance = window.Cashfree({ mode: targetMode });
      cashfreeSdkMode = targetMode;
      return cashfreeSdkInstance;
    } catch (e) {
      console.warn('Cashfree constructor error:', e.message);
    }
  }
  return null;
}

// Real PhonePe UPI Payment
function payWithPhonePe() {
  const order = currentCashfreeOrder;
  const amount = order ? order.amount : (currentCheckoutItems.reduce((s, i) => s + (i.price * i.quantity), 0));
  const orderId = order ? order.orderId : ('CBT_' + Date.now());
  const upiId = '8778522690@upi';
  const name = encodeURIComponent('CB TRENDZ');
  const note = encodeURIComponent(`Saree Order ${orderId}`);

  const phonepeUri = `phonepe://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;
  const genericUpiUri = `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;

  showToast('Opening PhonePe App...');

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    window.location.href = phonepeUri;
    setTimeout(() => {
      window.location.href = genericUpiUri;
    }, 1200);
  } else {
    const scanner = document.getElementById('phonepe-scanner-img');
    if (scanner) scanner.scrollIntoView({ behavior: 'smooth' });
    showToast('📱 Scan the QR code below with your PhonePe app to pay ' + formatINR(amount));
  }
}

// Real Google Pay (GPay) Payment
function payWithGooglePay() {
  const order = currentCashfreeOrder;
  const amount = order ? order.amount : (currentCheckoutItems.reduce((s, i) => s + (i.price * i.quantity), 0));
  const orderId = order ? order.orderId : ('CBT_' + Date.now());
  const upiId = '8778522690@upi';
  const name = encodeURIComponent('CB TRENDZ');
  const note = encodeURIComponent(`Saree Order ${orderId}`);

  const gpayUri = `tez://upi/pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;
  const genericUpiUri = `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;

  showToast('Opening Google Pay...');

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    window.location.href = gpayUri;
    setTimeout(() => {
      window.location.href = genericUpiUri;
    }, 1200);
  } else {
    const scanner = document.getElementById('phonepe-scanner-img');
    if (scanner) scanner.scrollIntoView({ behavior: 'smooth' });
    showToast('📱 Scan the QR code below with your Google Pay app to pay ' + formatINR(amount));
  }
}

// Real Cashfree Payment Gateway (Cards, NetBanking, All UPI)
function openCashfreeCheckoutModal(customSessionId) {
  const order = currentCashfreeOrder;
  if (!order) {
    showToast('Payment order is initializing, please wait a moment...');
    return;
  }

  const sessionId = customSessionId || order.paymentSessionId;
  if (!sessionId) {
    showToast('Payment session ID not available. Please retry.');
    return;
  }

  if (typeof window.Cashfree === 'undefined') {
    showToast('Cashfree SDK is loading. Please check internet connection.');
    return;
  }

  try {
    const cf = getCashfreeSdkInstance();
    if (cf && sessionId && !sessionId.startsWith('session_sandbox_demo_')) {
      showToast('Redirecting to Cashfree Payment Page...');
      cf.checkout({
        paymentSessionId: sessionId,
        redirectTarget: '_self'
      }).then((result) => {
        if (result && result.error) {
          console.warn('Cashfree checkout notice:', result.error);
          showToast(result.error.message || 'Cashfree checkout could not be opened.');
        }
      });
    } else {
      showToast('Configure live CASHFREE_APP_ID and CASHFREE_SECRET_KEY in .env, or pay via PhonePe / Google Pay UPI above.');
    }
  } catch (err) {
    console.error('Error opening Cashfree checkout:', err);
    showToast('Error opening Cashfree: ' + err.message);
  }
}

// Confirm Payment & Open WhatsApp Receipt immediately with Saree Details & Photos
function confirmPaidOrder() {
  const order = currentCashfreeOrder;
  if (!order || !order.orderId) {
    showToast('No active order found.');
    return;
  }

  showToast('✓ Payment Confirmed! Opening WhatsApp with Saree Photos...');

  isOrderConfirmed = false;

  const orderId = order.orderId;
  const paymentId = `upi_${Date.now()}`;
  const transactionRef = `UPI${Date.now().toString().slice(-8)}`;

  // 1. Immediately execute confirmation, open WhatsApp, and show receipt in direct user tap context
  executeOrderConfirmation({
    ...order,
    status: 'PAID',
    paymentId,
    transactionRef,
    paymentMethod: 'UPI (PhonePe / GPay)'
  });

  // 2. Notify backend server asynchronously
  fetch(`${API_BASE}/api/confirm-upi-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId: orderId })
  }).then(r => r.json()).then(data => {
    console.log('Server order status updated to PAID:', data);
  }).catch(err => {
    console.warn('Backend payment confirmation update notice:', err);
  });
}

// Automatically check order status when customer is redirected back from Cashfree
async function checkReturnedOrder() {
  if (typeof window === 'undefined' || !window.location) return;
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('cf_order_id') || urlParams.get('order_id');
  if (!orderId) return;

  showToast('Verifying payment with Cashfree...');
  try {
    const res = await fetch(`${API_BASE}/api/verify-payment?order_id=${encodeURIComponent(orderId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.status === 'PAID') {
        showToast('✓ Payment Verified by Cashfree! Order Confirmed.');
        executeOrderConfirmation(data);
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (e) { }
      } else if (data.status === 'PENDING') {
        showToast('⏳ Cashfree payment is processing. Checking status...');
        startPaymentStatusPolling(orderId);
      }
    }
  } catch (err) {
    console.warn('Error checking returned Cashfree order:', err);
  }
}

// Step 2 -> Step 1 back to edit details
function backToDetailsStep() {
  resetCheckoutSteps();
}

// Buy Now clicked on a specific saree card or modal -> Step 1: Order Details with Price & Customer Delivery Address
function buyNowSingleProduct(productId) {
  const p = PRODUCTS.find(item => item.id === productId);
  if (!p) return;
  const activeColor = p.colors ? p.colors.find(c => c.id === (p.selectedColor || p.colors[0].id)) : null;
  const activeColorId = activeColor ? activeColor.id : 'default';
  if (isVariantOutOfStock(productId, activeColorId)) {
    showToast(activeColor ? `${activeColor.name} is Out of Stock. Try another color!` : 'This saree is currently Out of Stock');
    return;
  }
  const itemName = activeColor ? `${p.name} - ${activeColor.name}` : p.name;
  const itemImg = activeColor ? activeColor.image : p.image;
  currentCheckoutItems = [{
    id: p.id,
    quantity: 1,
    name: itemName,
    price: p.price,
    image: itemImg,
    colorId: activeColorId,
    color: activeColor ? activeColor.name : undefined
  }];
  // Opens Step 1 with saree details, price breakdown, and delivery form
  openCheckoutModalWithItems(currentCheckoutItems);
}

// Open Checkout from Shopping Bag -> Step 1: Order Details with Price & Customer Delivery Address
function openCheckoutModal() {
  if (cart.length === 0) {
    showToast('Your bag is empty! Click "Buy Now" on any saree.');
    return;
  }
  const oosCartItem = cart.find(item => isVariantOutOfStock(item.id, item.colorId || 'default'));
  if (oosCartItem) {
    showToast('An item in your bag is now Out of Stock. Please remove it or pick another color.');
    return;
  }
  closeCartDrawer();
  currentCheckoutItems = cart.map(item => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    const col = p && p.colors ? p.colors.find(c => c.id === (item.colorId || p.selectedColor || p.colors[0].id)) : null;
    return {
      id: item.id,
      quantity: item.quantity,
      name: p ? (col ? `${p.name} - ${col.name}` : p.name) : 'Saree',
      price: p ? p.price : 0,
      image: col ? col.image : (p ? p.image : 'images/saree1.webp'),
      colorId: col ? col.id : (item.colorId || 'default'),
      color: col ? col.name : item.colorName
    };
  });

  openCheckoutModalWithItems(currentCheckoutItems);
}

function isTamilNaduStateClient(state) {
  const norm = String(state || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!norm) return true;
  return norm.includes('tamilnadu') || norm === 'tn' || norm === 'tamil';
}

function calculateClientDeliveryCharge(items, state) {
  const chargeableQty = (items || []).reduce((sum, item) => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    if (item.freeDelivery || (prod && prod.freeDelivery)) return sum;
    return sum + (parseInt(item.quantity, 10) || 1);
  }, 0);
  if (chargeableQty <= 0) return 0;
  return isTamilNaduStateClient(state) ? (80 * chargeableQty) : 200;
}

function updateCheckoutSummaryTotals() {
  const totalEl = document.getElementById('checkout-total');
  const deliveryChargeEl = document.getElementById('checkout-delivery-charge');
  const stateVal = document.getElementById('cust-state')?.value.trim() || '';

  const items = currentCheckoutItems || [];
  let subtotal = 0;
  items.forEach(item => {
    const qty = parseInt(item.quantity, 10) || 1;
    subtotal += (item.price || 0) * qty;
  });

  const deliveryCharge = items.length ? calculateClientDeliveryCharge(items, stateVal) : 0;

  if (deliveryChargeEl) {
    deliveryChargeEl.textContent = formatINR(deliveryCharge);
  }
  if (totalEl) {
    totalEl.textContent = formatINR(subtotal + deliveryCharge);
  }
}

// Populate and Display Payment Modal
function openCheckoutModalWithItems(items) {
  closeCartDrawer();
  hasTrackedInitiateCheckoutForAttempt = false;
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  // Always initialize on Step 1 (Delivery Details)
  resetCheckoutSteps();

  // Always start with clean, blank input fields so customer can fill her own details
  try {
    localStorage.removeItem('cbtrendz_customer_info');
  } catch (e) { }

  const form = document.getElementById('checkout-details-form');
  if (form) form.reset();
  const nameEl = document.getElementById('cust-name');
  const phoneEl = document.getElementById('cust-phone');
  const addrEl = document.getElementById('cust-address');
  const cityEl = document.getElementById('cust-city');
  const stateEl = document.getElementById('cust-state');
  const pinEl = document.getElementById('cust-pincode');
  if (nameEl) nameEl.value = '';
  if (phoneEl) phoneEl.value = '';
  if (addrEl) addrEl.value = '';
  if (cityEl) cityEl.value = '';
  if (stateEl) stateEl.value = '';
  if (pinEl) pinEl.value = '';

  const preview = document.getElementById('checkout-items-preview');

  if (preview) {
    preview.innerHTML = items.map(item => {
      const itemTot = item.price * item.quantity;
      return `
        <div class="checkout-item-row">
          <img src="${item.image}" alt="${item.name}" class="checkout-item-img" onerror="this.onerror=null; this.src='images/saree1.webp';" />
          <div class="checkout-item-name">
            <strong>${item.name}</strong>
            <div class="checkout-item-qty">Qty: ${item.quantity} × ${formatINR(item.price)}</div>
          </div>
          <div class="checkout-item-price">${formatINR(itemTot)}</div>
        </div>
      `;
    }).join('');
  }

  updateCheckoutSummaryTotals();

  modal.classList.add('open');
  document.body.classList.add('no-scroll');
  if (window.CBMetaTracker) {
    window.CBMetaTracker.trackViewContent(p);
  }
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.remove('open');
  document.body.classList.remove('no-scroll');
  stopPaymentStatusPolling();
  isPaymentSignalPending = false;
  hasUserOpenedPhonePe = false;
  isProcessingPayment = false;
}

// Copy UPI ID helper
function copyUpiId(id) {
  const text = id || '8778522690@upi';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('✓ UPI ID copied: ' + text);
    }).catch(() => {
      showToast('UPI ID: ' + text);
    });
  } else {
    showToast('UPI ID: ' + text);
  }
}

// Copy Delivery Address helper (Click address or Copy button)
function copyDeliveryAddress() {
  let text = '';
  if (currentCustomer) {
    text = `${currentCustomer.name}, Phone: ${currentCustomer.phone}, Address: ${currentCustomer.address}, ${currentCustomer.city} - ${currentCustomer.pincode}`;
  } else {
    const recapName = document.getElementById('recap-name')?.textContent || '';
    const recapPhone = document.getElementById('recap-phone')?.textContent || '';
    const recapAddr = document.getElementById('recap-address')?.textContent || '';
    text = `${recapName} (${recapPhone}), ${recapAddr}`;
  }

  if (!text || text.includes('Customer') || text.includes('Address')) {
    showToast('Please enter your delivery details first');
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('✓ Delivery address copied to clipboard!');
    }).catch(() => {
      showToast('Address: ' + text);
    });
  } else {
    showToast('✓ Address: ' + text);
  }
}

// Build public, high-resolution direct photo URL for WhatsApp preview
function getPublicSareeImageUrl(localPath) {
  if (!localPath) return '';
  if (localPath.startsWith('http://') || localPath.startsWith('https://')) return localPath;
  const cleanPath = localPath.replace(/^\.?\//, '');
  if (typeof window !== 'undefined' && window.location && window.location.protocol === 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.origin}/${encodeURI(cleanPath)}`;
  }
  return `https://raw.githubusercontent.com/dineshkumar13042005-sketch/CB-TRENDZ/main/${encodeURI(cleanPath)}`;
}

// Send Order to WhatsApp with Saree Photo (Direct Universal Link to Store Owner)
function dispatchOrderToWhatsApp(whatsappMsg) {
  const waNumber = STORE_CONFIG.whatsappNumber || '918778522690';
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(whatsappMsg)}`;

  try {
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = waUrl;
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  } catch (err) {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }
  return waUrl;
}

// Finalize Order & WhatsApp Notification (GENUINE Verified Payment & Saree Photo)
function executeOrderConfirmation(paymentResult) {
  const orderData = paymentResult?.order || paymentResult || {};
  const items = (currentCheckoutItems && currentCheckoutItems.length > 0)
    ? currentCheckoutItems
    : (orderData?.items || []);
  const customer = currentCustomer || orderData?.customer || { name: 'Valued Customer', phone: STORE_CONFIG.whatsappNumber || '918778522690' };

  if (!items || items.length === 0) return;

  isOrderConfirmed = true;
  stopPaymentStatusPolling();

  if (window.CBMetaTracker && paymentResult && paymentResult.verifiedPaid === true) {
    window.CBMetaTracker.trackVerifiedPurchase(paymentResult);
    markLocalItemsOutOfStock(items);
  }

  const orderId = paymentResult?.orderId || orderData?.orderId || currentCashfreeOrder?.orderId || ('CBT-' + Math.floor(100000 + Math.random() * 900000));
  const paymentId = paymentResult?.paymentId || orderData?.paymentId || ('cf_pay_' + Date.now().toString(36));
  const transactionRef = paymentResult?.transactionRef || orderData?.bankTxnId || paymentId;
  const totalAmount = paymentResult?.amount || orderData?.amount || items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const paymentMethod = paymentResult?.paymentMethod || orderData?.paymentMethod || 'UPI (PhonePe / GPay)';

  // Prepare WhatsApp Message with complete saree and delivery information AND direct high-res photo links
  const itemsText = items.map((item, idx) => {
    const photoUrl = getPublicSareeImageUrl(item.image);
    return [
      `👘 *Saree ${idx + 1}:* ${item.name}`,
      `   • Quantity: ${item.quantity}`,
      `   • Price: ₹${(item.price * item.quantity).toLocaleString('en-IN')}`,
      photoUrl ? `   📸 *Saree Photo:* ${photoUrl}` : ''
    ].filter(Boolean).join('\n');
  }).join('\n\n');

  const nowStr = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const whatsappMsg = [
    `🛍️ *CONFIRMED SAREE ORDER — ${STORE_CONFIG.name}*`,
    `──────────────────────`,
    `🆔 *Order ID:* ${orderId}`,
    `📅 *Date:* ${nowStr}`,
    ``,
    `📦 *SAREES ORDERED:*`,
    itemsText,
    ``,
    `💰 *TOTAL AMOUNT PAID:* ₹${totalAmount.toLocaleString('en-IN')}`,
    `📱 *PAYMENT METHOD:* ${paymentMethod}`,
    `💳 *PAYMENT STATUS:* CONFIRMED / PAID`,
    `🔢 *TRANSACTION REF:* ${transactionRef}`,
    `──────────────────────`,
    `📍 *CUSTOMER DELIVERY DETAILS:*`,
    `👤 *Name:* ${customer.name}`,
    `📞 *Phone / WhatsApp:* ${customer.phone}`,
    `🏠 *Address:* ${customer.address}`,
    customer.city ? `🏙️ *City:* ${customer.city}` : '',
    customer.pincode ? `📮 *Pincode:* ${customer.pincode}` : '',
    `──────────────────────`,
    `✅ *Payment of ₹${totalAmount.toLocaleString('en-IN')} has been completed. Saree photo is linked above. Please confirm and dispatch my saree order to my address.*`,
    `Thank you!`
  ].filter(Boolean).join('\n');

  // Open WhatsApp immediately with message and saree photos
  const waUrl = dispatchOrderToWhatsApp(whatsappMsg);

  // Display On-Screen Success Confirmation Screen
  showOrderSuccess({
    orderId,
    paymentId,
    transactionRef,
    customer,
    items: items,
    amount: totalAmount,
    whatsappUrl: waUrl,
    paymentMethod
  });

  // Reset shopping bag ONLY after verified payment
  cart = [];
  saveStorage();
  updateCartUI();
  try {
    localStorage.removeItem('cbtrendz_pending_order');
  } catch (e) { }
  currentCheckoutItems = [];
  currentCustomer = null;
  currentCashfreeOrder = null;
}

// Display Order Success Screen & Printable Receipt
function showOrderSuccess(order) {
  closeCheckoutModal();

  const successModal = document.getElementById('order-success-modal');
  const content = document.getElementById('success-content');
  if (!successModal || !content) return;

  const cust = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];

  content.innerHTML = `
    <div class="success-badge-circle">✓</div>
    <h2 class="success-title">Order Confirmed!</h2>
    <p class="success-subtitle">Thank you, <strong>${cust.name || 'valued customer'}</strong>! Your payment of <strong>${formatINR(order.amount)}</strong> has been verified and confirmed (Reference ID: <strong>${order.transactionRef || order.paymentId}</strong>).</p>

    <div class="success-receipt-card" id="printable-receipt">
      <div class="receipt-header-row">
        <div>
          <span style="font-size:0.75rem; color:#7A7272; display:block;">ORDER REFERENCE</span>
          <strong class="receipt-order-id">${order.orderId}</strong>
        </div>
        <span class="receipt-status-pill">PAID • ${order.paymentMethod || 'UPI Confirmed'}</span>
      </div>

      <div class="receipt-info-grid">
        <div>
          <span>CUSTOMER</span>
          <strong>${cust.name || 'Customer'}</strong>
          <small style="color:#7A7272;">${cust.phone || ''}</small>
        </div>
        <div>
          <span>TRANSACTION REFERENCE</span>
          <strong style="color:#10B981;">${order.transactionRef || order.paymentId}</strong>
          <small style="color:#7A7272;">Status: Confirmed / Paid</small>
        </div>
        <div style="grid-column: 1 / -1;">
          <span>DELIVERY ADDRESS</span>
          <p style="margin:0; font-size:0.85rem; color:#443F44;">
            ${cust.address || ''}${cust.city ? ', ' + cust.city : ''}${cust.pincode ? ' - ' + cust.pincode : ''}
          </p>
        </div>
      </div>

      <div class="receipt-items-list">
        ${items.map(item => `
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.86rem; margin-bottom:8px; padding-bottom:6px; border-bottom:1px dashed #EDE5DA;">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="${item.image}" alt="${item.name}" style="width:44px; height:54px; object-fit:contain; background:#FAF6F0; border-radius:6px; border:1px solid #D1C4E9;" onerror="this.onerror=null; this.src='images/saree1.webp';" />
              <div>
                <strong>${item.name}</strong>
                <div style="font-size:0.75rem; color:#7A7272;">Qty: ${item.quantity || 1} × ${formatINR(item.price)}</div>
              </div>
            </div>
            <strong>${formatINR((item.price || 0) * (item.quantity || 1))}</strong>
          </div>
        `).join('')}
      </div>

      <div class="receipt-total-row">
        <span>Total Amount Paid</span>
        <strong>${formatINR(order.amount || 0)}</strong>
      </div>
    </div>

    <div class="success-wa-notice">
      📲 WhatsApp order confirmation with saree photos has been opened. If WhatsApp did not open automatically, click the button below:
    </div>

    <div class="success-actions-row">
      <a href="${order.whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-success-wa">
        💬 Send / Open Order in WhatsApp (with Saree Photos)
      </a>
      <button class="btn-success-print" onclick="window.print()">
        🖨️ Print Invoice Receipt
      </button>
      <button class="btn-success-shop" onclick="closeOrderSuccessModal()">
        🛍️ Continue Shopping
      </button>
    </div>
  `;

  successModal.classList.add('open');
  document.body.classList.add('no-scroll');
}

function closeOrderSuccessModal() {
  const modal = document.getElementById('order-success-modal');
  if (modal) modal.classList.remove('open');
  document.body.classList.remove('no-scroll');
}
