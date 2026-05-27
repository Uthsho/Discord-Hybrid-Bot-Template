const { Client, Collection } = require('discord.js');
const intents = require('../../data/intents');
const Logger = require('./Logger');
const Util = require('./Util');
// eslint-disable-next-line no-unused-vars
const Command = require('../base/Command');
const CommandManager = require('./CommandManager');
const EventManager = require('./EventManager');
const EmbedManager = require('./EmbedManager');
const DatabaseManager = require('./DatabaseManager');
const CacheManager = require('./CacheManager');
const InteractionManager = require('./InteractionManager');

class Bot extends Client {

	constructor() {
		super({
			intents: intents,
			allowedMentions: { parse: ['users', 'roles'], repliedUser: true }
		});

		this.config = require('../../data/config.json');

		this.colors = require('../../data/colors.json');

		this.emotes = require('../../data/emotes.json');

		this.logger = new Logger(this);

		this.utils = new Util(this);

		this.commands = new CommandManager(this);

		this.events = new EventManager(this);

		this.embeds = new EmbedManager(this);
		/**
		 * @type {DatabaseManager}
		 */
		this.database = this.config.db.active ? new DatabaseManager(this) : null;

		/**
		 * @type {CacheManager}
		 */
		this.cache = this.config.redis.active ? new CacheManager(this) : null;

		this.interactions = new InteractionManager(this);

		this.version = require('../../package.json').version;

		if (this.config.debug) {
			this.on('debug', (message) => this.logger.log('DJS Debug', message));
		}
	}

	async boot() {
		this.logger.log('Bot', 'Loading process initiated...');

		await this.commands.load();

		await this.events.load();

		await this.interactions.load();

		await this.database?.load();

		await this.cache?.load();

		this.logger.log('Bot', 'Loading process complete.');

		this.logger.log('Bot', 'Logging in...');

		await this.login(this.config.token);
	}

}

module.exports = Bot;
