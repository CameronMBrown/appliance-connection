import type { EditorBlock, PageData, Partner, ServiceCardAttrs } from '../lib/blocks/types';
import { PHONES, type RegionSlug } from '../lib/site';

/**
 * Mock content shaped exactly like a resolved `editorBlocks` tree, keyed by URL
 * path. This proves the whole render pipeline before WordPress is wired.
 * When WP is live, content.ts swaps this out for a GraphQL fetch — routes and
 * renderers don't change.
 *
 * Page composition + copy follow the Claude Design templates
 * (design-system/templates/{homepage,location,contact}). Placeholder copy is
 * labelled as such in visible text — never passed off as real.
 */

const SERVICES: Array<ServiceCardAttrs & { slug: string; subheading: string }> = [
  {
    slug: 'appliance-installation',
    title: 'Appliance installation',
    description: 'Every make and model, freestanding and built-in, with panels and venting.',
    subheading:
      'Freestanding and built-in — ranges, cooktops, wall ovens, dishwashers, OTR microwaves, laundry, and custom panels.',
  },
  {
    slug: 'gas-piping',
    title: 'Gas piping',
    description: 'Licensed gas fitting for ranges, dryers, BBQs and garage heaters.',
    subheading:
      'Licensed gas fitting for ranges, dryers, BBQs, garage & shop heaters, pool and water heaters — above and below grade.',
  },
  {
    slug: 'kitchens',
    title: 'Kitchens',
    description: 'Full kitchen work, from rough-in through to the finished install.',
    subheading: 'Full kitchen work, from rough-in through to the finished install — every appliance installed to code.',
  },
  {
    slug: 'laundry-rooms',
    title: 'Laundry rooms',
    description: 'Washers, dryers, venting and relocations, including upstairs moves.',
    subheading: 'Washers, dryers, venting and relocations, including upstairs moves.',
  },
  {
    slug: 'plumbing-fixtures',
    title: 'Plumbing fixtures',
    description: 'Sinks, taps, water lines and shut-offs, done to code.',
    subheading: 'Sinks, taps, water lines and shut-offs, done to code.',
  },
  {
    slug: 'heaters',
    title: 'Heaters',
    description: 'Shop and garage heaters, pool heaters and water heaters.',
    subheading: 'Shop and garage heaters, pool heaters and water heaters.',
  },
];

const serviceCards = (): EditorBlock[] =>
  SERVICES.map(({ title, description, slug }) => ({
    name: 'ac/service-card',
    attributes: { title, description, url: `/services/${slug}/` },
  }));

const STATS: EditorBlock = {
  name: 'ac/stat-block',
  attributes: {
    stats: [
      { value: 'Years of experience', label: 'Installing appliances across Southern Ontario', art: 'years' },
      { value: 'Warranty', label: 'Covers every job we do', mark: true, art: 'warranty' },
      { value: 'Licensed & insured', label: 'Licensed for gas fitting and plumbing', mark: true, art: 'stamp' },
      { value: '1,000s', label: 'Of installs completed', art: 'handshake' },
    ],
  },
};

const contactCta = (heading: string, showPhone = false): EditorBlock => ({
  name: 'ac/cta-band',
  attributes: {
    heading,
    text: 'Questions, advice or a quote — we respond within 24 hours.',
    ctaLabel: 'Contact Us',
    ctaUrl: '/contact/',
    isDark: true,
    showPhone,
  },
});

const PADDYS_MARKET: Partner = {
  name: 'Paddy’s Market — The Appliance Specialist',
  url: 'https://www.paddysmarket.ca/',
  logoUrl: '/logo/partners/paddys-market.png',
  area: 'Serving Durham Region',
  phone: '906.263.8369',
  tel: '19062638369',
  email: 'sales@paddysmarket.ca',
  address: ['2212 Taunton Rd', 'Hampton, ON L0B 1J0'],
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-78.7560%2C43.9390%2C-78.7340%2C43.9510&layer=mapnik&marker=43.9450%2C-78.7450',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=2212%20Taunton%20Rd%2C%20Hampton%2C%20ON',
};

const PETERBOROUGH_APPLIANCES: Partner = {
  name: 'Peterborough Appliances',
  url: 'https://www.peterboroughappliances.com/',
  logoUrl: '/logo/partners/peterborough-appliances.png',
  area: 'Serving Peterborough',
  phone: '705.748.9781',
  tel: '17057489781',
  email: 'sales@peterboroughappliances.com',
  address: ['2849 Lakefield Rd', 'Selwyn, ON K9J 6X5'],
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-78.3160%2C44.3390%2C-78.2940%2C44.3510&layer=mapnik&marker=44.3450%2C-78.3050',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=2849%20Lakefield%20Rd%2C%20Selwyn%2C%20ON',
};

const SERVICE_MAP: EditorBlock = {
  name: 'ac/service-map',
  attributes: {
    eyebrow: 'Service areas',
    heading: 'Serving Southern Ontario for 30+ years',
    text: 'Outside this area? Give us a call anyways. We will do our best to fit you in.',
    durhamUrl: '/durham/',
    peterboroughUrl: '/peterborough/',
    kawarthaLakesUrl: '/kawartha-lakes/',
    northumberlandUrl: '/northumberland/',
    primaryLabel: 'Contact Us',
    primaryUrl: '/contact/',
  },
};

