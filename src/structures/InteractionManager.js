const { Collection, MessageComponentInteraction, UserContextMenuCommandInteraction, MessageContextMenuCommandInteraction, ContextMenuCommandInteraction, ApplicationCommandType, Guild, AutocompleteInteraction, ModalSubmitInteraction } = require('discord.js');
const Bot = require('./Bot');
const path = require('path');
const Component = require('../base/Component');
const Context = require('../base/Context');


class InteractionManager {

	/**
     *
     * @param {Bot} client Client that instantiated this manager
     */
	constructor(client) {
		this.client = client;

		/**
         * @type {Collection<string, Component>}
         */
		this.components = new Collection();

		/**
		 * @type {Collection<string, Context>}
		 */
		this.contexts = new Collection();
	}

	get componentsDirectory() {
		return `${this.client.utils.directory}/Components/**/*.js`;
	}

	get contextsDirectory() {
		return `${this.client.utils.directory}/Contexts/**/*.js`;
	}

	async load() {
		await this.loadComponents();
		await this.loadContexts();
	}

	async loadContexts() {
		this.client.logger.log('Interaction Manager', 'Loading contexts...');

		const files = await this.client.utils.loadFiles(this.contextsDirectory);

		this.client.logger.log('Interaction Manager', `Found ${files.length} contexts.`);

		for (const file of files) {
			delete require.cache[file];

			const { name } = path.parse(file);

			this.client.logger.log('Interaction Manager', `Loading context ${name}.`);

			const File = require(file);

			if (!this.client.utils.isClass(File)) {
				throw new TypeError(`Context ${name} doesn't export a class.`);
			}

			const context = new File(this.client, name, file);

			if (!(context instanceof Context)) {
				throw new TypeError(`Context ${name} doesn't belong in the Context class.`);
			}

			await context.validate();

			this.contexts.set(context.name, context);

			this.client.logger.log('Interaction Manager', `Loaded context ${name}.`);
		}

		this.client.logger.log('Interaction Manager', 'Loaded contexts.');
	}

	async loadComponents() {
		this.client.logger.log('Interaction Manager', 'Loading components...');

		const files = await this.client.utils.loadFiles(this.componentsDirectory);

		this.client.logger.log('Interaction Manager', `Found ${files.length} components.`);

		for (const file of files) {
			delete require.cache[file];

			const { name } = path.parse(file);

			this.client.logger.log('Interaction Manager', `Loading component ${name}.`);

			const File = require(file);

			if (!this.client.utils.isClass(File)) {
				throw new TypeError(`Component ${name} doesn't export a class.`);
			}

			const component = new File(this.client, file);

			if (!(component instanceof Component)) {
				throw new TypeError(`Component ${name} doesn't belong in the Component class.`);
			}

			if (!component.name) {
				throw new Error(`Component ${path} doesn't have a name.`);
			}

			this.components.set(component.name, component);

			this.client.logger.log('Interaction Manager', `Loaded component ${name}.`);
		}

		this.client.logger.log('Interaction Manager', 'Loaded components.');
	}

	/**
     *
     * @param {MessageComponentInteraction|AutocompleteInteraction|ModalSubmitInteraction} interaction Interaction to handle
     */
	async handleComponentInteraction(interaction) {
		if (!interaction.isMessageComponent() && !interaction.isAutocomplete() && !interaction.isModalSubmit()) return;

		const component = this.components.get(interaction.customId || interaction.commandName);

		if (!component) return;

		if (component.type === 'button' && !interaction.isButton()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a button but the interaction is not a button.`);
			return;
		}

		if (component.type === 'string_select' && !interaction.isStringSelectMenu()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a string select menu but the interaction is not a string select menu.`);
			return;
		}

