// Run with: node --test tests/quote-state.test.js
const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const q = require( '../assets/js/quote-state.js' );

test( 'starting states', () => {
	assert.equal( q.firstStep(), 'list' );
	assert.equal( q.firstSending(), 'ready' );
} );

test( 'continue needs at least one item', () => {
	assert.equal( q.step( 'list', 'continue', { items: 0 } ).to, null );
	assert.match( q.step( 'list', 'continue', { items: 0 } ).why, /at least one item/ );
	assert.equal( q.step( 'list', 'continue', {} ).to, null );
	assert.equal( q.step( 'list', 'continue', { items: 2 } ).to, 'details' );
} );

test( 'every allowed step move', () => {
	assert.equal( q.step( 'details', 'back' ).to, 'list' );
	assert.equal( q.step( 'details', 'sent' ).to, 'done' );
	assert.equal( q.step( 'done', 'edit' ).to, 'list' );
	assert.equal( q.step( 'done', 'restart' ).to, 'list' );
} );

test( 'refused step moves', () => {
	assert.equal( q.step( 'list', 'sent' ).to, null );
	assert.equal( q.step( 'done', 'continue', { items: 3 } ).to, null );
	assert.equal( q.step( 'nowhere', 'back' ).to, null );
} );

test( 'sending: ok, fail and retry', () => {
	assert.equal( q.sending( 'ready', 'send' ).to, 'sending' );
	assert.equal( q.sending( 'sending', 'ok' ).to, 'sent' );
	assert.equal( q.sending( 'sending', 'fail' ).to, 'ready' );
	assert.equal( q.sending( 'sent', 'reset' ).to, 'ready' );
} );

test( 'a second send while one is on its way is refused', () => {
	const r = q.sending( 'sending', 'send' );
	assert.equal( r.to, null );
	assert.match( r.why, /while "sending"/ );
	assert.equal( q.sending( 'sent', 'send' ).to, null );
} );

test( 'tables are frozen', () => {
	assert.ok( Object.isFrozen( q.STEPS ) && Object.isFrozen( q.STEPS.list ) );
	assert.ok( Object.isFrozen( q.SENDING ) && Object.isFrozen( q.SENDING.sending ) );
} );
