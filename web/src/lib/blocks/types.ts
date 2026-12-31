/**
 * Shapes for blocks coming from WPGraphQL Content Blocks (`editorBlocks`).
 * Hand-written for now (fixtures-first); once WP is live these will be replaced /
 * augmented by GraphQL Codegen output. See docs/02-architecture.md.
 *
 * Each interface mirrors a block.json in cms/plugins/ac-blocks/src/<block>/.
 * Array attributes (towns, faqs, partners…) are `type: "array"` in block.json.
 */
import type { Phone, RegionSlug } from '../site';

export interface EditorBlock<A = Record<string, unknown>> {
  /** e.g. "ac/hero" */
  name: string;
  attributes: A;
  innerBlocks?: EditorBlock[];
}

/** Page-level context every renderer receives alongside its attributes. */
export interface BlockContext {
  /** Page's region, if it has one (location pages). */
  region?: RegionSlug;
  /** Both region phones, the page's own region first (from WordPress when connected). */
  phones?: Phone[];
  /** Service path (e.g. "/services/gas-piping/") → icon URL, for service cards. */
  serviceIcons?: Record<string, string>;
  /** Every published testimonial (the ac_testimonial CPT). Blocks pick from it. */
  testimonials?: Testimonial[];
  /** Every published FAQ (the ac_faq CPT). The ac/faq block picks from it. */
  faqs?: Faq[];
  /** Tags this page matches testimonials on (region term, appliance terms). */
  match?: PageMatch;
}

/** Shared by the ruled section bands — paper or the alt (off-white) ground. */
export type Background = 'paper' | 'alt';

/** The standard section opener (design-system SectionHeader). */
export interface SectionHeaderAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  eyebrow?: string;
  heading?: string;
  text?: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface HeroVideoSource {
  url: string;
  /** `video/webm` or `video/mp4`. */
  mime: string;
  /** Rendition width in px. Several files (one per codec) share each width. */
  width: number;
}

export interface HeroAttrs {
  /** Plain display headline. Empty = the arched wordmark leads instead. */
  heading?: string;
  subheading?: string;
  /** Video renditions from the WP Media Library (see web/scripts/encode-hero-video.mjs). */
  videoSources?: HeroVideoSource[];
  /** Poster = the LCP image. srcset lists WP-generated sizes of the same 16:9 image. */
  posterUrl?: string;
  posterSrcset?: string;
  posterWidth?: number;
  posterHeight?: number;
  primaryLabel?: string;
  /** Shorter label below 640px, e.g. "Services". */
  primaryShortLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string;
  secondaryShortLabel?: string;
  secondaryUrl?: string;
  scrim?: 'standard' | 'strong';
  /** Phone strip under the frame (both regions, page region first). */
  showPhones?: boolean;
}

export interface PageHeaderAttrs {
  eyebrow?: string;
  /** Back button above the headline (replaces the eyebrow), e.g. "All services". */
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  /** Media Library attachment ID, set when the image is picked in the editor. */
  illustrationId?: number;
  illustrationUrl?: string;
  illustrationAlt?: string;
  primaryLabel?: string;
  primaryUrl?: string;
  /** Adds a "Call <region>" phone button using the page's region number. */
  showPhone?: boolean;
}

/** ac/video-header: the page header with a square looping video instead of the illustration. */
export interface VideoHeaderAttrs {
  eyebrow?: string;
  /** Back button above the headline (replaces the eyebrow), e.g. "All services". */
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  /** Square (1:1) renditions, one per codec per width (web/scripts/encode-hero-video.mjs). */
  videoSources?: HeroVideoSource[];
  /** Still of the first frame: shown while loading and to reduced-motion / Data Saver visitors. */
  posterUrl?: string;
  /** srcset of square poster sizes, e.g. "…-480.webp 480w, …-960.webp 960w". */
  posterSrcset?: string;
  primaryLabel?: string;
  primaryUrl?: string;
  showPhone?: boolean;
}

/** One flipbook frame: a square image picked from the Media Library. */
export interface FlipbookFrame {
  id?: number;
  url: string;
  /** Square WP sizes, e.g. "…-300x300.avif 300w, …-768x768.avif 768w, …kitchen.avif 1024w". */
  srcset?: string;
  width?: number;
  height?: number;
  /** Required: each frame is content, not decoration. */
  alt: string;
}

/** ac/flipbook-header: the page header with a square, play-once image flipbook (1 to 15 frames, 1s each). */
export interface FlipbookHeaderAttrs {
  eyebrow?: string;
  /** Back button above the headline (replaces the eyebrow), e.g. "All services". */
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  frames?: FlipbookFrame[];
  primaryLabel?: string;
  primaryUrl?: string;
  showPhone?: boolean;
}

