<?php
/**
 * Export every ac_faq (published AND drafts still waiting on an answer) to
 * faqs.json. This is the committed backup of the WP data: WP is the source of
 * truth for FAQs, so run this after adding/editing any, then commit the file.
 * seed-faqs.php restores it on a fresh DB.
 *
 * Trashed FAQs are not exported. Output is sorted by slug so diffs stay small.
 *
 * Run: wp eval-file cms/scripts/seed/export-faqs.php
 *
 * @package AcCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ac_posts = get_posts(
	array(
		'post_type'      => 'ac_faq',
		'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
		'posts_per_page' => -1,
		'orderby'        => 'name',
		'order'          => 'ASC',
	)
);

$ac_out = array();
foreach ( $ac_posts as $p ) {
	// Paragraph blocks → plain text, paragraphs separated by a blank line.
	$answer = str_replace( '</p>', "\n\n", $p->post_content );
	$answer = trim( html_entity_decode( wp_strip_all_tags( $answer ), ENT_QUOTES, 'UTF-8' ) );

	$priority = get_post_meta( $p->ID, 'ac_faq_priority', true );

	$ac_out[] = array(
		'slug'     => $p->post_name,
		'status'   => $p->post_status,
		'question' => $p->post_title,
		'answer'   => $answer,
		'topics'   => wp_list_pluck( (array) wp_get_object_terms( $p->ID, 'ac_faq_topic' ), 'slug' ),
		'regions'  => wp_list_pluck( (array) wp_get_object_terms( $p->ID, 'ac_region' ), 'slug' ),
		'priority' => '' === $priority ? 100 : (int) $priority,
		'group'    => (string) get_post_meta( $p->ID, 'ac_faq_group', true ),
		'note'     => (string) get_post_meta( $p->ID, 'ac_faq_note', true ),
	);
}

// Term order is not meaningful: sort so the diff only shows real changes.
foreach ( $ac_out as &$ac_row ) {
	sort( $ac_row['topics'] );
	sort( $ac_row['regions'] );
}
unset( $ac_row );

$json = wp_json_encode( array( 'faqs' => $ac_out ), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
// PHP indents 4 spaces; the repo (Prettier) uses 2.
$json = preg_replace_callback( '/^(?: {4})+/m', fn( $m ) => str_repeat( '  ', strlen( $m[0] ) / 4 ), $json );

file_put_contents( __DIR__ . '/faqs.json', $json . "\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
WP_CLI::success( sprintf( 'Exported %d FAQ(s) to cms/scripts/seed/faqs.json — commit it.', count( $ac_out ) ) );
