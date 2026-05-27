/* eslint-disable valid-jsdoc */
const { ChatInputCommandInteraction, Message, Collection } = require('discord.js');
const Bot = require('../structures/Bot');
const MessageOptionResponse = require('./MessageOptionResponse');
const Command = require('./Command');
const { Model } = require('sequelize');

class CommandResponse {

	/**
     *
     * @param {Bot} client Client that instantiated this command
     * @param {ChatInputCommandInteraction} interaction Interaction that triggered this command
     * @param {Command} command Command that was triggered
	 * @param {Model<any, any>} config Command config
     * @param {Message} message Message that triggered this command
     * @param {Collection} options Message options for the command
	 * @param {string} subCommandGroupName Sub command group name
	 * @param {string} subCommandName Sub command name
     */
	constructor(client, interaction, command, config, message, options, subCommandGroupName, subCommandName) {
		this.client = client;

		this.interaction = interaction;

		this.message = message;

		this.command = command;

		this.config = config;

		this.options = interaction?.options || new MessageOptionResponse(client, this, message, options, subCommandGroupName, subCommandName);
	}

	get type() {
		return this.interaction ? 'interaction' : 'message';
	}

	get channel() {
		return this.interaction?.channel ?? this.message?.channel;
	}

	get guild() {
		return this.interaction?.guild ?? this.message?.guild;
	}

	get member() {
		return this.interaction?.member ?? this.message?.member;
	}

	get user() {
		return this.interaction?.user ?? this.message?.author;
	}

	get author() {
		return this.interaction?.user ?? this.message?.author;
	}

	get createdAt() {
		return this.interaction?.createdAt ?? this.message?.createdAt;
	}

	get createdTimestamp() {
		return this.interaction?.createdTimestamp ?? this.message?.createdTimestamp;
	}

	get id() {
		return this.message?.id;
	}

	get url() {
		return this.message?.url;
	}

	get content() {
		return this.message?.content;
	}

	get attachments() {
		return this.message?.attachments;
	}

	get embeds() {
		return this.message?.embeds;
	}

	get reactions() {
		return this.message?.reactions;
	}

	get mentions() {
		return this.message?.mentions;
	}

	get flags() {
		return this.message?.flags;
	}

	get reference() {
		return this.message?.reference;
	}

	get components() {
		return this.message?.components;
	}

	get stickers() {
		return this.message?.stickers;
	}

	get interactionId() {
		return this.interaction?.id;
	}

	get commandId() {
		return this.interaction?.commandId;
	}

	get commandName() {
		return this.interaction?.commandName;
	}

	/**
	 * Reply to the interaction or message.
	 * @param {import('discord.js').InteractionReplyOptions|import('discord.js').MessageReplyOptions} option Interaction or message option to reply.
	 * @returns {Message}
	 */
	async reply(option) {
		return this.interaction?.reply({
			fetchReply: true,
			...option
		}) ?? this.message?.reply(option);
	}

	/**
	 * Send a message to the interaction or message channel.
	 * @param {import('discord.js').InteractionReplyOptions|import('discord.js').MessageCreateOptions} options Message payload to send.
	 * @returns {Message}
	 */
	async send(options) {
		return this.interaction?.reply({
			fetchReply: true,
			...options
		}) ?? this.message?.channel?.send(options);
	}

	/**
	 *
	 * @param {import('discord.js').InteractionReplyOptions} option Interaction option to follow up
	 */
	async followUp(option) {
		return this.interaction?.followUp(option);
	}

	/**
	 *
	 * @param {import('discord.js').InteractionEditReplyOptions} option Inmteraction option to edit
	 */
	async editReply(option) {
		return this.interaction?.editReply(option);
	}

	/**
	 *
	 * @param {import('discord.js').MessageResolvable | "@original"} message Message to delete
	 */
	async deleteReply(message) {
		return this.interaction?.deleteReply(message);
	}
	/**
	 *
	 * @param {import('discord.js').Snowflake | "@original"} message Message to fetch
	 */
	async fetchReply(message) {
		return this.interaction?.fetchReply(message);
	}

	/**
	 *
	 * @param {import('discord.js').InteractionDeferReplyOptions} options Interaction defer reply options
	 */
	async deferReply(options) {
		return this.interaction?.deferReply(options);
	}


}

module.exports = CommandResponse;

