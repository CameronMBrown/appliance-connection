import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl, RangeControl, TextControl, FormTokenField } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { SectionHeaderInline, SectionHeaderPanel } from '../shared/SectionHeaderFields';

/**
 * Editor approximation — real design: web/src/components/blocks/Faq.astro.
 *
 * Questions and answers are NOT typed here. They live in the FAQs post type
 * (WP admin > FAQs). This block only decides which to show:
 *   auto   = FAQs tagged for this page (region / "Pages & services"), then the
 *            global ones, lowest priority first (override the tags below)
 *   manual = exactly the pinned FAQs, in order. Any FAQ can go on any page.
 */
export default function Edit( { attributes, setAttributes } ) {
	const { mode, limit, pinned, filterRegion, filterTopic, footnote } = attributes;
	const blockProps = useBlockProps( { className: 'ac-edit ac-edit--faq' } );

	// Published + draft, so a pinned draft is still visible in the picker (drafts never show on the site).
	const posts = useSelect(
		( select ) =>
			select( coreStore ).getEntityRecords( 'postType', 'ac_faq', {
				per_page: 100,
				status: 'publish,draft,private',
				_fields: 'id,slug,title,status',
			} ),
		[]
	);
	const termsOf = ( taxonomy ) =>
		useSelect(
			( select ) =>
				select( coreStore ).getEntityRecords( 'taxonomy', taxonomy, { per_page: 100, _fields: 'slug,name' } ),
			[]
		);
	const regions = termsOf( 'ac_region' );
	const topics = termsOf( 'ac_faq_topic' );
	const termOptions = ( terms, defaultLabel ) => [
		{ label: defaultLabel, value: '' },
		...( terms || [] ).map( ( t ) => ( { label: t.name, value: t.slug } ) ),
	];
	const bySlug = new Map( ( posts || [] ).map( ( p ) => [ p.slug, p ] ) );
	const labelFor = ( p ) =>
		`${ p.title?.rendered || p.slug } (${ p.slug })${ p.status === 'publish' ? '' : ` [${ p.status }]` }`;
	const slugFor = ( label ) => ( posts || [] ).find( ( p ) => labelFor( p ) === label )?.slug;

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<SectionHeaderPanel attributes={ attributes } setAttributes={ setAttributes } />
				<PanelBody title={ __( 'Which FAQs', 'ac-blocks' ) }>
					<SelectControl
						label={ __( 'Show', 'ac-blocks' ) }
						value={ mode }
						options={ [
							{ label: __( 'Suggested for this page (from tags)', 'ac-blocks' ), value: 'auto' },
							{ label: __( 'Pick specific ones', 'ac-blocks' ), value: 'manual' },
						] }
						onChange={ ( v ) => setAttributes( { mode: v } ) }
					/>
					{ mode !== 'manual' ? (
						<>
							<SelectControl
								label={ __( 'Region', 'ac-blocks' ) }
								help={ __( 'Default: the region this page belongs to.', 'ac-blocks' ) }
								value={ filterRegion }
								options={ termOptions( regions, __( "This page's region", 'ac-blocks' ) ) }
								onChange={ ( v ) => setAttributes( { filterRegion: v } ) }
							/>
							<SelectControl
								label={ __( 'Page or service', 'ac-blocks' ) }
								help={ __( 'Default: this page (Home, Contact or the service).', 'ac-blocks' ) }
								value={ filterTopic }
								options={ termOptions( topics, __( 'This page', 'ac-blocks' ) ) }
								onChange={ ( v ) => setAttributes( { filterTopic: v } ) }
							/>
							<RangeControl
								label={ __( 'Max FAQs', 'ac-blocks' ) }
								value={ limit }
								min={ 1 }
								max={ 12 }
								onChange={ ( v ) => setAttributes( { limit: v } ) }
							/>
						</>
					) : (
						<FormTokenField
							label={ __( 'Pinned FAQs (in order)', 'ac-blocks' ) }
							value={ ( pinned || [] ).map( ( s ) => ( bySlug.has( s ) ? labelFor( bySlug.get( s ) ) : s ) ) }
							suggestions={ ( posts || [] ).map( labelFor ) }
							onChange={ ( tokens ) =>
								setAttributes( {
									pinned: tokens.map( ( t ) => slugFor( t ) || t ).filter( Boolean ),
								} )
							}
							__experimentalExpandOnFocus
						/>
					) }
				</PanelBody>
				<PanelBody title={ __( 'Footnote', 'ac-blocks' ) } initialOpen={ false }>
					<TextControl
						label={ __( 'Line under the list', 'ac-blocks' ) }
						value={ footnote }
						onChange={ ( v ) => setAttributes( { footnote: v } ) }
					/>
				</PanelBody>
			</InspectorControls>
			<SectionHeaderInline attributes={ attributes } setAttributes={ setAttributes } />
			<p className="ac-edit__note">
				{ mode === 'manual'
					? `${ ( pinned || [] ).length } ` + __( 'pinned FAQ(s), shown in the order chosen. Drafts are skipped.', 'ac-blocks' )
					: __(
							"FAQs tagged for this page's region or service, then the global ones. Edit them under FAQs in the admin menu. Nothing renders if none match.",
							'ac-blocks'
					  ) }
			</p>
		</div>
	);
}
