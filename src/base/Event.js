const Bot = require('../structures/Bot');

class Event {

	/**
     *
     * @param {Bot} client Client that instantiated this event
     * @param {string} name Name of this event
     * @param {options} options Options for this event
     */
	constructor(client, name, options = {}) {
		/**
         * The client that instantiated this command
         * @type {Bot}
         */
		this.client = client;

		/**
         * The name of this command
         * @type {string}
         */
		this.name = name;

		/**
         * Whether this event is active
         * @type {boolean}
         */

		this.active = options.active ?? true;

		/**
         * Whether this event should only run once
         * @type {boolean}
         */
		this.once = options.once ?? false;
	}

	async run() {
		throw new Error(`Event ${this.name} does not have a run method`);
	}

}

module.exports = Event;

/**
 * @typedef {Object} options
 * @property {boolean} [active=true] Whether this event is active
 * @property {boolean} [once=false] Whether this event should only run once
 */

