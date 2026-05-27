const { Collection, Message, ChatInputCommandInteraction, ApplicationCommandType, Guild, ChannelType } = require('discord.js');
const Command = require('../base/Command');
const path = require('path');
const Bot = require('./Bot');
const CommandResponse = require('../base/CommandResponse');
const MessageOptionResponse = require('../base/MessageOptionResponse');
const CommandOption = require('../base/CommandOption');
const OptionParser = require('./OptionParser');

class CommandManager {

	/**
     * Creates a new CommandManager
     * @param {Bot} client Discord client
     */
	constructor(client) {
		/**
         * The client that instantiated this CommandManager
         * @type {Bot}
         */
		this.client = client;

		/**
         * The cache of commands
         * @type {Collection<string, Command>}
         */
		this.cache = new Collection();

		/**
		 * @type {Collection<string, Collection<string, number>>}
		 */
		this.cooldowns = new Collection();

		this.parser = new OptionParser(client, this);
	}

	get directory() {
		return `${this.client.utils.directory}/Commands/**/*.js`;
	}

	/**
     * Registers a command
     * @param {Command} command The command to register
     * @returns {this}
     */
	register(command) {
		if (!(command instanceof Command)) throw new TypeError('Command is not an instance of Command');
		if (this.cache.has(command.name)) throw new Error('Command already exists');

		if (command.aliases.some(alias => this.cache.some(cmd => cmd.aliases.includes(alias)))) {
			throw new Error('Command aliases must be unique');
		}


		this.cache.set(command.name, command);
		return this;
	}

	/**
     * Unregisters a command
     * @param {number} name The ID of the command to unregister
     * @returns {this}
     */
	unregister(name) {
		if (!this.cache.has(name)) throw new Error('Command does not exist');
		this.cache.delete(name);
		return this;
	}

	/**
     * Fetches a command by name
     * @param {string} name The name of the command to fetch
     * @returns {Command}
     */
	fetch(name) {
		return this.cache.get(name);
	}

	/**
     * Loads all commands
     * @returns {this}
     */
	async load() {
		const commandFiles = await this.client.utils.loadFiles(this.directory);

		this.client.logger.log('Command Loader', `Found ${commandFiles.length} commands.`);

		for (const file of commandFiles) {
			await this.generateCommand(file);
		}
		return this;
	}

	/**
     * Generates a command
     * @param {string} commandPath The path of the command to generate
     */
	async generateCommand(commandPath) {
		delete require.cache[commandPath];
		const { name } = path.parse(commandPath);

		this.client.logger.log('Command Loader', `Loading command ${name}`);

		const File = require(commandPath);

		if (!this.client.utils.isClass(File)) throw new TypeError(`Command ${name} doesn't export a class.`);


		const command = new File(this.client, commandPath);

		await command.validate();

		if (this.cache.has(command.name)) throw new Error(`Command ${command.name} already exists.`);

		if (!(command instanceof Command)) throw new TypeError(`Comamnd ${name} doesnt belong in Commands.`);

		this.register(command);

		this.client.logger.log('Command Loader', `Loaded command ${name}`);
	}

	async check() {
		const fetched = await this.client.application.commands.fetch()
			.then(cache => [...cache.values()].filter(cmd => cmd.type === ApplicationCommandType.ChatInput));

		const cache = this.cache.filter(cmd => ['hybrid', 'slash'].includes(cmd.type) && cmd.active && !cmd.private);

		const commands = [];

		for (const command of [...cache.values()]) {
			try {
				commands.push(command.generateSlashCommand().toJSON());
			} catch (err) {
				this.client.logger.error('Slash Commands', `Error generating slash command for ${command.name}`);
				throw err;
			}
		}

		let updateRequired = false;

		for (const command of fetched) {
			const exists = commands.find(cmd => cmd.name === command.name);

			if (!exists) {
				updateRequired = true;
				break;
			}

			const equal = command.equals(exists, true);

			if (!equal) {
				updateRequired = true;
				break;
			}
		}

		const uploadRequired = commands.some(cmd => !fetched.find(data => data.name === cmd.name));

		if (!uploadRequired && !updateRequired) {
			this.client.logger.log('Slash Commands', 'Detected no changes to slash commands.');
			return {
				update: false,
				commands
			};
		}

		this.client.logger.log('Slash Commands', 'Detected Changes to slash commands. Requesting update...');

		return {
			update: true,
			commands
		};
	}

	getPrivateCommands() {
		return this.cache.filter(cmd => ['hybrid', 'slash'].includes(cmd.type) && cmd.active && cmd.private);
	}