const STACK_PHOTOS = [
  {
    image: '/wp-content/uploads/2026/10/wine-fridge-scaled.avif',
    imageAlt: 'Under-counter wine fridge with a glass door in white cabinetry with brass handles.',
    imageSrcset:
      '/wp-content/uploads/2026/10/wine-fridge-scaled-150x150.avif 150w, /wp-content/uploads/2026/10/wine-fridge-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/wine-fridge-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/wine-fridge-scaled.avif 1920w',
    imageWidth: 1920,
    imageHeight: 2560,
  },
  {
    image: '/wp-content/uploads/2026/10/huge-stove-scaled.avif',
    imageAlt: 'Large dual-oven stainless steel gas range with six burners under a stainless steel hood and white marble-look backsplash.',
    imageSrcset:
      '/wp-content/uploads/2026/10/huge-stove-scaled-150x150.avif 150w, /wp-content/uploads/2026/10/huge-stove-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/huge-stove-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/huge-stove-scaled.avif 1920w',
    imageWidth: 1920,
    imageHeight: 2560,
  },
  {
    image: '/wp-content/uploads/2026/10/washers-scaled.avif',
    imageAlt: 'Stainless steel front-load dryer stacked on top of a washer in a narrow laundry closet.',
    imageSrcset:
      '/wp-content/uploads/2026/10/washers-scaled-150x150.avif 150w, /wp-content/uploads/2026/10/washers-scaled-210x300.avif 210w, /wp-content/uploads/2026/10/washers-scaled-718x1024.avif 718w, /wp-content/uploads/2026/10/washers-scaled.avif 1920w',
    imageWidth: 1920,
    imageHeight: 2560,
  },
  {
    image: '/wp-content/uploads/2026/11/gas-piping-scaled.avif',
    imageAlt: 'A man uses a wrench to work on a  gas line feeding a gas water heater',
    imageSrcset:
      '/wp-content/uploads/2026/11/gas-piping-150x150.avif 150w, /wp-content/uploads/2026/11/gas-piping-300x270.avif 300w, /wp-content/uploads/2026/11/gas-piping-1024x921.avif 1024w, /wp-content/uploads/2026/11/gas-piping-scaled.avif 2560w',
    imageWidth: 2560,
    imageHeight: 2304,
  },
  {
    image: '/wp-content/uploads/2026/11/plumbing.avif',
    imageAlt: 'An unfinished bathroom featuring exposed plumbing for drains, bath, shower and fixtures.',
    imageSrcset:
      '/wp-content/uploads/2026/11/plumbing-150x150.avif 150w, /wp-content/uploads/2026/11/plumbing-300x167.avif 300w, /wp-content/uploads/2026/11/plumbing-1024x572.avif 1024w, /wp-content/uploads/2026/11/plumbing.avif 1376w',
    imageWidth: 1376,
    imageHeight: 768,
  },
  {
    image: '/wp-content/uploads/2026/11/shop-heater-square.avif',
    imageAlt: 'A white, forced air shop heater mounted to the ceiling, with visible gas and venting hookups.',
    imageSrcset:
      '/wp-content/uploads/2026/11/shop-heater-square-150x150.avif 150w, /wp-content/uploads/2026/11/shop-heater-square-300x300.avif 300w, /wp-content/uploads/2026/11/shop-heater-square.avif 1024w',
    imageWidth: 1024,
    imageHeight: 1024,
  },
];

const HOME_STACK: EditorBlock = {
  name: 'ac/stack',
  attributes: {
    heading: 'What we install',
    items: [
      {
        eyebrow: 'Appliance installation',
        title: 'Freestanding and built-in, installed right',
        body: 'Ranges, cooktops, wall ovens, dishwashers, OTR microwaves, laundry, and custom panels. Every make and model.',
        ...STACK_PHOTOS[0],
        buttonText: 'Learn more',
        buttonUrl: '/services/appliance-installation/',
      },
      {
        eyebrow: 'Kitchens',
        title: 'From rough-in to the finished install',
        body: 'Full kitchen work, from rough-in through to the finished install, with every appliance installed to code.',
        ...STACK_PHOTOS[1],
        buttonText: 'Learn more',
        buttonUrl: '/services/kitchens/',
      },
      {
        eyebrow: 'Laundry rooms',
        title: 'Washers, dryers and venting, in the right place',
        body: 'Washers, dryers, venting and relocations, including upstairs moves.',
        ...STACK_PHOTOS[2],
        buttonText: 'Learn more',
        buttonUrl: '/services/laundry-rooms/',
      },
      {
        eyebrow: 'Gas piping',
        title: 'Licensed gas fitting, above and below grade',
        body: 'Licensed gas fitting for ranges, dryers, BBQs, garage and shop heaters, and pool and water heaters.',
        ...STACK_PHOTOS[3],
        buttonText: 'Learn more',
        buttonUrl: '/services/gas-piping/',
      },
      {
        eyebrow: 'Plumbing fixtures',
        title: 'Sinks, taps and shut-offs, done to code',
        body: 'Sinks, taps, water lines and shut-offs, installed cleanly and tested before we leave.',
        ...STACK_PHOTOS[4],
        buttonText: 'Learn more',
        buttonUrl: '/services/plumbing-fixtures/',
      },
      {
        eyebrow: 'Heaters',
        title: 'Shop, garage, pool and water heaters',
        body: 'Shop and garage heaters, pool heaters and water heaters, gas-fitted and installed by a licensed crew.',
        ...STACK_PHOTOS[5],
        buttonText: 'Learn more',
        buttonUrl: '/services/heaters/',
      },
    ],
  },
};


const SELLING_PARTNERS: EditorBlock = {
  name: 'ac/partners',
  attributes: {
    heading: 'Our Selling Partners',
    background: 'alt',
    divider: true,
    partners: [PADDYS_MARKET, PETERBOROUGH_APPLIANCES],
  },
};

