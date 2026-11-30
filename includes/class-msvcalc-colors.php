<?php
/**
 * Brand colours: works out readable text colours from the colours a site owner picks.
 *
 * Every place that shows the brand colour (calculator, emails, printout, PDF report,
 * Excel export, settings preview) reads from here, so a light yellow or a dark navy
 * brand stays readable everywhere. assets/js/colors.js holds the same maths for the
 * live preview on the settings screen; keep the two in step.
 *
 * @package MSVCalc
 */

declare( strict_types=1 );

defined( 'ABSPATH' ) || exit;

/**
 * Colour maths and the brand palette.
 */
final class MSVCalc_Colors {

	/** White, used as text on dark or mid brand colours. */
	const WHITE = '#ffffff';

	/** Our near-black ink, used as text on light brand colours. */
	const INK = '#061019';

	/** Card colour in light mode. */
	const LIGHT_CARD = '#ffffff';

	/** Card colour in dark mode. */
	const DARK_CARD = '#0d2232';

	/** Background of the dark summary panel, in every mode. */
	const PANEL = '#061019';

	/** Main text colour in light mode. */
	const LIGHT_TEXT = '#0f1d29';

	/**
	 * Text on the brand colour keeps the mode's usual colour (white in light mode,
	 * ink in dark mode) unless that drops under this contrast, measured on the
	 * weaker end of the gradient. 1.9 keeps our own teal-to-lime look (white on
	 * lime is 1.98) and swaps text on yellow, pink, light green or navy (1.3 to 1.5).
	 */
	const INK_SWAP = 1.9;

	/** Contrast the brand colour needs when it is used as text on a light card. */
	const TEXT_ON_LIGHT = 3.0;

	/** Contrast the brand colour needs when it is used as text on a dark card. */
	const TEXT_ON_DARK = 4.5;

	/** A custom light-mode background must keep at least this contrast with body text. */
	const BG_MIN = 7.0;

	/**
	 * The brand colours to use, after the "solid colour" setting.
	 *
	 * @param string $accent  Optional per-page main colour (block or shortcode).
	 * @param string $accent2 Optional per-page gradient colour. When set it wins
	 *                        over the "solid colour" setting; the same colour as
	 *                        the main one gives a solid look on that page.
	 * @return array{0: string, 1: string} Main and gradient colour.
	 */
	public static function brand( string $accent = '', string $accent2 = '' ): array {
		$main = self::hex( $accent );
		$main = '' !== $main ? $main : self::hex( (string) MSVCalc_Settings::get( 'accent' ) );
		$main = '' !== $main ? $main : '#0fb5ba';
		$page = self::hex( $accent2 );
		if ( '' !== $page ) {
			return array( $main, $page );
		}
		if ( ! MSVCalc_Settings::get( 'gradient' ) ) {
			return array( $main, $main );
		}
		$second = self::hex( (string) MSVCalc_Settings::get( 'accent_2' ) );
		return array( $main, '' !== $second ? $second : $main );
	}

	/**
	 * Every derived colour for a pair of brand colours.
	 *
	 * @param string $a  Main colour.
	 * @param string $b  Gradient colour.
	 * @param string $bg Optional light-mode background ('' for the default white).
	 * @return array<string, string>
	 */
	public static function palette( string $a, string $b, string $bg = '' ): array {
		$bg = self::background( $bg );
		return array(
			'a'           => $a,
			'b'           => $b,
			// Text on the brand colour (buttons, selected tabs, badges).
			'ink_light'   => self::ink( $a, $b, self::WHITE ),
			'ink_dark'    => self::ink( $a, $b, self::INK ),
			// The brand colour used as text or icons on a card.
			'text_light'  => self::readable( $a, array( self::LIGHT_CARD, '' !== $bg ? $bg : self::LIGHT_CARD ), self::TEXT_ON_LIGHT ),
			'text_dark'   => self::readable( $a, array( self::DARK_CARD ), self::TEXT_ON_DARK ),
			'text_panel'  => self::readable( $a, array( self::PANEL ), self::TEXT_ON_DARK ),
			'text_panel2' => self::readable( $b, array( self::PANEL ), self::TEXT_ON_DARK ),
			'bg'          => $bg,
		);
	}

