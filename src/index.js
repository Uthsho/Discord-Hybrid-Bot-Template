const Bot = require('./structures/Bot');
const chalk = require('chalk');

const client = new Bot();

client.boot()
	.then(() => {
		client.logger.log('Bot', `Successfully started process!`);
	}).catch(err => {
		client.logger.error('Bot', `Failed to start process!`);
		console.error(err);
	});