	/**
	 *
	 * @param {Guild} guild Guild to check private commands for
	 * @param {boolean} all Whether to check all commmands or certain commands
	 * @param {string[]} allowed Array of commands allowed to be checked
	 */
	async checkPrivateCommands(guild, all, allowed) {
		this.client.logger.log('Slash Commands', `Checking private slash commands for ${guild.name} (${guild.id})...`);

		const fetched = await guild.commands.fetch().then(cache => [...cache.values()].filter(cmd => cmd.type === ApplicationCommandType.ChatInput));

		const cache = this.getPrivateCommands();

		let commands = [];

		for (const command of [...cache.values()]) {
			try {
				commands.push(command.generateSlashCommand().toJSON());
			} catch (err) {
				this.client.logger.error('Slash Commands', `Error generating slash command for ${command.name}`);
				throw err;
			}
		}

		let updateRequired = false;

		for (const command of fetched) {
			const exists = commands.find(cmd => cmd.name === command.name);

			if (!exists) {
				updateRequired = true;
				break;
			}

			if (!all && !allowed.includes(command.name)) {
				updateRequired = true;
				break;
			}

			const equal = command.equals(exists, true);

			if (!equal) {
				updateRequired = true;
				break;
			}
		}

		if (!all) {
			commands = commands.filter(cmd => allowed.includes(cmd.name));
		}

		const uploadRequired = commands.some(cmd => !fetched.find(cmd2 => cmd2.name === cmd.name));

		if (!uploadRequired && !updateRequired) {
			this.client.logger.log('Slash Commands', `Detected no changes to private commands for ${guild.name} (${guild.id}).`);
			return {
				update: false,
				commands
			};
		}

		this.client.logger.log('Slash Commands', `Detected changes to private commands for ${guild.name} (${guild.id}). Requesting update...`);

		return {
			update: true,
			commands
		};
	}

