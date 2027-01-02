<?php
/**
 * Quote / contact form endpoint.
 *
 * The Astro site is static, so the form POSTs here:
 *   POST {wp}/wp-json/ac/v1/quote   { name, email, phone?, message, region?, page?, t?, website? }
 *
 * Every valid lead is STORED first (private `ac_lead` post type, WP admin →
 * Leads), then emailed. If mail fails the lead is still there and the visitor
 * still sees success; the lead's "Email" status says what happened. A lead is
 * never lost to a mail misconfiguration.
 *
 * Recipients, set in wp-config.php (all optional, first match wins):
 *   define( 'AC_LEAD_EMAIL_DURHAM',       'durham@…' );
 *   define( 'AC_LEAD_EMAIL_PETERBOROUGH', 'peterborough@…' );
 *   define( 'AC_LEAD_EMAIL',              'office@…' );   // default / other regions
 * Falls back to the site admin email. `ac_core_lead_recipient` filters the result.
 * Optional blind copy of every lead email (one address):
 *   define( 'AC_LEAD_BCC',                'copy@…' );
 *
 * Spam defence (no CAPTCHA, so no third party sees the visitor):
 *  - honeypot field `website`: humans never see it, bots fill it. Silently "succeeds".
 *  - `t` = milliseconds the form was open. Under 2s is a bot. Silently "succeeds".
 *  - per-IP rate limit: 5 leads / 10 minutes.
 *  - length caps, and header-injection characters stripped from name/email.
 *
 * @package AcCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const AC_LEAD_MIN_FILL_MS = 2000;
const AC_LEAD_RATE_LIMIT  = 5;
const AC_LEAD_RATE_WINDOW = 600;

add_action(
	'init',
	function (): void {
		register_post_type(
			'ac_lead',
			array(
				'labels'              => ac_core_cpt_labels( 'Lead', 'Leads' ),
				'public'              => false,
				'show_ui'             => true,
				'show_in_rest'        => false,
				'show_in_graphql'     => false, // PII: never on the public GraphQL schema.
				'exclude_from_search' => true,
				'menu_position'       => 21,
				'menu_icon'           => 'dashicons-email-alt',
				'supports'            => array( 'title', 'editor' ),
				'capability_type'     => 'post',
				'capabilities'        => array( 'create_posts' => 'do_not_allow' ), // Leads arrive via the form, not "Add New".
				'map_meta_cap'        => true,
			)
		);
	}
);

add_action(
	'add_meta_boxes_ac_lead',
	function (): void {
		add_meta_box(
			'ac_lead_details',
			__( 'Lead details', 'ac-core' ),
			function ( WP_Post $post ): void {
				$rows = array(
					'Name'    => $post->post_title,
					'Email'   => get_post_meta( $post->ID, 'ac_lead_email', true ),
					'Phone'   => get_post_meta( $post->ID, 'ac_lead_phone', true ),
					'Region'  => get_post_meta( $post->ID, 'ac_lead_region', true ) ?: 'not specified',
					'Sent from' => get_post_meta( $post->ID, 'ac_lead_page', true ),
					'Emailed to' => get_post_meta( $post->ID, 'ac_lead_sent_to', true ),
					'Email status' => get_post_meta( $post->ID, 'ac_lead_mail_status', true ),
				);
				echo '<table class="form-table"><tbody>';
				foreach ( $rows as $label => $value ) {
					printf( '<tr><th>%s</th><td>%s</td></tr>', esc_html( $label ), esc_html( (string) $value ) );
				}
				echo '</tbody></table>';
			},
			'ac_lead',
			'side'
		);
	}
);

add_filter(
	'manage_ac_lead_posts_columns',
	function ( array $cols ): array {
		return array(
			'cb'     => $cols['cb'] ?? '',
			'title'  => __( 'Name', 'ac-core' ),
			'ac_email'  => __( 'Email', 'ac-core' ),
			'ac_region' => __( 'Region', 'ac-core' ),
			'ac_mail'   => __( 'Email status', 'ac-core' ),
			'date'   => $cols['date'] ?? __( 'Date', 'ac-core' ),
		);
	}
);

add_action(
	'manage_ac_lead_posts_custom_column',
	function ( string $col, int $post_id ): void {
		$map = array(
			'ac_email'  => 'ac_lead_email',
			'ac_region' => 'ac_lead_region',
			'ac_mail'   => 'ac_lead_mail_status',
		);
		if ( isset( $map[ $col ] ) ) {
			echo esc_html( (string) get_post_meta( $post_id, $map[ $col ], true ) );
		}
	},
	10,
	2
);

function ac_core_lead_recipient( string $region ): string {
	$by_region = array(
		'durham'       => defined( 'AC_LEAD_EMAIL_DURHAM' ) ? AC_LEAD_EMAIL_DURHAM : '',
		'peterborough' => defined( 'AC_LEAD_EMAIL_PETERBOROUGH' ) ? AC_LEAD_EMAIL_PETERBOROUGH : '',
	);
	$default   = defined( 'AC_LEAD_EMAIL' ) ? AC_LEAD_EMAIL : (string) get_option( 'admin_email' );
	$to        = $by_region[ $region ] ?? '';
	$to        = is_email( $to ) ? $to : $default;
	return (string) apply_filters( 'ac_core_lead_recipient', $to, $region );
}

/**
 * Region from what the form says. Only known slugs are accepted; the other two
 * service areas ride on the nearest phone region, same as the phone numbers.
 */