	/**
	 * CSS custom properties for one calculator.
	 *
	 * @param string $accent  Optional per-page main colour.
	 * @param string $accent2 Optional per-page gradient colour.
	 * @return string
	 */
	public static function css_vars( string $accent = '', string $accent2 = '' ): string {
		list( $a, $b ) = self::brand( $accent, $accent2 );
		$p             = self::palette( $a, $b, (string) MSVCalc_Settings::get( 'background' ) );
		$css           = sprintf(
			'--msvcalc-accent:%1$s;--msvcalc-accent-2:%2$s;--msvcalc-ink-l:%3$s;--msvcalc-ink-d:%4$s;--msvcalc-at-l:%5$s;--msvcalc-at-d:%6$s;--msvcalc-at-p:%7$s;--msvcalc-at-p2:%8$s;',
			$p['a'],
			$p['b'],
			$p['ink_light'],
			$p['ink_dark'],
			$p['text_light'],
			$p['text_dark'],
			$p['text_panel'],
			$p['text_panel2']
		);
		// The loading logo keeps its own bright teal and lime unless the brand colours changed.
		if ( '#0fb5ba' !== $p['a'] || '#84cc16' !== $p['b'] ) {
			$css .= sprintf( '--msvcalc-loader-a:%1$s;--msvcalc-loader-b:%2$s;--msvcalc-loader-glow:%1$s;', $p['text_panel'], $p['text_panel2'] );
		}
		if ( '' !== $p['bg'] ) {
			$css .= sprintf(
				'--msvcalc-bg-l:%1$s;--msvcalc-surface-l:%2$s;--msvcalc-surface2-l:%3$s;',
				$p['bg'],
				self::mix( $p['bg'], self::LIGHT_TEXT, 0.04 ),
				self::mix( $p['bg'], self::LIGHT_TEXT, 0.07 )
			);
		}
		return $css;
	}

	/**
	 * A usable light-mode background, or '' when none is set or it is too dark to read on.
	 *
	 * @param string $bg Colour from the settings.
	 * @return string
	 */
	public static function background( string $bg ): string {
		$bg = self::hex( $bg );
		if ( '' === $bg || self::contrast( $bg, self::LIGHT_TEXT ) < self::BG_MIN ) {
			return '';
		}
		return $bg;
	}

	/**
	 * Text colour for the brand colour: the preferred one unless it is hard to read,
	 * then whichever of white or ink reads better on both ends of the gradient.
	 *
	 * @param string $a         Main colour.
	 * @param string $b         Gradient colour.
	 * @param string $preferred The mode's usual text colour.
	 * @return string
	 */
	public static function ink( string $a, string $b, string $preferred ): string {
		$worst = static function ( string $text ) use ( $a, $b ): float {
			return min( self::contrast( $text, $a ), self::contrast( $text, $b ) );
		};
		if ( $worst( $preferred ) >= self::INK_SWAP ) {
			return $preferred;
		}
		return $worst( self::WHITE ) >= $worst( self::INK ) ? self::WHITE : self::INK;
	}

	/**
	 * The colour itself when it reads well on every given background, otherwise the
	 * nearest darker (or lighter) shade that does.
	 *
	 * @param string   $color  Brand colour.
	 * @param string[] $bgs    Backgrounds it sits on.
	 * @param float    $target Contrast needed.
	 * @return string
	 */
	public static function readable( string $color, array $bgs, float $target ): string {
		$score = static function ( string $c ) use ( $bgs ): float {
			$min = 21.0;
			foreach ( $bgs as $bg ) {
				$min = min( $min, self::contrast( $c, $bg ) );
			}
			return $min;
		};
		if ( $score( $color ) >= $target ) {
			return $color;
		}
		// Move towards black on light backgrounds and towards white on dark ones.
		$toward = self::luminance( $bgs[0] ) > 0.4 ? '#000000' : '#ffffff';
		for ( $i = 1; $i <= 20; $i++ ) {
			$shade = self::mix( $color, $toward, $i / 20 );
			if ( $score( $shade ) >= $target ) {
				return $shade;
			}
		}
		return $toward;
	}

	/**
	 * Normalises a hex colour to #rrggbb, or '' when it is not one.
	 *
	 * @param string $hex Colour.
	 * @return string
	 */
	public static function hex( string $hex ): string {
		$hex = strtolower( trim( $hex ) );
		if ( preg_match( '/^#([0-9a-f])([0-9a-f])([0-9a-f])$/', $hex, $m ) ) {
			return '#' . $m[1] . $m[1] . $m[2] . $m[2] . $m[3] . $m[3];
		}
		return preg_match( '/^#[0-9a-f]{6}$/', $hex ) ? $hex : '';
	}

