const { ChatInputCommandInteraction, Message, Attachment, TextChannel, ThreadChannel, NewsChannel, VoiceChannel, GuildMember, Role, User, Collection } = require('discord.js');
const Bot = require('../structures/Bot');
const CommandResponse = require('./CommandResponse');

class MessageOptionResponse {

	/**
     *
     * @param {Bot} client Client that instantiated this command
     * @param {CommandResponse} response Response to the command
     * @param {Message} message Message that triggered this command
	 * @param {Collection} options Message options for the command
	 * @param {string} subCommandGroupName Sub command group name
	 * @param {string} subCommandName Sub command name
     */
	constructor(client, response, message, options, subCommandGroupName, subCommandName) {
		this.client = client;

		this.message = message;

		this.response = response;

		this.command = this.response.command;

		this.data = options;

		this.subCommandGroupName = subCommandGroupName;

		this.subCommandName = subCommandName;
	}

	get(value) {
		return this.data.get(value);
	}

	getSubcommandGroup() {
		return this.subCommandGroupName;
	}

	getSubcommand() {
		return this.subCommandName;
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {TextChannel|ThreadChannel|NewsChannel|VoiceChannel}
	 */
	getChannel(name) {
		return this.data.get(name);
	}

	getBoolean() {
		throw new Error('Method is not available in message.');
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {number}
	 */
	getInteger(name) {
		return this.data.get(name);
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {number}
	 */
	getNumber(name) {
		return this.data.get(name);
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {GuildMember}
	 */
	getMember(name) {
		const data = this.data.get(`member_${name}`);

		// check if data is member

		if (!(data instanceof GuildMember)) {
			this.client.logger.error(`Message Response`, `Data is not a member.`);
			throw new Error('Data is not a member.');
		}

		return data;
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {Role}
	 */
	getRole(name) {
		const data = this.data.get(name);

		if (!(data instanceof Role)) {
			this.client.logger.error(`Message Response`, `Data is not a role.`);
			throw new Error('Data is not a role.');
		}

		return data;
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {User}
	 */
	getUser(name) {
		const data = this.data.get(name);

		if (!(data instanceof User)) {
			this.client.logger.error(`Message Response`, `Data is not a user.`);
			throw new Error('Data is not a user.');
		}

		return data;
	}

	/**
	 *
	 * @param {string} name Name of the option
	 * @returns {string}
	 */
	getString(name) {
		return this.data.get(name);
	}

}

module.exports = MessageOptionResponse;