const home: PageData = {
  title: 'The Appliance Connection — Complete Home Appliance Installation',
  description: 'Licensed, insured appliance installation across Durham & Peterborough.',
  blocks: [
    {
      name: 'ac/hero',
      attributes: {
        subheading: 'Complete home appliance installations',
        primaryLabel: 'Our services',
        primaryShortLabel: 'Services',
        primaryUrl: '/services/',
        secondaryLabel: 'Contact Us',
        secondaryShortLabel: 'Contact',
        secondaryUrl: '/contact/',
        scrim: 'standard',
        showPhones: true,
      },
    },
    {
      name: 'ac/trust',
      attributes: {
        heading: 'Why homeowners choose The Appliance Connection',
        items: [
          {
            title: 'Years of experience',
            art: 'years',
            body: 'More than three decades of installing appliances means we have seen your problem before. Tight kitchens, old gas lines, awkward panel fits: we know how to handle them cleanly.',
          },
          {
            title: 'Fully licensed & insured',
            body: 'Gas and water connections carry real risk. We are licensed for the work and insured, so your home is protected.',
            art: 'licensed',
          },
          {
            title: 'All work warrantied',
            body: 'If something we installed is not right, we come back and fix it.',
            art: 'warranty',
          },
          {
            title: 'Locally owned and operated',
            body: 'The Appliance Connection is run by Craig Holmes, not a call centre. When you call, you reach the people who do the work.',
            art: 'ontario',
          },
        ],
      },
    },
    HOME_STACK,
    SERVICE_MAP,
    SELLING_PARTNERS,
    {
      name: 'ac/faq',
      attributes: { eyebrow: 'Before you book', heading: 'Frequently asked questions', limit: 6, background: 'alt' },
    },
  ],
};

/**
 * Services-page image carousel. Photos fill the carousel's fixed tiles in order (A: tall, wide,
 * square, narrow, wide, narrow, square; B: wide, narrow, square, tall, square, narrow, square,
 * narrow), so the order below is deliberate: fridges in tall/narrow tiles, the three landscape shots
 * in the wide ones, ranges and ovens in squares. focalX/focalY (percent) keep each subject in frame.
 */
