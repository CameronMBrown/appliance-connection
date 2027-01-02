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
  name: string;
  attributes: A;
  innerBlocks?: EditorBlock[];
}

export interface BlockContext {
  region?: RegionSlug;
  phones?: Phone[];
  serviceIcons?: Record<string, string>;
  testimonials?: Testimonial[];
  faqs?: Faq[];
  match?: PageMatch;
}

/** Shared by the ruled section bands — paper or the alt (off-white) ground. */
export type Background = 'paper' | 'alt';

/** The standard section opener (design-system SectionHeader). */
export interface SectionHeaderAttrs {
  divider?: boolean;
  eyebrow?: string;
  heading?: string;
  text?: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface HeroVideoSource {
  url: string;
  mime: string;
  width: number;
}

export interface HeroAttrs {
  heading?: string;
  subheading?: string;
  videoSources?: HeroVideoSource[];
  posterUrl?: string;
  posterSrcset?: string;
  posterWidth?: number;
  posterHeight?: number;
  primaryLabel?: string;
  primaryShortLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string;
  secondaryShortLabel?: string;
  secondaryUrl?: string;
  scrim?: 'standard' | 'strong';
  showPhones?: boolean;
}

export interface PageHeaderAttrs {
  eyebrow?: string;
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  illustrationId?: number;
  illustrationUrl?: string;
  illustrationAlt?: string;
  primaryLabel?: string;
  primaryUrl?: string;
  showPhone?: boolean;
}

/** ac/video-header: the page header with a square looping video instead of the illustration. */
export interface VideoHeaderAttrs {
  eyebrow?: string;
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  videoSources?: HeroVideoSource[];
  posterUrl?: string;
  posterSrcset?: string;
  primaryLabel?: string;
  primaryUrl?: string;
  showPhone?: boolean;
}

export interface FlipbookFrame {
  id?: number;
  url: string;
  srcset?: string;
  width?: number;
  height?: number;
  alt: string;
}

/** ac/flipbook-header: the page header with a square, play-once image flipbook (1 to 15 frames, 1s each). */
export interface FlipbookHeaderAttrs {
  eyebrow?: string;
  backLabel?: string;
  backUrl?: string;
  heading?: string;
  intro?: string;
  frames?: FlipbookFrame[];
  primaryLabel?: string;
  primaryUrl?: string;
  showPhone?: boolean;
}

export interface CarouselImage {
  id?: number;
  url: string;
  srcset?: string;
  width?: number;
  height?: number;
  alt: string;
  focalX?: number;
  focalY?: number;
}

/** ac/image-carousel: endless mosaic of photos in fixed, irregular rectangular tiles. */
export interface ImageCarouselAttrs {
  divider?: boolean;
  heading?: string;
  images?: CarouselImage[];
}

/** One bento cell. Position decides the role: 0 primary, 1-2 secondary, 3 tertiary. */
export interface TrustCell {
  title: string;
  body?: string;
  art?: 'years' | 'licensed' | 'warranty' | 'ontario';
}

export interface TrustAttrs {
  divider?: boolean;
  heading?: string;
  items?: TrustCell[];
}

/** One stack card. Eyebrow, title and body are required; photo and button are optional. */
export interface StackItem {
  eyebrow: string;
  title: string;
  body?: string;
  image?: string;
  imageAlt?: string;
  imageSrcset?: string;
  imageWidth?: number;
  imageHeight?: number;
  buttonText?: string;
  buttonUrl?: string;
}

export interface StackAttrs {
  divider?: boolean;
  heading?: string;
  items?: StackItem[];
}

export interface PhotoSlot {
  url?: string;
  alt?: string;
  label?: string;
}

export interface IntroAttrs {
  divider?: boolean;
  eyebrow?: string;
  heading?: string;
  paragraphs?: string[];
  photos?: PhotoSlot[];
}

export interface Partner {
  name: string;
  url?: string;
  logoUrl?: string;
  area?: string;
  phone?: string;
  tel?: string;
  email?: string;
  address?: string[];
  mapEmbedUrl?: string;
  directionsUrl?: string;
}

export interface PartnersAttrs {
  divider?: boolean;
  heading?: string;
  partners?: Partner[];
  background?: Background;
}

export interface Stat {
  value: string;
  label: string;
  mark?: boolean;
  art?: 'years' | 'licensed' | 'warranty' | 'stamp' | 'handshake';
}

export interface StatBlockAttrs {
  divider?: boolean;
  stats?: Stat[];
}

export interface ServiceMapAttrs extends SectionHeaderAttrs {
  durhamUrl?: string;
  peterboroughUrl?: string;
  kawarthaLakesUrl?: string;
  northumberlandUrl?: string;
  primaryLabel?: string;
  primaryUrl?: string;
  background?: Background;
}

export interface ServiceGridAttrs extends SectionHeaderAttrs {
  numbered?: boolean;
  background?: Background;
}

export interface ServiceCardAttrs {
  title?: string;
  description?: string;
  url?: string;
  icon?: string;
  index?: string;
}

export interface MediaTextAttrs {
  divider?: boolean;
  heading?: string;
  paragraphs?: string[];
  imageId?: number;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: 'right' | 'left';
  mobileImagePosition?: 'below' | 'above';
  background?: Background | 'dark';
}

export interface TownCarouselAttrs {
  divider?: boolean;
  heading?: string;
  towns?: (string | { name: string })[];
}

/** One testimonial from the ac_testimonial CPT (title = author, body = quote). */
export interface Testimonial {
  slug: string;
  author: string;
  quote: string;
  town?: string;
  source?: string;
  sourceUrl?: string;
  date?: string;
  featured?: boolean;
  shortReview?: boolean;
  regions: string[];
  appliances: string[];
  status?: string;
}

export interface PageMatch {
  region?: string;
  appliances: string[];
  topic?: string;
}

export interface TestimonialsAttrs {
  divider?: boolean;
  heading?: string;
  /**
   * all = no filter · region = testimonials tagged with the region · service =
   * tagged with the service term · manual = exactly `pinned` · auto = legacy
   * (match whatever tags the page offers). region/service use the overrides
   * below, else the page's own region / service terms.
   */
  mode?: 'all' | 'region' | 'service' | 'manual' | 'auto';
  limit?: number;
  pinned?: string[];
  filterRegion?: string;
  filterAppliance?: string;
  isDark?: boolean;
}

/** One ac_faq post: title = question, body = answer. */
export interface Faq {
  slug: string;
  question: string;
  answer: string;
  topics: string[];
  regions: string[];
  priority?: number;
  group?: string;
  status?: string;
}

export interface FaqAttrs extends SectionHeaderAttrs {
  /**
   * auto = FAQs tagged for this page (region / topic), then global ones, by
   * priority · manual = exactly `pinned`, in order.
   */
  mode?: 'auto' | 'manual';
  limit?: number;
  pinned?: string[];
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
  divider?: boolean;
  formEyebrow?: string;
  formHeading?: string;
  formIntro?: string;
  hours?: HoursRow[];
  hoursNote?: string;
  areaText?: string;
}

export interface CtaBandAttrs {
  divider?: boolean;
  heading?: string;
  text?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  isDark?: boolean;
  showPhone?: boolean;
}

/** A renderable page: title + a flat list of top-level blocks. */
export interface PageData {
  title: string;
  description?: string;
  region?: RegionSlug;
  match?: PageMatch;
  blocks: EditorBlock[];
}
