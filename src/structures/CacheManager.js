const { createClient } = require('redis');
const Bot = require('./Bot');

class CacheManager {

	/**
     *
     * @param {Bot} client Client that instantiated this manager
     */
	constructor(client) {
		this.client = client;

		this.redis = createClient(this.client.config.redis);

		this.redis.on('error', (error) => {
			this.client.logger.error('Redis', `An error occured with the Redis client`);
			console.error(error);
		});
	}

	async load() {
		if (!this.client.config.redis.active) {
			this.client.logger.log('Redis', 'Redis is not active. Skipping Redis.');
			return;
		}
		await this.connect();
	}

	async connect() {
		this.client.logger.log('Redis', 'Connecting to the Redis server...');

		try {
			await this.redis.connect();
			this.client.logger.log('Redis', 'Connected to the Redis server.');
		} catch (error) {
			this.client.logger.crash('Redis', 'Unable to connect to the Redis server', error);
		}
	}

}

module.exports = CacheManager;
