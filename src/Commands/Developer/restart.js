const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');

module.exports = class RestartCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'restart',
			description: 'Restarts the bot.',
			category: 'Developer',
			developer: true
		});
	}

	/**
     *
     * @param {CommandResponse} response The response of the command
     */
	async run(response) {
		await response.reply({
			content: 'Restarting...'
		});

		process.exit(1);
	}

};
