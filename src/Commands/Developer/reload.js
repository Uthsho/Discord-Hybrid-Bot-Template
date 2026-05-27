const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');

module.exports = class ReloadCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'reload',
			description: 'This command allows you to reload command.',
			category: 'Developer',
			developer: true
		});

		this.addStringOption(option => option
			.setName('command')
			.setDescription('The command to reload')
			.setRequired(true)
		);
	}

	/**
     *
     * @param {CommandResponse} response The response of the command
     */
	async run(response) {
		const commandName = response.options.getString('command').toLowerCase();

		const command = this.client.commands.fetch(commandName) || this.client.commands.cache.find(cmd => cmd.aliases.includes(commandName));

		if (!command) {
			await response.reply({
				embeds: [this.client.embeds.error('Command not found.')]
			});
			return;
		}

		try {
			await this.client.commands.cache.delete(commandName);
			await this.client.commands.generateCommand(command.path);
		} catch (error) {
			this.client.logger.error(`Command Reload`, `Error occured while reloading command ${commandName}`);

			console.log(error);

			await response.reply({
				embeds: [this.client.embeds.error(`Error occured while reloading command ${commandName}`)]
			});

			return;
		}

		await response.reply({
			embeds: [this.client.embeds.success(`Command ${commandName} has been reloaded.`)]
		});
	}

};