function ac_core_lead_region( string $raw ): string {
	$raw = sanitize_key( $raw );
	$map = array(
		'durham'          => 'durham',
		'northumberland'  => 'durham',
		'peterborough'    => 'peterborough',
		'kawartha-lakes'  => 'peterborough',
	);
	return $map[ $raw ] ?? '';
}

add_action(
	'rest_api_init',
	function (): void {
		register_rest_route(
			'ac/v1',
			'/quote',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => 'ac_core_handle_quote',
				'permission_callback' => '__return_true', // Public form. Defences are in the handler.
			)
		);
	}
);

/**
 * CORS: the static site is on another origin than WordPress. WP's default
 * reflects any Origin; for this route allow only the Astro origin.
 */
add_filter(
	'rest_pre_serve_request',
	function ( $served, $result, WP_REST_Request $request ) {
		if ( '/ac/v1/quote' !== $request->get_route() ) {
			return $served;
		}
		remove_filter( 'rest_pre_serve_request', 'rest_send_cors_headers' );
		header_remove( 'Access-Control-Allow-Origin' );
		$origin = get_http_origin();
		if ( $origin && untrailingslashit( $origin ) === ac_core_frontend_url() ) {
			header( 'Access-Control-Allow-Origin: ' . esc_url_raw( $origin ) );
			header( 'Access-Control-Allow-Methods: POST, OPTIONS' );
			header( 'Access-Control-Allow-Headers: Content-Type' );
			header( 'Vary: Origin', false );
		}
		return $served;
	},
	1,
	3
);

function ac_core_quote_error( array $errors, int $status = 422 ): WP_REST_Response {
	return new WP_REST_Response( array( 'ok' => false, 'errors' => $errors ), $status );
}

/**
 * @param WP_REST_Request $request Request.
 */
