/**
 * BoxMetric: readable text colours from the brand colours a site owner picks.
 *
 * The same maths as includes/class-msvcalc-colors.php, used for the live
 * preview on the settings screen. Keep the two in step; the unit tests compare
 * them on a list of real brand colours.
 *
 * No page code in here, so it can be tested on its own:
 * node --test tests/colors.test.js
 *
 * @package MSVCalc
 */
( function ( root, factory ) {
	const api = factory();
	if ( 'object' === typeof module && module.exports ) {
		module.exports = api;
	} else {
		root.msvcalcColors = api;
	}
} )( 'undefined' !== typeof self ? self : this, function () {
	'use strict';

	const WHITE = '#ffffff';
	const INK = '#061019';
	const LIGHT_CARD = '#ffffff';
	const DARK_CARD = '#0d2232';
	const PANEL = '#061019';
	const LIGHT_TEXT = '#0f1d29';
	const INK_SWAP = 1.9;
	const TEXT_ON_LIGHT = 3.0;
	const TEXT_ON_DARK = 4.5;
	const BG_MIN = 7.0;

	function hex( value ) {
		const v = String( value || '' ).trim().toLowerCase();
		const short = v.match( /^#([0-9a-f])([0-9a-f])([0-9a-f])$/ );
		if ( short ) {
			return '#' + short[ 1 ] + short[ 1 ] + short[ 2 ] + short[ 2 ] + short[ 3 ] + short[ 3 ];
		}
		return /^#[0-9a-f]{6}$/.test( v ) ? v : '';
	}

	function rgb( value ) {
		const v = hex( value );
		if ( ! v ) {
			return [ 0, 0, 0 ];
		}
		return [ 1, 3, 5 ].map( function ( i ) {
			return parseInt( v.substr( i, 2 ), 16 );
		} );
	}

	function luminance( value ) {
		const c = rgb( value ).map( function ( n ) {
			const x = n / 255;
			return x <= 0.03928 ? x / 12.92 : Math.pow( ( x + 0.055 ) / 1.055, 2.4 );
		} );
		return 0.2126 * c[ 0 ] + 0.7152 * c[ 1 ] + 0.0722 * c[ 2 ];
	}

	function contrast( x, y ) {
		const a = luminance( x );
		const b = luminance( y );
		return ( Math.max( a, b ) + 0.05 ) / ( Math.min( a, b ) + 0.05 );
	}

	// PHP rounds halves away from zero; Math.round rounds them up. Match PHP.
	function phpRound( n ) {
		return n < 0 ? -Math.round( -n ) : Math.round( n );
	}

	function mix( x, y, t ) {
		const a = rgb( x );
		const b = rgb( y );
		return '#' + a.map( function ( n, i ) {
			return ( '0' + phpRound( n + ( b[ i ] - n ) * t ).toString( 16 ) ).slice( -2 );
		} ).join( '' );
	}

	function ink( a, b, preferred ) {
		const worst = function ( text ) {
			return Math.min( contrast( text, a ), contrast( text, b ) );
		};
		if ( worst( preferred ) >= INK_SWAP ) {
			return preferred;
		}
		return worst( WHITE ) >= worst( INK ) ? WHITE : INK;
	}

	function readable( color, bgs, target ) {
		const score = function ( c ) {
			return Math.min.apply( null, bgs.map( function ( bg ) {
				return contrast( c, bg );
			} ) );
		};
		if ( score( color ) >= target ) {
			return color;
		}
		const toward = luminance( bgs[ 0 ] ) > 0.4 ? '#000000' : '#ffffff';
		for ( let i = 1; i <= 20; i++ ) {
			const shade = mix( color, toward, i / 20 );
			if ( score( shade ) >= target ) {
				return shade;
			}
		}
		return toward;
	}

	function background( bg ) {
		const v = hex( bg );
		if ( ! v || contrast( v, LIGHT_TEXT ) < BG_MIN ) {
			return '';
		}
		return v;
	}

	function palette( a, b, bg ) {
		const back = background( bg );
		return {
			a: a,
			b: b,
			inkLight: ink( a, b, WHITE ),
			inkDark: ink( a, b, INK ),
			textLight: readable( a, [ LIGHT_CARD, back || LIGHT_CARD ], TEXT_ON_LIGHT ),
			textDark: readable( a, [ DARK_CARD ], TEXT_ON_DARK ),
			textPanel: readable( a, [ PANEL ], TEXT_ON_DARK ),
			textPanel2: readable( b, [ PANEL ], TEXT_ON_DARK ),
			bg: back,
			surface: back ? mix( back, LIGHT_TEXT, 0.04 ) : '',
			surface2: back ? mix( back, LIGHT_TEXT, 0.07 ) : '',
		};
	}

	return Object.freeze( {
		WHITE: WHITE,
		INK: INK,
		hex: hex,
		contrast: contrast,
		mix: mix,
		ink: ink,
		readable: readable,
		background: background,
		palette: palette,
	} );
} );
