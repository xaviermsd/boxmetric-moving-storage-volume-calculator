// Run with: node --test tests/colors.test.js
// When php is on the PATH, the PHP twin is checked against the same colours.
const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const path = require( 'node:path' );
const { execFileSync } = require( 'node:child_process' );
const c = require( '../assets/js/colors.js' );

const BRANDS = [
	[ '#0fb5ba', '#84cc16' ], // our default teal and lime
	[ '#f2c200', '#ffe14d' ], // yellow
	[ '#7ed957', '#b5f26b' ], // light green
	[ '#f7a8c4', '#ffd1e0' ], // pink
	[ '#1d2b64', '#3a4f9f' ], // navy
	[ '#e10600', '#ff6a3d' ], // red
	[ '#111111', '#444444' ], // black
	[ '#ff7a00', '#ff7a00' ], // solid orange
	[ '#ffffff', '#ffffff' ], // white, the worst case
];

test( 'our default look does not change', () => {
	const p = c.palette( '#0fb5ba', '#84cc16', '' );
	assert.equal( p.inkLight, '#ffffff' );
	assert.equal( p.inkDark, '#061019' );
	assert.equal( p.textDark, '#0fb5ba' );
	assert.equal( p.textPanel, '#0fb5ba' );
} );

test( 'text on the brand colour is always readable', () => {
	for ( const [ a, b ] of BRANDS ) {
		const p = c.palette( a, b, '' );
		for ( const inkColour of [ p.inkLight, p.inkDark ] ) {
			const worst = Math.min( c.contrast( inkColour, a ), c.contrast( inkColour, b ) );
			// Either it clears the bar, or it is the better of white and ink.
			const best = Math.max(
				Math.min( c.contrast( c.WHITE, a ), c.contrast( c.WHITE, b ) ),
				Math.min( c.contrast( c.INK, a ), c.contrast( c.INK, b ) )
			);
			assert.ok( worst >= 1.9 || worst === best, `${ a }: ink ${ inkColour } only ${ worst.toFixed( 2 ) }` );
		}
	}
} );

test( 'light brands get dark text, dark brands get white text in dark mode', () => {
	assert.equal( c.palette( '#f2c200', '#ffe14d', '' ).inkLight, '#061019' );
	assert.equal( c.palette( '#f7a8c4', '#ffd1e0', '' ).inkLight, '#061019' );
	assert.equal( c.palette( '#1d2b64', '#3a4f9f', '' ).inkDark, '#ffffff' );
	assert.equal( c.palette( '#111111', '#444444', '' ).inkDark, '#ffffff' );
	assert.equal( c.palette( '#1d2b64', '#3a4f9f', '' ).inkLight, '#ffffff' );
} );

test( 'the brand colour as text reaches its contrast on every card', () => {
	for ( const [ a, b ] of BRANDS ) {
		const p = c.palette( a, b, '' );
		assert.ok( c.contrast( p.textLight, '#ffffff' ) >= 3, `${ a } light ${ p.textLight }` );
		assert.ok( c.contrast( p.textDark, '#0d2232' ) >= 4.5, `${ a } dark ${ p.textDark }` );
		assert.ok( c.contrast( p.textPanel, '#061019' ) >= 4.5, `${ a } panel ${ p.textPanel }` );
	}
} );

test( 'a background that is too dark for light mode is ignored', () => {
	assert.equal( c.background( '#f4efe6' ), '#f4efe6' );
	assert.equal( c.background( '#333333' ), '' );
	assert.equal( c.background( 'nonsense' ), '' );
	assert.equal( c.background( '#FFF' ), '#ffffff' );
} );

test( 'the PHP twin gives the same answers', ( t ) => {
	let php;
	try {
		execFileSync( 'php', [ '-v' ], { stdio: 'ignore' } );
		php = 'php';
	} catch ( e ) {
		t.skip( 'php is not on the PATH' );
		return;
	}
	const file = path.join( __dirname, '..', 'includes', 'class-msvcalc-colors.php' ).replace( /\\/g, '/' );
	const code = `define('ABSPATH','/');function __($s){return $s;}require '${ file }';` +
		'$out=[];foreach(json_decode($argv[1],true) as $p){$out[]=MSVCalc_Colors::palette($p[0],$p[1],$p[2]);}echo json_encode($out);';
	const cases = BRANDS.map( ( [ a, b ] ) => [ a, b, '' ] ).concat( [ [ '#0fb5ba', '#84cc16', '#f4efe6' ], [ '#f2c200', '#ffe14d', '#fff8e7' ] ] );
	const out = JSON.parse( execFileSync( php, [ '-r', code, JSON.stringify( cases ) ] ).toString() );
	cases.forEach( ( [ a, b, bg ], i ) => {
		const js = c.palette( a, b, bg );
		const p = out[ i ];
		assert.deepEqual(
			[ p.ink_light, p.ink_dark, p.text_light, p.text_dark, p.text_panel, p.text_panel2, p.bg ],
			[ js.inkLight, js.inkDark, js.textLight, js.textDark, js.textPanel, js.textPanel2, js.bg ],
			`${ a } ${ b } ${ bg }`
		);
	} );
} );
