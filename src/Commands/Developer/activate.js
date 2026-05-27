const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');

module.exports = class ActivateCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'activate',
			description: 'This command allows you to activate the bot.',
			category: 'Developer',
			developer: true
		});

		this.addStringOption(option => option
			.setName('guild')
			.setDescription('The guild to activate the bot in')
			.setRequired(false)
		);
	}

	/**
     *
     * @param {CommandResponse} response The response of the command
     */
	async run(response) {
		const config = await this.client.database.models.config.fetch(response.options.getString('guild') || response.guild.id);

		const msg = await (response.type === 'interaction' ? response.deferReply() : response.reply('Activating...')).catch(() => {});

		if (!msg) return;

		const embed = this.client.embeds.default();

		if (config.active) {
			embed.setDescription(`The bot is already active in this server.`);
		} else {
			await this.client.database.models.config.update(config.id, {
				active: true
			});

			embed.setDescription(`The bot has been activated in this server.`);
		}

		if (response.type === 'interaction') {
			await response.editReply({
				embeds: [embed]
			}).catch(() => {});
		} else {
			await msg.edit({
				content: null,
				embeds: [embed]
			}).catch(() => {});
		}
	}

};