	/**
	 * Red, green and blue (0 to 255) of a hex colour.
	 *
	 * @param string $hex Colour.
	 * @return int[]
	 */
	public static function rgb( string $hex ): array {
		$hex = self::hex( $hex );
		if ( '' === $hex ) {
			return array( 0, 0, 0 );
		}
		return array( (int) hexdec( substr( $hex, 1, 2 ) ), (int) hexdec( substr( $hex, 3, 2 ) ), (int) hexdec( substr( $hex, 5, 2 ) ) );
	}

	/**
	 * Relative luminance (WCAG).
	 *
	 * @param string $hex Colour.
	 * @return float
	 */
	public static function luminance( string $hex ): float {
		$c = array_map(
			static function ( int $v ): float {
				$v = $v / 255;
				return $v <= 0.03928 ? $v / 12.92 : ( ( $v + 0.055 ) / 1.055 ) ** 2.4;
			},
			self::rgb( $hex )
		);
		return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
	}

	/**
	 * Contrast ratio between two colours (1 to 21).
	 *
	 * @param string $x First colour.
	 * @param string $y Second colour.
	 * @return float
	 */
	public static function contrast( string $x, string $y ): float {
		$a = self::luminance( $x );
		$b = self::luminance( $y );
		return ( max( $a, $b ) + 0.05 ) / ( min( $a, $b ) + 0.05 );
	}

	/**
	 * Mixes two colours. 0 returns the first, 1 the second.
	 *
	 * @param string $x Colour.
	 * @param string $y Colour mixed in.
	 * @param float  $t Amount of the second colour.
	 * @return string
	 */
	public static function mix( string $x, string $y, float $t ): string {
		$a = self::rgb( $x );
		$b = self::rgb( $y );
		$o = '#';
		for ( $i = 0; $i < 3; $i++ ) {
			$o .= str_pad( dechex( (int) round( $a[ $i ] + ( $b[ $i ] - $a[ $i ] ) * $t ) ), 2, '0', STR_PAD_LEFT );
		}
		return $o;
	}

	/**
	 * The plain-words notes shown under the settings preview, by key.
	 *
	 * @return array<string, string>
	 */
	public static function note_strings(): array {
		return array(
			'inkLight'  => __( 'Your colour is light, so buttons and selected tabs use dark text in light mode.', 'boxmetric-moving-storage-volume-calculator' ),
			'inkDark'   => __( 'Your colour is dark, so buttons and selected tabs use white text in dark mode.', 'boxmetric-moving-storage-volume-calculator' ),
			'textLight' => __( 'Text and icons in your colour use a slightly deeper shade on white, so they stay easy to read.', 'boxmetric-moving-storage-volume-calculator' ),
			'textDark'  => __( 'In dark mode, text and icons in your colour use a lighter shade, so they stay easy to read.', 'boxmetric-moving-storage-volume-calculator' ),
			'bg'        => __( 'The background colour is too dark for light mode, so white is used. For a dark look, choose the Dark theme.', 'boxmetric-moving-storage-volume-calculator' ),
		);
	}

	/**
	 * Which notes apply to a set of colours, as plain words for the settings screen.
	 *
	 * @param string $a  Main colour.
	 * @param string $b  Gradient colour.
	 * @param string $bg Light-mode background setting.
	 * @return string[]
	 */
	public static function notes( string $a, string $b, string $bg ): array {
		$p    = self::palette( $a, $b, $bg );
		$text = self::note_strings();
		$keys = array();
		if ( self::INK === $p['ink_light'] ) {
			$keys[] = 'inkLight';
		}
		if ( self::WHITE === $p['ink_dark'] ) {
			$keys[] = 'inkDark';
		}
		// Only mention the deeper shade when it is a visible change (our teal is a tiny one).
		if ( self::contrast( $a, self::LIGHT_CARD ) < 2.4 ) {
			$keys[] = 'textLight';
		}
		if ( $p['text_dark'] !== $a ) {
			$keys[] = 'textDark';
		}
		if ( '' !== self::hex( $bg ) && '' === $p['bg'] ) {
			$keys[] = 'bg';
		}
		return array_map(
			static function ( string $key ) use ( $text ): string {
				return $text[ $key ];
			},
			$keys
		);
	}
}
