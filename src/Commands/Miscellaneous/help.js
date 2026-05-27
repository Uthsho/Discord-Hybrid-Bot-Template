const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');

module.exports = class HelpCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'help',
			type: 'hybrid',
			category: 'Miscellaneous',
			description: `This command allows you to get help with the bot.`,
			clientPermissions: ['SendMessages', 'EmbedLinks'],
			cooldown: 3,
			global: true
		});

		this.addStringOption(option => option
			.setName('command')
			.setDescription('The command you want help with.')
			.setRequired(false)
			.setAutocomplete(true)
		);
	}

	/**
	 *
	 * @param {CommandResponse} response Response from the command.
	 */
	async run(response) {
		const command = response.options.getString('command');

		let commands = this.client.commands.cache;
		const developer = this.client.config.developers.includes(response.user.id);
		const admin = this.client.config.admins.includes(response.user.id);

		if (!developer && !admin) {
			commands = commands.filter(cmd => !cmd.developer && !cmd.admin);
		}

		const embed = this.client.embeds.default();
		if (command) {
			// eslint-disable-next-line id-length
			const cmd = commands.get(command.toLowerCase()) || commands.find(c => c.aliases.includes(command.toLowerCase()));

			if (!cmd) {
				embed.setDescription(`Command \`${command}\` not found.`);
			} else {
				embed.setTitle(`Command: ${this.client.utils.capitalise(cmd.name)}`);
				embed.setDescription(
					[`Command Parameters: \`<>\` is strict & \`[]\` is optional`,
						`\n__**Command Information**__`,
						`Category: **${cmd.category}**`,
						`Type: **${cmd.type}**`,
						`Cooldown: ${this.client.utils.formatTime(cmd.cooldown * 1000)}`,
						`Description: **${cmd.description}**`]
						.join('\n')
				);

				const usages = cmd.getUsage();

				if (usages.length) {
					embed.addField({ name: 'Usage', value: usages.join('\n') });
				}

				if (cmd.aliases.length) {
					embed.addField({ name: 'Aliases', value: cmd.aliases.map(str => `\`${str}\``).join(', ') });
				}

				if (cmd.examples.length) {
					// eslint-disable-next-line id-length
					embed.addField({ name: 'Examples', value: cmd.examples.map(str => `\`${str}\``).join('\n') });
				}

				if (cmd.clientPermissions.length) {
					embed.addField({ name: 'Client Permissions', value: cmd.clientPermissions.map(perm => `\`${perm}\``).join(', ') });
				}

				if (cmd.userPermissions.length) {
					embed.addField({ name: 'User Permissions', value: cmd.userPermissions.map(perm => `\`${perm}\``).join(', ') });
				}
			}
		} else {
			embed.setDescription(`Command Parameters: \`<>\` is strict & \`[]\` is optional`);

			const categories = this.client.utils.removeDuplicates(commands.map(cmd => cmd.category));

			for (const category of categories) {
				// eslint-disable-next-line id-length
				const categoryCommands = commands.filter(c => c.category === category);

				embed.addField({ name: `**• ${this.client.utils.capitalise(category)} (${categoryCommands.size})**`,
					value: `${categoryCommands.map(cmd => `\`${cmd.name}\``).join(', ')}` }
				);
			}
		}

		await response.reply({ embeds: [embed] });
	}

};
