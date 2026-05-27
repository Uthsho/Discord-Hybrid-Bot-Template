const { ContextMenuCommandBuilder, ApplicationCommandType, PermissionFlagsBits } = require('discord.js');
const Bot = require('../structures/Bot');

class Context {

	/**
     *
     * @param {Bot} client Client that instantiated this component
     * @param {string} path Path to the component
     * @param {Options} options Options for the context
     */
	constructor(client, path, options) {
		this.client = client;
		this.name = options.name;
		this.type = options.type;
		this.path = path;
		this.dm = options.dm !== false;
		this.permissions = options.permissions || [];
		this.active = options.active !== false;
		this.admin = options.admin || false;
		this.developer = options.developer || false;
		this.private = options.private || false;
	}

	async run(interaction) {
		this.client.logger.error(`Command Builder`, `Response for ${this.name} in ${this.path} has not been implemented yet.`);

		interaction.reply({
			content: `This command has not been implemented yet. Please contact the developer.`,
			ephemeral: true
		});
	}

	generateContext() {
		const context = new ContextMenuCommandBuilder()
			.setName(this.name)
			.setType(this.type === 'user' ? ApplicationCommandType.User : ApplicationCommandType.Message);

		if (this.permissions.length) {
			context.setDefaultMemberPermissions(PermissionFlagsBits[this.permissions[0]]);
		}

		if (!this.dm) {
			context.setDMPermission(false);
		}

		return context;
	}

	validate() {
		let invalid = false;

		if (!this.name) {
			this.client.logger.error('Context Builder', `Context in ${this.path} does not have a name.`);
			invalid = true;
		}

		if (!this.type) {
			this.client.logger.error('Context Builder', `Context ${this.name} in ${this.path} does not have a type.`);
			invalid = true;
		}

		if (this.permissions.length && !this.permissions[0]) {
			this.client.logger.error('Context Builder', `Context ${this.name} in ${this.path} has an invalid permission.`);
			invalid = true;
		}

		if (this.private && this.type === 'user') {
			this.client.logger.error('Context Builder', `Context ${this.name} in ${this.path} is private but is a user context.`);
			invalid = true;
		}

		if (invalid) {
			this.client.logger.crash('Context Builder', `Context ${this.name} in ${this.path} is invalid.`);
		}
	}

}

/**
 * @typedef Options
 * @property {string} name Name of the context
 * @property {'user'|'message'} type Type of the context
 * @property {boolean} [dm] Whether the context should be available in DMs
 * @property {import('discord.js').PermissionResolvable[]} [permissions] Permissions required to use the context menu
 * @property {boolean} [active] Whether the context menu is active
 * @property {boolean} [admin] Whether the context menu is admin-only
 * @property {boolean} [developer] Whether the context menu is developer-only
 * @property {boolean} [private] Whether the context menu is private
 */


module.exports = Context;