	/**
	 *
	 * @param {ChatInputCommandInteraction} interaction Interaction that the command was ran in
	 */
	// eslint-disable-next-line complexity
	async handleInteractionEvent(interaction) {
		if (!interaction.isCommand()) return;

		this.client.logger.log('Command Interaction Handler',
			[
				`Command: ${interaction.commandName}`,
				`User: ${interaction.user.username} (${interaction.user.id})`,
				`Guild: ${interaction.guild ? `${interaction.guild.name} (${interaction.guild.id})` : 'DM'}`,
				`Channel: ${interaction.channel.name} (${interaction.channel.id})`
			].join('| ')
		);

		const command = this.fetch(interaction.commandName);

		if (!command) return;

		const { guild, user, member } = interaction;

		const admin = this.client.config.admins.includes(interaction.user.id);
		const developer = this.client.config.developers.includes(interaction.user.id);

		const config = guild ? await this.client.database.models.config.fetch(guild.id) : null;

		if (config && !config.active && !['activate'].includes(command.name) && !developer) return;

		// check permissions

		if (!admin && !developer) {
			const commandCooldowns = this.cooldowns.get(command.name) || this.cooldowns.set(command.name, new Collection()).get(command.name);

			const now = Date.now();


			let cooldown = commandCooldowns.get(user.id);

			if (!cooldown && guild) {
				cooldown = commandCooldowns.get(guild.id) || commandCooldowns.get(`${user.id}-${guild.id}`);
			}

			if (cooldown && cooldown > now) {
				const timeLeft = (cooldown - now) / 1000;
				await interaction.reply({
					ephemeral: true,
					embeds: [
						this.client.embeds.error(`${this.client.emotes.fail} Please wait **${timeLeft.toFixed(1)}** more second(s) before reusing the \`${command.name}\` command.`)
					]
				});
				return;
			} else if (command.global && guild) {
				commandCooldowns.set(interaction.guild.id, now + (command.cooldown * 1000));
			} else if (guild) {
				commandCooldowns.set(`${interaction.user.id}-${interaction.guild.id}`, now + (command.cooldown * 1000));
			} else {
				commandCooldowns.set(interaction.user.id, now + (command.cooldown * 1000));
			}

			if (guild) {
				if (!guild.members.me.permissions.has('Administrator')) {
					const botPermissions = interaction.channel.permissionsFor(guild.members.me);
					const missing = botPermissions.missing(command.clientPermissions);

					if (missing.length) {
						await interaction.reply({
							ephemeral: true,
							embeds: [
								this.client.embeds.error(`I am missing the following permissions: \`${missing.map(this.client.utils.formatPerms).join(', ')}\``)
							]
						});
					}
				}

				if (!member.permissions.has('Administrator')) {
					const memberPermissions = interaction.channel.permissionsFor(member);

					const missing = memberPermissions.missing(command.userPermissions);

					if (missing.length) {
						await interaction.reply({
							ephemeral: true,
							embeds: [
								this.client.embeds.error(`You are missing the following permissions: ${missing.map(str => `**${this.client.utils.formatPerms(str)}**`).join(', ')}`)
							]
						});
					}
				}
			}
		}

		if (command.developer && !developer) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		if (command.admin && !admin && !developer) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		if (!command.guild && guild) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('This command cannot be ran in a server.')
				]
			});
			return;
		}

		if (!command.dm && interaction.channel.type === ChannelType.DM) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('This command cannot be ran in DMs.')
				]
			});
			return;
		}

		try {
			command.run(new CommandResponse(this.client, interaction, command, config));
		} catch (err) {
			this.client.logger.error('Command Interaction Handler', `Error running command ${command.name}`);

			console.error(err);
		}
	}

	/**
	 *
	 * @param {Message} message Message that the command was ran in
	 */
	// eslint-disable-next-line complexity
	async handleMessageEvent(message) {
		if (!this.client.config.prefix.length && !this.client.config.MENTION_PREFIX) return;
		if (message.author.bot) return;

		const customPrefix = await this.client.database.handleCustomPrefix(message);

		const prefix = customPrefix || this.client.config.prefix;

		const mentionPrefix = new RegExp(`^<@!?${this.client.user.id}>`);

		if (!message.content.startsWith(prefix) && !(this.client.config.MENTION_PREFIX && mentionPrefix.test(message.content))) return;

		const [cmd, ...args] = message.content.slice(prefix.length).trim().split(/ +/g);

		// eslint-disable-next-line id-length
		const command = this.cache.find(c => c.name === cmd || c.aliases.includes(cmd));

		if (!command) return;

		this.client.logger.log('Command Message Handler', [
			`Command: ${command.name}`,
			`User: ${message.author.username} (${message.author.id})`,
			`Guild: ${message.guild ? `${message.guild.name} (${message.guild.id})` : 'DM'}`,
			`Channel: ${message.channel.name} (${message.channel.id})`
		].join('| '));

		const { guild, member } = message;

		const { user } = member;

		const admin = this.client.config.admins.includes(user.id);
		const developer = this.client.config.developers.includes(user.id);

		const config = guild ? await this.client.database.models.config.fetch(guild.id) : null;

		if (config && !config.active && !['activate'].includes(command.name) && !developer) return;
		// check permissions

		if (!admin && !developer) {
			const commandCooldowns = this.cooldowns.get(command.name) || this.cooldowns.set(command.name, new Collection()).get(command.name);

			const now = Date.now();

			let cooldown = commandCooldowns.get(user.id);

			if (!cooldown && guild) {
				cooldown = commandCooldowns.get(guild.id) || commandCooldowns.get(`${user.id}-${guild.id}`);
			}

			if (cooldown && cooldown > now) {
				const timeLeft = (cooldown - now) / 1000;

				await message.reply({
					embeds: [
						this.client.embeds.error(`${this.client.emotes.fail} Please wait **${timeLeft.toFixed(1)}** more second(s) before reusing the \`${command.name}\` command.`)
					]
				});

				return;
			} else if (command.global && guild) {
				commandCooldowns.set(guild.id, now + (command.cooldown * 1000));
			} else if (guild) {
				commandCooldowns.set(`${user.id}-${guild.id}`, now + (command.cooldown * 1000));
			} else {
				commandCooldowns.set(user.id, now + (command.cooldown * 1000));
			}

			if (guild) {
				if (!guild.members.me.permissions.has('Administrator')) {
					const botPermissions = message.channel.permissionsFor(guild.members.me);
					const missing = botPermissions.missing(command.clientPermissions);

					if (missing.length) {
						await message.reply({
							embeds: [
								this.client.embeds.error(`I am missing the following permissions: \`${missing.map(this.client.utils.formatPerms).join(', ')}\``)
							]
						});
					}
				}

				if (!member.permissions.has('Administrator')) {
					const memberPermissions = message.channel.permissionsFor(member);

					const missing = memberPermissions.missing(command.userPermissions);

					if (missing.length) {
						await message.reply({
							embeds: [
								this.client.embeds.error(`You are missing the following permissions: ${missing.map(str => `**${this.client.utils.formatPerms(str)}**`).join(', ')}`)
							]
						});
					}
				}
			}
		}

		if (command.developer && !developer) {
			await message.reply({
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		if (command.admin && !admin && !developer) {
			await message.reply({
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		if (!command.guild && guild) {
			await message.reply({
				embeds: [
					this.client.embeds.error('This command cannot be ran in a server.')
				]
			});
			return;
		}

		if (!command.dm && message.channel.type === ChannelType.DM) {
			await message.reply({
				embeds: [
					this.client.embeds.error('This command cannot be ran in DMs.')
				]
			});
			return;
		}

		const options = new Collection();
		let data = command.options;


		let subCommandGroupName = null, subCommandName = null;

		const firstValue = (args[0] || '').toLowerCase();
		const secondValue = (args[1] || '').toLowerCase();

		let failed;
		let type = '';

		if (command.options.some(option => option.type === 'subCommandGroup')) {
			type = 'group';
			const group = command.options.find(option => option.type === 'subCommandGroup' && option.name.toLowerCase() === firstValue);

			if (group) {
				subCommandGroupName = group.name;

				const subCommand = group.options.find(option => option.type === 'subCommand' && option.name.toLowerCase() === secondValue);

				if (subCommand) {
					subCommandName = subCommand.name;

					data = subCommand.options;

					args.splice(0, 2);
				} else {
					failed = 'noSubCommand';
				}
			} else {
				failed = 'noGroup';
			}
		} else if (command.options.some(option => option.type === 'subCommand')) {
			type = 'sub';
			const subCommand = command.options.find(option => option.type === 'subCommand' && option.name.toLowerCase() === firstValue);

			if (subCommand) {
				subCommandName = subCommand.name;

				data = subCommand.options;

				args.shift();
			} else {
				failed = 'noSubCommand';
			}
		}

		if (failed) {
			let text = type === 'sub' ? `No subcommand ${firstValue.length ? `found for\`${firstValue}\`` : 'specified'}` : ``;

			if (type === 'group') {
				text = failed === 'noGroup' ? `No sub command group ${firstValue.length ? `found for\`${firstValue}\`` : 'specified'}` : text;
				text = failed === 'noSubCommand' ? `No subcommand ${secondValue.length ? `found for\`${secondValue}\`` : 'specified'}` : text;
			}

			await message.reply({
				embeds: [
					this.client.embeds.error(`Failed to run command. ${text}`)
				]
			});
		}


		let requiredError = null;
		for (let index = 0; index < data.length; index++) {
			const arg = args.shift();
			const option = data[index];

			if (!arg) {
				if (option.required) {
					requiredError = option;
					break;
				}
				break;
			}

			if (option.type === 'boolean') {
				const value = await this.parser.getBoolean(arg);

				if (value) {
					options.set(option.name, value);
				} else if (option.required) { failed = option; }
			} else if (option.type === 'channel') {
				const value = await this.parser.getChannel(arg);

				if (value) {
					options.set(option.name, value);
				} else { failed = option; }
			} else if (option.type === 'role') {
				const value = await this.parser.getRole(arg);

				if (value) {
					options.set(option.name, value);
				} else { failed = option; }
			} else if (option.type === 'user') {
				const value = await this.parser.getUser(arg);

				if (value) {
					const mem = await this.client.utils.resolveMember(arg, guild);

					if (mem) {
						options.set(`member_${option.name}`, mem);
					}

					options.set(option.name, value);
				} else { failed = option; }
			} else if (option.type === 'mentionable') {
				const value = await this.parser.getMentionable(arg);

				if (value) {
					options.set(option.name, value);
				} else { failed = option; }
			} else if (option.type === 'integer' || option.type === 'number') {
				const value = Number(arg);

				if (!isNaN(value)) {
					options.set(option.name, value);
				} else { failed = option; }
			} else if (option.type === 'string') {
				const value = arg;

				if (value && typeof value === 'string') {
					if (!data[index + 1]) {
						options.set(option.name, `${value}${args.length ? ` ${args.join(' ')}` : ''}`);
					} else {
						options.set(option.name, value);
					}
				} else { failed = option; }
			}

			if (failed) break;
		}

		if (requiredError) {
			await message.reply({
				embeds: [
					this.client.embeds.error(`Failed to run command. Required option \`${requiredError.name}\` not provided.`)
				]
			});
			return;
		}

		if (failed) {
			await message.reply({
				embeds: [
					this.client.embeds.error(`Failed to run command. Invalid value for option \`${failed.name}\`.\nOption Info:\nName: ${failed.name}\n\nDescription: ${failed.description}`)
				]
			});
			return;
		}


		const response = new CommandResponse(this.client, null, command, config, message, options, subCommandGroupName, subCommandName);


		try {
			command.run(response);
		} catch (err) {
			this.client.logger.error('Command Message Handler', `Error running command ${command.name}`);

			console.error(err);
		}
	}

}

module.exports = CommandManager;