const CAROUSEL_IMAGES = [
  {
    url: '/wp-content/uploads/2026/10/cabinet-fridge-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/cabinet-fridge-scaled-224x300.avif 224w, /wp-content/uploads/2026/10/cabinet-fridge-scaled-765x1024.avif 765w, /wp-content/uploads/2026/10/cabinet-fridge-scaled-768x1028.avif 768w, /wp-content/uploads/2026/10/cabinet-fridge-scaled-1148x1536.avif 1148w, /wp-content/uploads/2026/10/cabinet-fridge-scaled-1530x2048.avif 1530w, /wp-content/uploads/2026/10/cabinet-fridge-scaled.avif 1913w',
    width: 1913,
    height: 2560,
    alt: 'Integrated panel-ready refrigerator with white shaker-style cabinet doors and bar handles, installed in a white kitchen.',
    focalX: 50,
    focalY: 50
  },
  {
    url: '/wp-content/uploads/2026/11/laundry-room.avif',
    srcset: '/wp-content/uploads/2026/11/laundry-room-300x200.avif 300w, /wp-content/uploads/2026/11/laundry-room-768x512.avif 768w, /wp-content/uploads/2026/11/laundry-room-1024x683.avif 1024w, /wp-content/uploads/2026/11/laundry-room.avif 1248w',
    width: 1248,
    height: 832,
    alt: 'Laundry room with a navy glossy tile backsplash, a white farmhouse sink with black faucet, and a front-load washer and dryer under a white counter.',
    focalX: 50,
    focalY: 55
  },
  {
    url: '/wp-content/uploads/2026/10/huge-stove-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/huge-stove-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/huge-stove-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/huge-stove-scaled-1152x1536.avif 1152w, /wp-content/uploads/2026/10/huge-stove-scaled-1536x2048.avif 1536w, /wp-content/uploads/2026/10/huge-stove-scaled.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'Large dual-oven stainless steel gas range with six burners under a stainless steel hood and white marble-look backsplash.',
    focalX: 50,
    focalY: 60
  },
  {
    url: '/wp-content/uploads/2026/10/fridge-lrg-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/fridge-lrg-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/fridge-lrg-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/fridge-lrg-scaled-1152x1536.avif 1152w, /wp-content/uploads/2026/10/fridge-lrg-scaled-1536x2048.avif 1536w, /wp-content/uploads/2026/10/fridge-lrg-scaled.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'Stainless steel French-door refrigerator with a glass-door wine column, built into light wood cabinetry.',
    focalX: 50,
    focalY: 50
  },
  {
    url: '/wp-content/uploads/2026/11/barbecue.avif',
    srcset: '/wp-content/uploads/2026/11/barbecue-300x200.avif 300w, /wp-content/uploads/2026/11/barbecue-768x512.avif 768w, /wp-content/uploads/2026/11/barbecue-1024x683.avif 1024w, /wp-content/uploads/2026/11/barbecue.avif 1248w',
    width: 1248,
    height: 832,
    alt: 'Built-in outdoor kitchen with a stainless steel gas barbecue set in a charcoal cabinet with open shelving, on a covered deck against white siding.',
    focalX: 45,
    focalY: 60
  },
  {
    url: '/wp-content/uploads/2026/10/washers-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/washers-scaled-210x300.avif 210w, /wp-content/uploads/2026/10/washers-scaled-718x1024.avif 718w, /wp-content/uploads/2026/10/washers-scaled-768x1096.avif 768w, /wp-content/uploads/2026/10/washers-scaled-1076x1536.avif 1076w, /wp-content/uploads/2026/10/washers-scaled-1435x2048.avif 1435w, /wp-content/uploads/2026/10/washers-scaled.avif 1794w',
    width: 1794,
    height: 2560,
    alt: 'Stainless steel front-load dryer stacked on top of a washer in a narrow laundry closet.',
    focalX: 50,
    focalY: 50
  },
  {
    url: '/wp-content/uploads/2026/10/oven.avif',
    srcset: '/wp-content/uploads/2026/10/oven-250x300.avif 250w, /wp-content/uploads/2026/10/oven-768x922.avif 768w, /wp-content/uploads/2026/10/oven-853x1024.avif 853w, /wp-content/uploads/2026/10/oven.avif 1280w',
    width: 1280,
    height: 1537,
    alt: 'Black and stainless steel wall oven installed in a wooden cabinet surround.',
    focalX: 50,
    focalY: 55
  },
  {
    url: '/wp-content/uploads/2026/11/laundry-room-2.avif',
    srcset: '/wp-content/uploads/2026/11/laundry-room-2-300x225.avif 300w, /wp-content/uploads/2026/11/laundry-room-2-768x577.avif 768w, /wp-content/uploads/2026/11/laundry-room-2-1024x770.avif 1024w, /wp-content/uploads/2026/11/laundry-room-2.avif 1107w',
    width: 1107,
    height: 832,
    alt: 'Compact laundry room with white shaker cabinets, a stainless sink with black spring faucet, a pale tile backsplash and a terracotta-coloured wall beside a front-load washer.',
    focalX: 45,
    focalY: 55
  },
  {
    url: '/wp-content/uploads/2026/10/cabinet-friedge-2-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/cabinet-friedge-2-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/cabinet-friedge-2-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/cabinet-friedge-2-scaled-1152x1536.avif 1152w, /wp-content/uploads/2026/10/cabinet-friedge-2-scaled-1536x2048.avif 1536w, /wp-content/uploads/2026/10/cabinet-friedge-2-scaled.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'Panel-ready built-in refrigerator with four white cabinet-style doors and brass handles beside a herringbone tile backsplash.',
    focalX: 50,
    focalY: 50
  },
  {
    url: '/wp-content/uploads/2026/10/double-oven-alt-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/double-oven-alt-scaled-260x300.avif 260w, /wp-content/uploads/2026/10/double-oven-alt-scaled-768x885.avif 768w, /wp-content/uploads/2026/10/double-oven-alt-scaled-889x1024.avif 889w, /wp-content/uploads/2026/10/double-oven-alt-scaled-1333x1536.avif 1333w, /wp-content/uploads/2026/10/double-oven-alt-scaled-1778x2048.avif 1778w, /wp-content/uploads/2026/10/double-oven-alt-scaled.avif 2222w',
    width: 2222,
    height: 2560,
    alt: 'Stainless steel wall oven and microwave combo built into white cabinetry, next to a stainless steel refrigerator.',
    focalX: 50,
    focalY: 45
  },
  {
    url: '/wp-content/uploads/2026/10/french-door-fridge-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/french-door-fridge-scaled-231x300.avif 231w, /wp-content/uploads/2026/10/french-door-fridge-scaled-768x998.avif 768w, /wp-content/uploads/2026/10/french-door-fridge-scaled-788x1024.avif 788w, /wp-content/uploads/2026/10/french-door-fridge-scaled-1183x1536.avif 1183w, /wp-content/uploads/2026/10/french-door-fridge-scaled-1577x2048.avif 1577w, /wp-content/uploads/2026/10/french-door-fridge-scaled.avif 1971w',
    width: 1971,
    height: 2560,
    alt: 'Tall stainless steel double-door refrigerator built in under wood cabinets beside a window.',
    focalX: 50,
    focalY: 50
  },
  {
    url: '/wp-content/uploads/2026/11/gas-range-hood-tile.avif',
    srcset: '/wp-content/uploads/2026/11/gas-range-hood-tile-225x300.avif 225w, /wp-content/uploads/2026/11/gas-range-hood-tile-768x1024.avif 768w, /wp-content/uploads/2026/11/gas-range-hood-tile-1152x1536.avif 1152w, /wp-content/uploads/2026/11/gas-range-hood-tile-1536x2048.avif 1536w, /wp-content/uploads/2026/11/gas-range-hood-tile.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'Stainless steel gas range under a stainless steel canopy hood, set against a pale green tile backsplash with floating wood shelves and white shaker cabinets.',
    focalX: 50,
    focalY: 60
  },
  {
    url: '/wp-content/uploads/2026/10/dishwasher-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/dishwasher-scaled-237x300.avif 237w, /wp-content/uploads/2026/10/dishwasher-scaled-768x973.avif 768w, /wp-content/uploads/2026/10/dishwasher-scaled-808x1024.avif 808w, /wp-content/uploads/2026/10/dishwasher-scaled-1213x1536.avif 1213w, /wp-content/uploads/2026/10/dishwasher-scaled-1617x2048.avif 1617w, /wp-content/uploads/2026/10/dishwasher-scaled.avif 2021w',
    width: 2021,
    height: 2560,
    alt: 'Stainless steel dishwasher installed between a black gas range and a wooden cabinet, under a teal countertop.',
    focalX: 50,
    focalY: 65
  },
  {
    url: '/wp-content/uploads/2026/10/washer-dryer-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/washer-dryer-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/washer-dryer-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/washer-dryer-scaled-1152x1536.avif 1152w, /wp-content/uploads/2026/10/washer-dryer-scaled-1536x2048.avif 1536w, /wp-content/uploads/2026/10/washer-dryer-scaled.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'White front-load washer and dryer side by side on pedestal drawers in a basement laundry area.',
    focalX: 50,
    focalY: 60
  },
  {
    url: '/wp-content/uploads/2026/10/wine-fridge-scaled.avif',
    srcset: '/wp-content/uploads/2026/10/wine-fridge-scaled-225x300.avif 225w, /wp-content/uploads/2026/10/wine-fridge-scaled-768x1024.avif 768w, /wp-content/uploads/2026/10/wine-fridge-scaled-1152x1536.avif 1152w, /wp-content/uploads/2026/10/wine-fridge-scaled-1536x2048.avif 1536w, /wp-content/uploads/2026/10/wine-fridge-scaled.avif 1920w',
    width: 1920,
    height: 2560,
    alt: 'Under-counter wine fridge with a glass door in white cabinetry with brass handles.',
    focalX: 50,
    focalY: 65
  }
];

