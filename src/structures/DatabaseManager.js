const { Sequelize } = require('sequelize');
const Bot = require('./Bot');
const path = require('path');
const Model = require('../base/Model');
const { Message } = require('discord.js');

class DatabaseManager {

	/**
     *
     * @param {Bot} client Client that instantiated this manager
     */
	constructor(client) {
		this.client = client;

		this.sequelize = new Sequelize(this.client.config.db.database, this.client.config.db.username, this.client.config.db.password, {
			dialect: this.client.config.db.dialect,
			logging: this.client.config.db.logging === true ? this.log.bind(this) : false
		});

		/**
		 * @type {Object.<string, Model>}
		 */
		this.models = {};
	}

	get redis() {
		return this.client.cache.redis;
	}

	get directory() {
		return `${this.client.utils.directory}/Models/*.js`;
	}

	log(message) {
		this.client.logger.log('Database', message);
	}

	async load() {
		if (!this.client.config.db.active) {
			this.client.logger.log('Database', 'Database is not active. Skipping database.');
			return;
		}
		await this.connect();
		await this.loadModels();
	}

	async connect() {
		this.client.logger.log('Database', 'Connecting to the database...');

		try {
			await this.sequelize.authenticate();
			this.client.logger.log('Database', 'Connection has been established successfully.');
		} catch (error) {
			this.client.logger.crash('Database', 'Unable to connect to the database', error);
		}
	}

	async loadModels() {
		const modelFiles = await this.client.utils.loadFiles(this.directory);

		this.client.logger.log('Database', `Loading a total of ${modelFiles.length} models.`);

		for (const filePath of modelFiles) {
			delete require.cache[filePath];

			const { name } = path.parse(filePath);

			this.client.logger.log('Database', `Loading Model: ${name}`);

			const File = require(filePath);

			if (!this.client.utils.isClass(File)) throw new TypeError(`Model ${name} doesn't export a class.`);

			const model = new File(this.client, this);

			if (!(model instanceof Model)) {
				throw new TypeError('File is not an instance of Model');
			}

			await model.sync();

			this.models[name] = model;

			this.client.logger.log('Database', `Loaded Model: ${name}`);
		}
	}

	/**
	 *
	 * @param {Message} message Message that the command was ran in
	 */
	async handleCustomPrefix(message) {
		// Please configure custom prefix here.
		return null;
	}

}

module.exports = DatabaseManager;