		if (component.type === 'user_select' && !interaction.isUserSelectMenu()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a user select menu but the interaction is not a user select menu.`);
			return;
		}

		if (component.type === 'role_select' && !interaction.isRoleSelectMenu()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a role select menu but the interaction is not a role select menu.`);
			return;
		}

		if (component.type === 'mentionable_select' && !interaction.isMentionableSelectMenu()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a mentionable select menu but the interaction is not a mentionable select menu.`);
			return;
		}

		if (component.type === 'channel_select' && !interaction.isChannelSelectMenu()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a channel select menu but the interaction is not a channel select menu.`);
			return;
		}

		if (component.type === 'modal' && !interaction.isModalSubmit()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is a modal but the interaction is not a modal.`);
			return;
		}

		if (component.type === 'autocomplete' && !interaction.isAutocomplete()) {
			this.client.logger.error('Interaction Manager', `Component ${component.name} is an autocomplete but the interaction is not an autocomplete.`);
			return;
		}

		try {
			await component.run(interaction);
		} catch (error) {
			this.client.logger.error('Interaction Manager', `Error while running component ${component.name}.`);
			console.error(error);
		}
	}

	/**
	 *
	 * @param {ContextMenuCommandInteraction} interaction Interaction to handle
	 */
	async handleContextInteraction(interaction) {
		if (!interaction.isContextMenuCommand()) return;

		const context = this.contexts.get(interaction.commandName);

		if (!context) return;

		if (context.type === 'user' && !interaction.isUserContextMenuCommand()) {
			this.client.logger.error('Interaction Manager', `Context ${context.name} is a user context but the interaction is not a user context.`);
			return;
		}

		if (context.type === 'message' && !interaction.isMessageContextMenuCommand()) {
			this.client.logger.error('Interaction Manager', `Context ${context.name} is a message context but the interaction is not a message context.`);
			return;
		}

		const admin = this.client.config.admins.includes(interaction.user.id);
		const developer = this.client.config.developers.includes(interaction.user.id);

		if (context.developer && !developer) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		if (context.admin && !admin) {
			await interaction.reply({
				ephemeral: true,
				embeds: [
					this.client.embeds.error('You do not have permission to run this command.')
				]
			});
			return;
		}

		try {
			await context.run(interaction);
		} catch (error) {
			this.client.logger.error('Interaction Manager', `Error while running context ${context.name}.`);
			console.error(error);
		}
	}

	async checkContextMenu() {
		const fetched = await this.client.application.commands.fetch()
			.then(cache => [...cache.values()].filter(cmd => [ApplicationCommandType.User, ApplicationCommandType.Message].includes(cmd.type)));

		const menus = this.contexts.filter(cmd => cmd.active && !cmd.private).map(context => context.generateContext().toJSON());

		let updateRequired = false;

		for (const context of fetched) {
			const menu = menus.find(cmd => cmd.name === context.name);

			if (!menu) {
				updateRequired = true;
				break;
			}

			const equal = context.equals(menu, true);

			if (!equal) {
				updateRequired = true;
				break;
			}
		}

		const uploadRequired = menus.some(menu => !fetched.find(cmd => cmd.name === menu.name));

		if (!updateRequired && !uploadRequired) {
			this.client.logger.log('Interaction Manager', 'No changes detected in context menus.');
			return {
				update: false,
				menus
			};
		}

		this.client.logger.log('Interaction Manager', 'Detected changes in context menus. Requesting update...');

		return {
			update: true,
			menus
		};
	}

	/**
	 *
	 * @param {Guild} guild Guild to check private context menus for
	 * @param {boolean} all Whether to check all private context menus
	 * @param {boolean} allowed Whether to allow certain private context menus
	 */
	async checkPrivateContext(guild, all, allowed) {
		this.client.logger.log('Interaction Manager', 'Checking private context menus...');

		let contextCache = this.contexts.filter(cmd => cmd.active && cmd.private).map(context => context.generateContext().toJSON());

		const fetched = await guild.commands.fetch()
			.then(cache => [...cache.values()].filter(cmd => [ApplicationCommandType.User, ApplicationCommandType.Message].includes(cmd.type)));

		let updateRequired = false;

		for (const context of fetched) {
			const menu = contextCache.find(cmd => cmd.name === context.name);

			if (!menu) {
				updateRequired = true;
				break;
			}

			if (!all && !allowed.includes(menu.name)) {
				updateRequired = true;
				break;
			}

			const equal = context.equals(menu, true);

			if (!equal) {
				updateRequired = true;
				break;
			}
		}

		const uploadRequired = contextCache.some(menu => !fetched.find(cmd => cmd.name === menu.name));

		if (!all) {
			contextCache = contextCache.filter(menu => allowed.includes(menu.name));
		}

		if (!updateRequired && !uploadRequired) {
			this.client.logger.log('Interaction Manager', 'No changes detected in private context menus.');
			return {
				update: false,
				menus: contextCache
			};
		}

		this.client.logger.log('Interaction Manager', 'Detected changes in private context menus. Requesting update...');

		return {
			update: true,
			menus: contextCache
		};
	}

}

module.exports = InteractionManager;