const servicesIndex: PageData = {
  title: 'Services — The Appliance Connection',
  description: 'Appliance installation, gas piping, kitchens, laundry rooms, plumbing fixtures and heaters.',
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        eyebrow: 'Services',
        heading: 'Everything we install',
        intro: 'One crew for the whole job — no job too big or too small. Licensed, insured and warrantied.',
        illustrationUrl: '/illustrations/craig-harley-carrying-box.webp',
        illustrationAlt: 'Craig and Harley carrying an appliance box',
        primaryLabel: 'Contact Us',
        primaryUrl: '/contact/',
      },
    },
    STATS,
    {
      name: 'ac/service-grid',
      attributes: { heading: 'Every install, one crew', numbered: true, background: 'paper' },
      innerBlocks: serviceCards(),
    },
    { name: 'ac/image-carousel', attributes: { heading: 'Recent appliance installations', images: CAROUSEL_IMAGES } },
    { name: 'ac/testimonials', attributes: { mode: 'all' } },
    { ...SELLING_PARTNERS, attributes: { ...SELLING_PARTNERS.attributes, background: 'paper' } },
    contactCta('Have a question?'),
  ],
};

/**
 * Which ac_appliance tag each service page matches testimonials on. Absent =
 * no filter (the generic installation page shows every testimonial). A future
 * /services/dishwashers page would map to 'dishwasher'.
 */
const SERVICE_TESTIMONIAL_TAG: Record<string, string> = {
  'gas-piping': 'gas-piping',
  kitchens: 'kitchen',
  'laundry-rooms': 'laundry',
  'plumbing-fixtures': 'plumbing-fixtures',
  heaters: 'heaters',
};

const serviceTestimonials = (slug: string): EditorBlock => {
  const tag = SERVICE_TESTIMONIAL_TAG[slug];
  return {
    name: 'ac/testimonials',
    attributes: tag ? { mode: 'service', filterAppliance: tag } : { mode: 'all' },
  };
};

const NO_PARTNERS = ['gas-piping', 'plumbing-fixtures'];

/**
 * Square (1:1) renditions made by web/scripts/encode-hero-video.mjs:
 *   npm run video:encode --workspace web -- <master.mp4> --name <slug> \
 *     --tiers 480,720,960 --posters 480,960 --out web/public/video
 */
const videoLadder = (name: string) => {
  const dir = `/video/${name}`;
  return {
    videoSources: [480, 720, 960].flatMap((width) => [
      { url: `${dir}-${width}.webm`, mime: 'video/webm', width },
      { url: `${dir}-${width}.mp4`, mime: 'video/mp4', width },
    ]),
    posterUrl: `${dir}-poster-960.webp`,
    posterSrcset: `${dir}-poster-480.webp 480w, ${dir}-poster-960.webp 960w`,
  };
};

const SERVICE_VIDEOS: Record<string, ReturnType<typeof videoLadder>> = {
  'laundry-rooms': videoLadder('laundry-rooms'),
};

/**
 * Services whose header is the image flipbook (ac/flipbook-header). The frames are
 * picked from the WP Media Library in the editor (attachment IDs aren't known
 * here), so the fixture carries none and the seed keeps the ones already in WP.
 */
const SERVICE_FLIPBOOKS = ['kitchens', 'plumbing-fixtures'];

const WATER_HEATER_ILLUSTRATION = {
  illustrationUrl: '/illustrations/craig-harley-water-heater.avif',
  illustrationAlt: 'Cartoon Harley and Craig work as a team to install a large tank natural gas water heater.',
};
const REGION_CREW_IMAGES: Record<string, { imageId: number; imageUrl: string; imageAlt: string }> = {
  durham: {
    imageId: 1098,
    imageUrl: '/wp-content/uploads/2026/11/craig-harley-working.avif',
    imageAlt:
      'Cartoon Craig kneeling behind a freestanding gas range while Harley, screwdriver in hand, stands beside a stainless steel range hood ready to install.',
  },
  northumberland: {
    imageId: 1099,
    imageUrl: '/wp-content/uploads/2026/11/craig-harley-washing-machine.avif',
    imageAlt: 'Cartoon Craig, holding a coffee mug, watches with a grin as Harley strains to lift a front-load washer onto a dryer.',
  },
  'kawartha-lakes': {
    imageId: 1100,
    imageUrl: '/wp-content/uploads/2026/11/craig-harley-unload-truck.avif',
    imageAlt: 'Cartoon Craig and Harley carry a large cardboard box down the ramp of a white AC delivery truck.',
  },
};

const SERVICE_ILLUSTRATIONS: Record<string, { illustrationId?: number; illustrationUrl: string; illustrationAlt: string }> = {
  'appliance-installation': {
    illustrationId: 882,
    illustrationUrl: '/wp-content/uploads/2026/11/craig-and-harley-dishwasher.avif',
    illustrationAlt:
      'Craig and Harley work together to unbox a dishwasher. They kneel as they work to remove the appliance from the box it was shipped in.',
  },
  'gas-piping': WATER_HEATER_ILLUSTRATION,
  heaters: WATER_HEATER_ILLUSTRATION,
};

