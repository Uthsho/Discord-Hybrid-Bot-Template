const { Collection } = require('discord.js');
const path = require('path');
const Bot = require('./Bot');
const Event = require('../base/Event');


class EventManager {

	/**
     * Creates a new CommandManager
     * @param {Bot} client Discord client
     */
	constructor(client) {
		/**
         * The client that instantiated this CommandManager
         * @type {Bot}
         */
		this.client = client;

		/**
         * The cache of commands
         * @type {Collection<string, Event>}
         */
		this.cache = new Collection();
	}

	get directory() {
		return `${this.client.utils.directory}/Events/**/*.js`;
	}

	async load() {
		const eventFiles = await this.client.utils.loadFiles(this.directory);

		this.client.logger.log('Events', `Loading a total of ${eventFiles.length} events.`);

		for (const filePath of eventFiles) {
			delete require.cache[filePath];
			const { name } = path.parse(filePath);

			this.client.logger.log('Events', `Loading Event: ${name}`);

			const File = require(filePath);

			if (!this.client.utils.isClass(File)) throw new TypeError(`Event ${name} doesn't export a class.`);

			const event = new File(this.client, name);

			if (!(event instanceof Event)) throw new TypeError('File is not an instance of Event');


			this.register(event);

			this.client.logger.log('Events', `Loaded Event: ${name}`);
		}
	}

	/**
     *
     * @param {Event} event Event to register
     * @returns {this}
     */
	register(event) {
		if (this.cache.has(event.name)) throw new Error('Event already exists');

		this.cache.set(event.name, event);

		if (!event.active) return this;

		this.client[event.once ? 'once' : 'on'](event.name, (...args) => event.run(...args));

		return this;
	}


}

module.exports = EventManager;