/** One photo in the image carousel. Cropped to fit a fixed tile, so the focal point matters. */
export interface CarouselImage {
  id?: number;
  url: string;
  /** Same-proportion WP sizes only, e.g. "…-768x1024.avif 768w, …-scaled.avif 1920w". */
  srcset?: string;
  width?: number;
  height?: number;
  /** Required: each photo is content, not decoration. */
  alt: string;
  /** Focal point, 0 to 100 (% from the left / top): the part of the photo kept in frame when cropped. */
  focalX?: number;
  focalY?: number;
}

/** ac/image-carousel: endless mosaic of photos in fixed, irregular rectangular tiles. */
export interface ImageCarouselAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  /** Visually hidden <h2> for search engines and screen readers. */
  heading?: string;
  /** Fill the tiles in order, 15 per set. */
  images?: CarouselImage[];
}

/** One bento cell. Position decides the role: 0 primary, 1-2 secondary, 3 tertiary. */
export interface TrustCell {
  title: string;
  body?: string;
  /** Named decorative graphic drawn in code (components/trust-art/). */
  art?: 'years' | 'licensed' | 'warranty' | 'ontario';
}

export interface TrustAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  /** Visually hidden h2 that gives the section its place in the page outline. */
  heading?: string;
  /** Real credentials only — the section renders nothing when empty. */
  items?: TrustCell[];
}

/** One stack card. Eyebrow, title and body are required; photo and button are optional. */
export interface StackItem {
  eyebrow: string;
  title: string;
  body?: string;
  /** Without a photo the card shows the graph-paper placeholder. */
  image?: string;
  imageAlt?: string;
  /** WP's generated sizes as a `srcset` string, so phones get the small file. */
  imageSrcset?: string;
  imageWidth?: number;
  imageHeight?: number;
  buttonText?: string;
  buttonUrl?: string;
}

export interface StackAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  /** Visually hidden h2 that gives the section its place in the page outline. */
  heading?: string;
  /** 3 to 8 cards; later cards stack over earlier ones as you scroll. */
  items?: StackItem[];
}

export interface PhotoSlot {
  url?: string;
  alt?: string;
  /** Placeholder tag shown until a real photo is supplied. */
  label?: string;
}

export interface IntroAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  eyebrow?: string;
  heading?: string;
  /** Paragraphs; inline HTML (links, bold) from the editor's RichText. */
  paragraphs?: string[];
  /** One large photo + two small, per the homepage template. */
  photos?: PhotoSlot[];
}

export interface Partner {
  name: string;
  url?: string;
  logoUrl?: string;
  /** e.g. "Serving Durham Region" */
  area?: string;
  phone?: string;
  tel?: string;
  email?: string;
  /** Address lines, e.g. ["2212 Taunton Rd", "Hampton, ON L0B 1J0"]. */
  address?: string[];
  /** OpenStreetMap embed URL for the small map. */
  mapEmbedUrl?: string;
  directionsUrl?: string;
}

export interface PartnersAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  heading?: string;
  partners?: Partner[];
  background?: Background;
}

export interface Stat {
  value: string;
  label: string;
  mark?: boolean;
  /** Small still graphic from components/trust-art/; replaces the ✓. */
  art?: 'years' | 'licensed' | 'warranty' | 'stamp' | 'handshake';
}

export interface StatBlockAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  stats?: Stat[];
}

export interface ServiceMapAttrs extends SectionHeaderAttrs {
  /** Page URL per region; empty/undefined = the region is drawn but not linked. */
  durhamUrl?: string;
  peterboroughUrl?: string;
  kawarthaLakesUrl?: string;
  northumberlandUrl?: string;
  /** CTA under the map: Contact button label/URL. Empty label = no button. */
  primaryLabel?: string;
  primaryUrl?: string;
  background?: Background;
}

export interface ServiceGridAttrs extends SectionHeaderAttrs {
  /** Number the cards 01, 02… (index tag above each title). */
  numbered?: boolean;
  background?: Background;
}

export interface ServiceCardAttrs {
  title?: string;
  description?: string;
  url?: string;
  /** Icon URL. Usually left empty: the card falls back to its service's icon. */
  icon?: string;
  /** Micro-label above the title; ServiceGrid fills it when `numbered`. */
  index?: string;
}