const servicePage = (s: (typeof SERVICES)[number]): PageData => ({
  title: `${s.title} — The Appliance Connection`,
  // One unique line per page (search results show it). Service blurb + the experience line.
  description: `${s.description} Over 30 years across Durham & Peterborough.`,
  blocks: [
    SERVICE_FLIPBOOKS.includes(s.slug)
      ? {
          name: 'ac/flipbook-header',
          attributes: {
            backLabel: 'All services',
            backUrl: '/services/',
            heading: s.title,
            intro: s.subheading,
            primaryLabel: 'Contact Us',
            primaryUrl: '/contact/',
          },
        }
      : SERVICE_VIDEOS[s.slug]
      ? {
          name: 'ac/video-header',
          attributes: {
            backLabel: 'All services',
            backUrl: '/services/',
            heading: s.title,
            intro: s.subheading,
            ...SERVICE_VIDEOS[s.slug],
            primaryLabel: 'Contact Us',
            primaryUrl: '/contact/',
          },
        }
      : {
          name: 'ac/page-header',
          attributes: {
            backLabel: 'All services',
            backUrl: '/services/',
            heading: s.title,
            intro: s.subheading,
            ...(SERVICE_ILLUSTRATIONS[s.slug] ?? {
              illustrationUrl: '/illustrations/craig-harley-carrying-box.webp',
              illustrationAlt: 'Craig and Harley carrying an appliance box',
            }),
            primaryLabel: 'Contact Us',
            primaryUrl: '/contact/',
          },
        },
    STATS,
    serviceTestimonials(s.slug),
    ...(NO_PARTNERS.includes(s.slug) ? [] : [SELLING_PARTNERS]),
    {
      name: 'ac/faq',
      attributes: { eyebrow: 'Before you book', heading: `${s.title}: your questions answered`, background: 'alt' },
    },
    contactCta('Have a question?'),
  ],
});

interface RegionContent {
  /**
   * Durham and Peterborough are phone regions (their own number, `ac_region`
   * routing). The other service areas have no dedicated number yet, so their
   * pages carry no region and show no per-region phone button.
   */
  slug: RegionSlug | 'kawartha-lakes' | 'northumberland';
  name: string;
  short: string;
  intro: string;
  body: string;
  towns: (string | { name: string; href: string })[];
  partner: { partner: Partner; area: string };
  art: { id: number; url: string; alt: string };
}

const REGIONS: RegionContent[] = [
  {
    slug: 'durham',
    name: 'Durham Region',
    short: 'Durham',
    intro:
      'Licensed, insured and warrantied — over 30 years installing built-in appliances, gas lines and laundry rooms across Durham Region.',
    body: 'We have been on Durham roads for over 30 years, from Pickering out to Bowmanville. Our selling partner here is Paddy’s Market, so if you still need the appliance we can point you there first.',
    towns: [
      'Oshawa',
      'Whitby',
      'Pickering',
      'Ajax',
      'Bowmanville',
      'Courtice',
      'Port Perry',
      'Uxbridge',
      'Brooklin',
      'Clarington',
    ],
    partner: { partner: PADDYS_MARKET, area: 'Serving Durham Region' },
    art: {
      id: 167,
      url: '/wp-content/uploads/2026/09/durham-region.avif',
      alt: 'Craig, in a black cap and tool belt, stands beside a large blue Durham Region sign.',
    },
  },
  {
    slug: 'peterborough',
    name: 'Peterborough',
    short: 'Peterborough',
    intro:
      'Licensed, insured and warrantied — over 30 years installing built-in appliances, gas lines and laundry rooms across Peterborough and the Kawarthas.',
    body: 'We cover Peterborough and the townships around it, from Lakefield down to Millbrook. Our selling partner here is Peterborough Appliances, so if you still need the appliance we can point you there first.',
    towns: [
      'Lakefield',
      'Bridgenorth',
      'Ennismore',
      'Selwyn',
      'Douro',
      'Keene',
      'Millbrook',
      'Norwood',
      'Buckhorn',
      'Apsley',
    ],
    partner: { partner: PETERBOROUGH_APPLIANCES, area: 'Serving Peterborough' },
    art: {
      id: 168,
      url: '/wp-content/uploads/2026/09/Peterborough.avif',
      alt: 'Craig and Harley peek over a Peterborough sign, with Craig waving.',
    },
  },
  {
    slug: 'kawartha-lakes',
    name: 'Kawartha Lakes',
    short: 'Kawartha Lakes',
    intro:
      'Licensed, insured and warrantied — over 30 years installing built-in appliances, gas lines and laundry rooms across the City of Kawartha Lakes.',
    body: 'We cover the City of Kawartha Lakes, from Lindsay out to Bobcaygeon and Fenelon Falls. Send a quote request or give us a call and we will confirm timing for your address.',
    towns: ['Lindsay', 'Bobcaygeon', 'Fenelon Falls', 'Omemee', 'Woodville', 'Coboconk', 'Kirkfield', 'Little Britain'],
    partner: { partner: PETERBOROUGH_APPLIANCES, area: 'Serving Kawartha Lakes' },
    art: {
      id: 178,
      url: '/wp-content/uploads/2026/09/Kawartha-Lakes.avif',
      alt: 'Craig and Harley run forward with open arms beneath the Kawartha Lakes logo.',
    },
  },
  {
    slug: 'northumberland',
    name: 'Northumberland',
    short: 'Northumberland',
    intro:
      'Licensed, insured and warrantied — over 30 years installing built-in appliances, gas lines and laundry rooms across Northumberland County.',
    body: 'We cover Northumberland County along the 401 corridor, from Port Hope and Cobourg out to Brighton and Campbellford. Send a quote request or give us a call and we will confirm timing for your address.',
    towns: ['Cobourg', 'Port Hope', 'Brighton', 'Colborne', 'Campbellford', 'Grafton', 'Warkworth', 'Hastings'],
    partner: { partner: PADDYS_MARKET, area: 'Serving Northumberland' },
    art: {
      id: 181,
      url: '/wp-content/uploads/2026/09/Northumberland.avif',
      alt: 'Craig and Harley peek over a Northumberland County sign, with Craig waving.',
    },
  },
];

