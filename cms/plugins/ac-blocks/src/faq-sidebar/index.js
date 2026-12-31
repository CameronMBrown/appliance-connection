import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';
import { PluginDocumentSettingPanel } from '@wordpress/editor';
import { useSelect } from '@wordpress/data';
import { useEntityProp } from '@wordpress/core-data';
import { TextControl, TextareaControl } from '@wordpress/components';

/**
 * Document sidebar for the `ac_faq` CPT. Title = question, body = answer.
 * Keys match ac_core_meta_config() in cms/mu-plugins/ac-core/ac-core.php.
 * Where an FAQ appears is set with the Region and "Pages & services" tag
 * panels (both are show_in_rest). Draft = stored but never shown.
 */
function FaqDetails() {
	const postType = useSelect( ( select ) => select( 'core/editor' ).getCurrentPostType(), [] );
	const [ meta, setMeta ] = useEntityProp( 'postType', 'ac_faq', 'meta' );

	if ( postType !== 'ac_faq' ) {
		return null;
	}
	const set = ( key ) => ( value ) => setMeta( { ...meta, [ key ]: value } );

	return (
		<PluginDocumentSettingPanel name="ac-faq-details" title={ __( 'FAQ details', 'ac-blocks' ) }>
			<TextControl
				label={ __( 'Priority', 'ac-blocks' ) }
				help={ __(
					'Lower numbers show first when several FAQs are tagged for the same page. Leave blank for the default (100).',
					'ac-blocks'
				) }
				type="number"
				value={ meta?.ac_faq_priority ?? '' }
				onChange={ ( v ) => set( 'ac_faq_priority' )( v === '' ? 0 : parseInt( v, 10 ) ) }
			/>
			<TextControl
				label={ __( 'Group', 'ac-blocks' ) }
				help={ __(
					'Only for versions of the same question (for example one per region): give them the same key and a page will show just one.',
					'ac-blocks'
				) }
				value={ meta?.ac_faq_group || '' }
				onChange={ set( 'ac_faq_group' ) }
			/>
			<TextareaControl
				label={ __( 'Internal note', 'ac-blocks' ) }
				help={ __( 'For you only: what this FAQ is waiting on. Never shown on the site.', 'ac-blocks' ) }
				value={ meta?.ac_faq_note || '' }
				onChange={ set( 'ac_faq_note' ) }
			/>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'ac-faq-details', { render: FaqDetails } );