export interface MediaTextAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  heading?: string;
  /** Paragraphs; inline HTML (links, bold) from the editor's RichText. */
  paragraphs?: string[];
  /** Media Library attachment ID, set when the image is picked in the editor. */
  imageId?: number;
  imageUrl?: string;
  imageAlt?: string;
  /** Which side the illustration sits on at desktop width (above 900px). */
  imagePosition?: 'right' | 'left';
  /** Where the illustration sits once the layout stacks (900px and below). Always centred. */
  mobileImagePosition?: 'below' | 'above';
  /** `dark` = ink band, white text, illustration framed in a white box. */
  background?: Background | 'dark';
}

export interface TownCarouselAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  /** Label at the left of the strip; also the section's heading for screen readers. */
  heading?: string;
  /** Towns we cover, in display order. Plain names: they do not link. */
  towns?: (string | { name: string })[];
}

/** One testimonial from the ac_testimonial CPT (title = author, body = quote). */
export interface Testimonial {
  slug: string;
  /** Author as displayed, e.g. "Ramon C". */
  author: string;
  quote: string;
  town?: string;
  /** e.g. "Google review". */
  source?: string;
  sourceUrl?: string;
  /** ISO date (Y-m-d); falls back to the post date. Used for newest-first sorting. */
  date?: string;
  featured?: boolean;
  /** Quote under 100 characters (ac_short_review meta). */
  shortReview?: boolean;
  /** ac_region / ac_appliance term slugs. */
  regions: string[];
  appliances: string[];
  /** Only "publish" is ever shown. Absent = published. */
  status?: string;
}

/** What a page offers testimonials to match on. */
export interface PageMatch {
  region?: string;
  appliances: string[];
  /** What this page is for FAQs: "home", "contact" or a service slug ("gas-piping"). */
  topic?: string;
}

export interface TestimonialsAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  /** Visually hidden h2 (SEO / screen readers). No visible title or eyebrow on this section. */
  heading?: string;
  /**
   * all = no filter · region = testimonials tagged with the region · service =
   * tagged with the service term · manual = exactly `pinned` · auto = legacy
   * (match whatever tags the page offers). region/service use the overrides
   * below, else the page's own region / service terms.
   */
  mode?: 'all' | 'region' | 'service' | 'manual' | 'auto';
  /** Max shown (all / region / service / auto). */
  limit?: number;
  /** Testimonial slugs, in display order (manual mode). */
  pinned?: string[];
  /** Override the page's region / appliance (term slugs). */
  filterRegion?: string;
  filterAppliance?: string;
  /** Ink ground, light text (`.on-dark`). */
  isDark?: boolean;
}

/** One ac_faq post: title = question, body = answer. */
export interface Faq {
  slug: string;
  question: string;
  /** Plain text (the editor stores paragraph blocks; content.ts flattens them). */
  answer: string;
  /** ac_faq_topic term slugs: "global", "home", "contact" or a service slug. */
  topics: string[];
  /** ac_region term slugs. */
  regions: string[];
  /** Lower shows first (ac_faq_priority meta). Default 100. */
  priority?: number;
  /** Variants of one question (one per region) share a group; a page shows only the first. */
  group?: string;
  /** Only "publish" is ever shown. Absent = published. */
  status?: string;
}

export interface FaqAttrs extends SectionHeaderAttrs {
  /**
   * auto = FAQs tagged for this page (region / topic), then global ones, by
   * priority · manual = exactly `pinned`, in order.
   */
  mode?: 'auto' | 'manual';
  /** Max shown in auto mode. */
  limit?: number;
  /** FAQ slugs, in display order (manual mode). */
  pinned?: string[];
  /** Override the page's region / topic (term slugs). */
  filterRegion?: string;
  filterTopic?: string;
  footnote?: string;
  background?: Background;
}

export interface HoursRow {
  day: string;
  time: string;
}

export interface ContactAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  formEyebrow?: string;
  formHeading?: string;
  formIntro?: string;
  hours?: HoursRow[];
  hoursNote?: string;
  areaText?: string;
}

export interface CtaBandAttrs {
  /** Rule along the top edge of the section. Off by default: use it where the neighbouring background changes. */
  divider?: boolean;
  heading?: string;
  text?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  isDark?: boolean;
  /** Adds an outline button with the page region's phone number. */
  showPhone?: boolean;
}

/** A renderable page: title + a flat list of top-level blocks. */
export interface PageData {
  title: string;
  description?: string;
  region?: RegionSlug;
  /** Testimonial matching tags (any region slug, unlike `region`). */
  match?: PageMatch;
  blocks: EditorBlock[];
}