const regionHub = (r: RegionContent): PageData => {
  const phoneRegion: RegionSlug | undefined = r.slug === 'durham' || r.slug === 'peterborough' ? r.slug : undefined;
  return {
  title: `Appliance Installation in ${r.name} — The Appliance Connection`,
  description: r.intro,
  region: phoneRegion,
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        heading: `Appliance installation in ${r.name}`,
        intro: r.intro,
        illustrationId: r.art.id,
        illustrationUrl: r.art.url,
        illustrationAlt: r.art.alt,
        primaryLabel: 'Contact Us',
        primaryUrl: '/contact/',
        showPhone: Boolean(phoneRegion),
      },
    },
    STATS,
    {
      name: 'ac/service-grid',
      attributes: {
        heading: 'Every install, one crew',
        text: 'The same work across the whole region — no job too big or too small.',
        linkLabel: 'All services',
        linkUrl: '/services/',
        numbered: true,
        background: 'alt',
        divider: true,
      },
      innerBlocks: serviceCards(),
    },
    {
      name: 'ac/media-text',
      attributes: {
        divider: true,
        heading: 'Local crew, local calls',
        paragraphs: [
          r.body,
          'We quote flat rates before the work starts, we clean up after ourselves, and we warranty everything we install. Same crew on the truck every time — you will know who is coming.',
        ],
        ...(REGION_CREW_IMAGES[r.slug] ?? {
          imageUrl: '/illustrations/harley-dolly-fridge.webp',
          imageAlt: 'Delivering an appliance',
        }),
      },
    },
    {
      name: 'ac/town-carousel',
      attributes: {
        heading: 'Towns we cover',
        towns: r.towns.map((t) => (typeof t === 'string' ? t : t.name)),
      },
    },
    { name: 'ac/testimonials', attributes: { mode: 'region', filterRegion: r.slug } },
    {
      name: 'ac/partners',
      attributes: {
        heading: 'Our Selling Partner',
        background: 'paper',
        divider: true,
        partners: [{ ...r.partner.partner, area: r.partner.area }],
      },
    },
    {
      name: 'ac/faq',
      attributes: { eyebrow: 'Before you book', heading: `Questions about appliance installation in ${r.name}` },
    },
    contactCta(`Need a hand in ${r.short}?`, Boolean(phoneRegion)),
  ],
  };
};

/**
 * City pages. Decision 10 + the doorway-page warning in docs/03: each city page
 * must carry genuinely unique local content before launch. Until the client
 * supplies it, these say so in visible copy rather than faking it.
 *
 * Same 9-block skeleton as the hubs: the Location post type locks its block
 * template (ac-core), so every location carries every section. Sections left
 * empty (local story, towns, quotes, FAQ) don't render.
 */
const cityPage = (region: RegionSlug, town: string): PageData => ({
  title: `Appliance Installation in ${town} — The Appliance Connection`,
  region,
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        eyebrow: region === 'durham' ? 'Durham Region' : 'Peterborough',
        heading: `Appliance installation in ${town}`,
        intro: `Placeholder — unique ${town} content (local jobs, nearby projects, local testimonials) goes here before launch.`,
        illustrationUrl: '/illustrations/craig-harley-waving.webp',
        illustrationAlt: 'Craig and Harley',
        primaryLabel: 'Contact Us',
        primaryUrl: '/contact/',
        showPhone: true,
      },
    },
    STATS,
    {
      name: 'ac/service-grid',
      attributes: {
        heading: 'Every install, one crew',
        linkLabel: 'All services',
        linkUrl: '/services/',
        numbered: true,
        background: 'alt',
        divider: true,
      },
      innerBlocks: serviceCards(),
    },
    { name: 'ac/media-text', attributes: { divider: true } },
    { name: 'ac/town-carousel', attributes: {} },
    { name: 'ac/testimonials', attributes: { mode: 'region', filterRegion: region } },
    { name: 'ac/partners', attributes: { divider: true } },
    { name: 'ac/faq', attributes: {} },
    contactCta(`Need a hand in ${town}?`, true),
  ],
});

const contact: PageData = {
  title: 'Contact Us — The Appliance Connection',
  description:
    'Request a quote or ask a question about appliance installation in Durham, Peterborough, Kawartha Lakes or Northumberland. We reply within 24 hours.',
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        heading: 'Contact us',
        intro:
          'Questions, advice or a quote — send us a message and we will get back to you within 24 hours. Prefer to talk it through? Call the number for your region.',
        illustrationUrl: '/illustrations/craig-and-harley.webp',
        illustrationAlt: 'Craig and Harley, The Appliance Connection',
      },
    },
    {
      name: 'ac/contact',
      attributes: {
        hours: [
          { day: 'Mon–Fri', time: '7:00am – 6:00pm' },
          { day: 'Saturday', time: 'By appointment' },
          { day: 'Sunday', time: 'Closed' },
        ],
        areaText:
          'Durham Region, Peterborough, Kawartha Lakes and Northumberland County, Ontario. Not sure if you are in range? Call and ask — we will tell you straight.',
      },
    },
    {
      name: 'ac/testimonials',
      attributes: { mode: 'all' },
    },
    {
      name: 'ac/faq',
      attributes: {
        eyebrow: 'Before you book',
        heading: 'Frequently asked questions',
        background: 'paper',
        divider: true,
        limit: 6,
        footnote: 'Still have a question? Call us or send it through the form above.',
      },
    },
  ],
};

