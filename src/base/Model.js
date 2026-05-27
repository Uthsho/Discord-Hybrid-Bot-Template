const Bot = require('../structures/Bot');
const DatabaseManager = require('../structures/DatabaseManager');

class Model {

	// eslint-disable-next-line valid-jsdoc
	/**
	 *
	 * @param {string} name Name
	 * @param {import('sequelize').ModelAttributes} attributes Attributes
	 * @param {Bot} client Client
	 * @param {DatabaseManager} manager Manager
	 */
	constructor(name, attributes, client, manager) {
		this.client = client;

		this.manager = manager;

		this.model = this.manager.sequelize.define(this.client.config.db.name.length ? `${this.client.config.db.name}_${name}` : name, attributes);
	}

	async sync() {
		this.client.logger.log('Database', `Syncing model: ${this.model.name}`);

		await this.model.sync();

		this.client.logger.log('Database', `Synced model: ${this.model.name}`);
	}

}

module.exports = Model;
