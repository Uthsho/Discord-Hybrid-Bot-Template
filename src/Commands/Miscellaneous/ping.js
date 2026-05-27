const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');

module.exports = class PingCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'ping',
			category: 'Miscellaneous',
			description: `This command is used to check the bot's latency.`,
			clientPermissions: ['SendMessages', 'EmbedLinks'],
			cooldown: 3,
			global: true
		});
	}

	/**
	 *
	 * @param {CommandResponse} response Response from the command.
	 */
	async run(response) {
		const start = Date.now();
		const message = await response.reply({
			content: `Pinging...`
		});

		const now = Date.now();

		const latency = now - start;
		const wsLatency = this.client.ws.ping;

		message.edit({
			content: null,
			embeds: [
				this.client.embeds.default()
					.setTitle('Pong!')
					.setDescription(`🏓 **Latency:** ${latency}ms\n💻 **Websocket Latency:** ${wsLatency}ms`)
			]
		});
	}

};