const about: PageData = {
  title: 'About — The Appliance Connection',
  description:
    'Over 30 years of licensed, insured, warrantied appliance installation across Durham and Peterborough. Meet Craig and Harley.',
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        eyebrow: 'About',
        heading: 'Thirty years of doing it right',
        intro:
          'The Appliance Connection has installed complete home appliances across Durham and Peterborough for over 30 years — licensed, insured, and warrantied.',
        illustrationUrl: '/illustrations/craig-and-harley.webp',
        illustrationAlt: 'Craig and Harley, The Appliance Connection',
        primaryLabel: 'Contact Us',
        primaryUrl: '/contact/',
      },
    },
    STATS,
    {
      name: 'ac/media-text',
      attributes: {
        heading: 'Proudly Canadian',
        paragraphs: [
          'The Appliance Connection has been Canadian owned and operated for over 30 years. When you book with us, you’re dealing with the people who own the business and answer for the work.',
          'Thousands of installs later, our standard hasn’t changed: do the job right, leave your home clean, and stand behind every install. Your satisfaction is on us, and if something isn’t right, we make it right.',
        ],
        imageId: 205,
        imageUrl: '/wp-content/uploads/2026/09/proudly-canadian.avif',
        imageAlt: 'Cartoon Craig in red, maple leaf shaped sunglasses. He is proudly holding a waving Canadian flag',
        background: 'dark',
      },
    },
    SERVICE_MAP,
    { name: 'ac/testimonials', attributes: { mode: 'all' } },
    contactCta('Have a question?'),
  ],
};

// Written against how the site really works (docs/06-preflight.md → Contact form). If that changes
// (a mailing list, ads, session recording…) this page must change first. Analytics is worded as
// "may use" until Google Analytics is actually installed; then say so plainly.

const policySection = (heading: string, paragraphs: string[]) => ({
  name: 'ac/media-text',
  attributes: { heading, paragraphs },
});

const privacy: PageData = {
  title: 'Privacy policy — The Appliance Connection',
  description:
    'What The Appliance Connection collects through its website and contact form, why, who sees it, and how to have it deleted.',
  blocks: [
    {
      name: 'ac/page-header',
      attributes: {
        eyebrow: 'Privacy',
        heading: 'Privacy policy',
        intro:
          'We collect very little. This page says what, why, and how to have it removed. Last updated December 31, 2026.',
      },
    },
    policySection('What we collect', [
      'When you use the contact form we ask for your name, your email address, your phone number (optional) and a message describing the job. That is everything the form collects.',
      'If you phone us, we may note your name, number and job details so we can quote the work.',
    ]),
    policySection('How we use it', [
      'Only to reply to you, quote the work and, if you hire us, do the job. A person at The Appliance Connection reads your message and answers in their own time, usually within 24 hours.',
      'We do not have a mailing list, we do not send newsletters or automated follow-up emails, and we do not sell or rent your information to anyone.',
    ]),
    policySection('Who sees it', [
      'The business owner receives your message by email. A copy is stored in our website’s database so a message is never lost if an email goes astray. The companies that host our website and email handle it on our behalf, only to provide those services.',
      'We share it with no one else, unless the law requires us to.',
    ]),
    policySection('Spam protection', [
      'To stop automated spam we briefly check the network address a message comes from. We use it for a few minutes to limit how many messages one source can send. It is not saved with your message.',
    ]),
    policySection('Website analytics', [
      'We may use Google Analytics, or a similar tool, to count visits and see which pages are used, so we can improve the site. It reports totals, not people. We do not use advertising features, we do not build profiles, and we do not use it to identify you or follow you to other sites. Analytics tools can set cookies; you can block them in your browser settings and the site works the same.',
    ]),
    policySection('Keeping and deleting your information', [
      'We keep your message for as long as we need it to answer you and handle any work, and for ordinary business records, then delete it. Ask us at any time and we will delete it sooner.',
    ]),
    policySection('Your choices and how to reach us', [
      `You can ask to see what we hold about you, correct it, or have it deleted. Call us in Durham Region on <a href="tel:${PHONES.durham.tel}">${PHONES.durham.phone}</a> or in Peterborough on <a href="tel:${PHONES.peterborough.tel}">${PHONES.peterborough.phone}</a>, or use the <a href="/contact/">contact form</a>.`,
      'If you are not satisfied with our answer, you can contact the <a href="https://www.priv.gc.ca/" rel="noopener">Office of the Privacy Commissioner of Canada</a>.',
      'If we change this policy, the new version goes on this page with a new date.',
    ]),
  ],
};

export const pages: Record<string, PageData> = {
  '/': home,
  '/services': servicesIndex,
  ...Object.fromEntries(SERVICES.map((s) => [`/services/${s.slug}`, servicePage(s)])),
  ...Object.fromEntries(REGIONS.map((r) => [`/${r.slug}`, regionHub(r)])),
  // v1 scope: hub pages only. cityPage() stays defined, unused, for when
  // sub-region pages/nav links come back.
  '/about': about,
  '/contact': contact,
  '/privacy': privacy,
};
