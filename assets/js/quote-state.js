/**
 * BoxMetric: the quote journey as two small state machines.
 *
 * Steps, what the visitor sees:
 *
 *   list  --continue (needs items)-->  details  --sent-->  done
 *    ^                                   |                  |
 *    +-------------- back ---------------+                  |
 *    +---------------------- edit or new list --------------+
 *
 * Sending, the quote request itself:
 *
 *   ready --send--> sending --ok--> sent
 *     ^                |
 *     +-----fail-------+   (back to ready, so the visitor can fix and send again)
 *
 * A second "send" while one is on its way is refused, so a double click never
 * sends two requests. Both states are shown on the calculator as
 * data-msvcalc-step and data-msvcalc-quote, for CSS, tests and assistive tools.
 *
 * No page code in here, so the rules can be tested on their own:
 * node --test tests/quote-state.test.js
 *
 * @package MSVCalc
 */
( function ( root, factory ) {
	const api = factory();
	if ( 'object' === typeof module && module.exports ) {
		module.exports = api;
	} else {
		root.msvcalcQuoteState = api;
	}
} )( 'undefined' !== typeof self ? self : this, function () {
	'use strict';

	const STEPS = Object.freeze( {
		list: Object.freeze( { continue: 'details' } ),
		details: Object.freeze( { back: 'list', sent: 'done' } ),
		done: Object.freeze( { edit: 'list', restart: 'list' } ),
	} );

	const SENDING = Object.freeze( {
		ready: Object.freeze( { send: 'sending' } ),
		sending: Object.freeze( { ok: 'sent', fail: 'ready' } ),
		sent: Object.freeze( { reset: 'ready' } ),
	} );

	/**
	 * One move. Returns the next state, or null when the move is not allowed,
	 * with the reason in .why for logs and tests.
	 *
	 * @param {Object} table   STEPS or SENDING.
	 * @param {string} current Current state.
	 * @param {string} event   What happened.
	 * @param {Object} [ctx]   Extra facts, for example { items: 3 }.
	 * @return {{to: (string|null), why: string}} The result.
	 */
	function move( table, current, event, ctx ) {
		const allowed = table[ current ];
		if ( ! allowed ) {
			return { to: null, why: 'Unknown state "' + current + '".' };
		}
		if ( ! Object.prototype.hasOwnProperty.call( allowed, event ) ) {
			return { to: null, why: 'Cannot "' + event + '" while "' + current + '".' };
		}
		if ( table === STEPS && 'continue' === event && ! ( ctx && ctx.items > 0 ) ) {
			return { to: null, why: 'Add at least one item first.' };
		}
		return { to: allowed[ event ], why: '' };
	}

	return Object.freeze( {
		STEPS: STEPS,
		SENDING: SENDING,
		firstStep: function () {
			return 'list';
		},
		firstSending: function () {
			return 'ready';
		},
		step: function ( current, event, ctx ) {
			return move( STEPS, current, event, ctx );
		},
		sending: function ( current, event ) {
			return move( SENDING, current, event );
		},
	} );
} );
