<?php
/**
 * Seed the ac_faq CPT from faqs.json.
 *
 * Like testimonials, FAQs are NOT owned by the fixtures: WP is the source of
 * truth (the owner adds/edits them in WP admin > FAQs) and faqs.json is the
 * committed backup written by export-faqs.php. So this script is create-only: an
 * FAQ that already exists (matched by slug, any status) is left untouched and
 * reported as skipped. To overwrite existing ones from the JSON deliberately:
 *
 *   wp eval-file cms/scripts/seed/seed-faqs.php force-faqs
 *   (or AC_SEED_FAQS_FORCE=1)
 *
 * Status in the JSON is the WP post status: "publish" shows on the site, "draft"
 * is stored but never shown (an FAQ still waiting on an answer). The terms
 * (Region + Pages & services) are what suggest which page an FAQ appears on.
 *
 * Also run at the end of seed.php, so a fresh DB gets its FAQs back.
 *
 * Run: wp eval-file cms/scripts/seed/seed-faqs.php
 *
 * @package AcCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Names for the "Pages & services" terms (slug => label). Anything else is title-cased from its slug. */
function ac_seed_faq_topic_names(): array {
	return array(
		'global'                 => 'Global (every page)',
		'home'                   => 'Home',
		'contact'                => 'Contact',
		'appliance-installation' => 'Appliance installation',
		'gas-piping'             => 'Gas piping',
		'kitchens'               => 'Kitchens',
		'laundry-rooms'          => 'Laundry rooms',
		'plumbing-fixtures'      => 'Plumbing fixtures',
		'heaters'                => 'Heaters',
	);
}

/** Slugs → term IDs for $taxonomy, creating missing terms. */
function ac_seed_faq_term_ids( array $slugs, string $taxonomy ): array {
	$names = 'ac_faq_topic' === $taxonomy ? ac_seed_faq_topic_names() : array();
	$ids   = array();
	foreach ( $slugs as $slug ) {
		$slug = sanitize_title( (string) $slug );
		if ( '' === $slug ) {
			continue;
		}
		$term = term_exists( $slug, $taxonomy );
		if ( ! $term ) {
			$name = $names[ $slug ] ?? ucwords( str_replace( '-', ' ', $slug ) );
			$term = wp_insert_term( $name, $taxonomy, array( 'slug' => $slug ) );
		}
		if ( is_wp_error( $term ) ) {
			WP_CLI::warning( "term {$taxonomy}/{$slug}: " . $term->get_error_message() );
			continue;
		}
		$ids[] = (int) $term['term_id'];
	}
	return $ids;
}

/** Plain answer text → paragraph block markup, as the editor would save it. Empty answer = empty content. */
function ac_seed_faq_answer_markup( string $answer ): string {
	$answer = trim( $answer );
	if ( '' === $answer ) {
		return '';
	}
	$out = array();
	foreach ( (array) preg_split( '/\n{2,}/', $answer ) as $p ) {
		$out[] = '<!-- wp:paragraph --><p>' . esc_html( $p ) . '</p><!-- /wp:paragraph -->';
	}
	return implode( "\n\n", $out );
}

function ac_seed_faqs( bool $force ): void {
	$file = __DIR__ . '/faqs.json';
	$data = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	if ( ! is_array( $data ) || ! isset( $data['faqs'] ) ) {
		WP_CLI::error( 'faqs.json missing or invalid.' );
	}

	// The fixed topic set exists up front, so the editor's checkbox list is complete even before any FAQ uses a term.
	ac_seed_faq_term_ids( array_keys( ac_seed_faq_topic_names() ), 'ac_faq_topic' );

	WP_CLI::log( 'FAQs:' );
	$created = 0;
	$skipped = 0;
	foreach ( $data['faqs'] as $f ) {
		$slug = sanitize_title( $f['slug'] ?? '' );
		if ( '' === $slug ) {
			WP_CLI::warning( 'skipping an FAQ with no slug.' );
			continue;
		}

		$existing = get_posts(
			array(
				'post_type'      => 'ac_faq',
				'name'           => $slug,
				'post_status'    => 'any',
				'posts_per_page' => 1,
				'fields'         => 'ids',
			)
		);
		if ( $existing && ! $force ) {
			++$skipped;
			continue;
		}

		$postarr = array(
			'post_type'    => 'ac_faq',
			'post_name'    => $slug,
			'post_title'   => (string) ( $f['question'] ?? $slug ),
			'post_content' => ac_seed_faq_answer_markup( (string) ( $f['answer'] ?? '' ) ),
			'post_status'  => in_array( $f['status'] ?? 'publish', array( 'publish', 'draft', 'pending', 'private', 'future' ), true ) ? $f['status'] : 'publish',
		);
		if ( $existing ) {
			$postarr['ID'] = (int) $existing[0];
			$id            = wp_update_post( $postarr, true );
		} else {
			$id = wp_insert_post( $postarr, true );
		}
		if ( is_wp_error( $id ) ) {
			WP_CLI::warning( "{$slug}: " . $id->get_error_message() );
			continue;
		}

		// Optional meta: empty values are removed, so edits in WP stay clean.
		foreach ( array(
			'ac_faq_group' => (string) ( $f['group'] ?? '' ),
			'ac_faq_note'  => (string) ( $f['note'] ?? '' ),
		) as $key => $value ) {
			if ( '' === $value ) {
				delete_post_meta( $id, $key );
			} else {
				update_post_meta( $id, $key, $value );
			}
		}
		update_post_meta( $id, 'ac_faq_priority', (int) ( $f['priority'] ?? 100 ) );

		wp_set_object_terms( $id, ac_seed_faq_term_ids( (array) ( $f['regions'] ?? array() ), 'ac_region' ), 'ac_region' );
		wp_set_object_terms( $id, ac_seed_faq_term_ids( (array) ( $f['topics'] ?? array() ), 'ac_faq_topic' ), 'ac_faq_topic' );

		++$created;
		WP_CLI::log( sprintf( '  %s: %s (%s)', $slug, $existing ? 'overwritten' : 'created', $postarr['post_status'] ) );
	}
	WP_CLI::log( sprintf( '  %d written, %d already existed (left as-is)', $created, $skipped ) );
}

// Admin user, so kses treats the markup like an admin's own save (as seed.php does).
$ac_f_admins = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
if ( $ac_f_admins ) {
	wp_set_current_user( (int) $ac_f_admins[0] );
}

ac_seed_faqs(
	in_array( 'force-faqs', isset( $args ) ? (array) $args : array(), true ) || (bool) getenv( 'AC_SEED_FAQS_FORCE' )
);