function ac_core_handle_quote( WP_REST_Request $request ): WP_REST_Response {
	$body = $request->get_json_params();
	if ( ! is_array( $body ) ) {
		$body = $request->get_body_params();
	}
	$get = static fn( string $k ): string => isset( $body[ $k ] ) && is_scalar( $body[ $k ] ) ? (string) $body[ $k ] : '';

	// Bots. Pretend it worked so they don't adapt.
	$filled_ms = (int) $get( 't' );
	if ( '' !== $get( 'website' ) || $filled_ms < AC_LEAD_MIN_FILL_MS ) {
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	}

	// Rate limit per IP (hashed: we don't keep the address).
	$ip  = (string) ( $_SERVER['REMOTE_ADDR'] ?? '' );
	$key = 'ac_lead_rl_' . md5( $ip . wp_salt() );
	$n   = (int) get_transient( $key );
	if ( $n >= AC_LEAD_RATE_LIMIT ) {
		return ac_core_quote_error( array( 'form' => 'Too many messages just now. Please call us instead.' ), 429 );
	}

	// Same rules as the form's own validation, enforced again here.
	$name    = trim( sanitize_text_field( $get( 'name' ) ) );
	$email   = trim( sanitize_email( $get( 'email' ) ) );
	$phone   = trim( sanitize_text_field( $get( 'phone' ) ) );
	$message = trim( sanitize_textarea_field( $get( 'message' ) ) );
	$errors  = array();

	if ( '' === $name || mb_strlen( $name ) > 120 ) {
		$errors['name'] = 'Tell us who we’re quoting.';
	}
	if ( ! is_email( $email ) || mb_strlen( $email ) > 190 ) {
		$errors['email'] = 'Enter a valid email address.';
	}
	if ( '' !== $phone && ( strlen( preg_replace( '/\D/', '', $phone ) ) < 10 || mb_strlen( $phone ) > 40 ) ) {
		$errors['phone'] = 'Enter a 10-digit phone number.';
	}
	if ( '' === $message || mb_strlen( $message ) > 5000 ) {
		$errors['message'] = 'Tell us how we can help.';
	}
	if ( $errors ) {
		return ac_core_quote_error( $errors );
	}

	set_transient( $key, $n + 1, AC_LEAD_RATE_WINDOW );

	$region = ac_core_lead_region( $get( 'region' ) );
	$page   = esc_url_raw( mb_substr( $get( 'page' ), 0, 300 ) );

	// 1. Store. Whatever happens to the email, this lead exists.
	$lead_id = wp_insert_post(
		array(
			'post_type'    => 'ac_lead',
			'post_status'  => 'private',
			'post_title'   => $name,
			'post_content' => $message,
			'meta_input'   => array(
				'ac_lead_email'  => $email,
				'ac_lead_phone'  => $phone,
				'ac_lead_region' => $region,
				'ac_lead_page'   => $page,
			),
		),
		true
	);
	if ( is_wp_error( $lead_id ) ) {
		return ac_core_quote_error( array( 'form' => 'Something went wrong on our side. Please call us instead.' ), 500 );
	}

	$to      = ac_core_lead_recipient( $region );
	$subject = sprintf( 'New quote request: %s%s', $name, $region ? ' (' . ucfirst( $region ) . ')' : '' );
	$text    = implode(
		"\n",
		array(
			"Name:    $name",
			"Email:   $email",
			'Phone:   ' . ( '' !== $phone ? $phone : '(not given)' ),
			'Region:  ' . ( '' !== $region ? ucfirst( $region ) : '(not specified)' ),
			'Page:    ' . ( '' !== $page ? $page : '(unknown)' ),
			'',
			$message,
			'',
			'Reply to this email to answer ' . $name . ' directly.',
		)
	);
	$headers = array(
		'Content-Type: text/plain; charset=UTF-8',
		sprintf( 'Reply-To: %s <%s>', str_replace( array( "\r", "\n", ',', '<', '>' ), '', $name ), $email ),
	);
	$bcc     = defined( 'AC_LEAD_BCC' ) ? (string) AC_LEAD_BCC : '';
	if ( is_email( $bcc ) ) {
		$headers[] = 'Bcc: ' . $bcc;
	}
	$sent    = wp_mail( $to, $subject, $text, $headers );
	update_post_meta( $lead_id, 'ac_lead_sent_to', $to );
	update_post_meta( $lead_id, 'ac_lead_mail_status', $sent ? 'sent' : 'FAILED: check the host mail setup' );
	if ( ! $sent ) {
		error_log( sprintf( 'AC lead #%d stored but wp_mail() failed (to %s).', $lead_id, $to ) ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
	}

	return new WP_REST_Response( array( 'ok' => true ), 200 );
}
