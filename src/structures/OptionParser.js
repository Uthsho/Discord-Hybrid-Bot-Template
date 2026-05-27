const { Attachment } = require('discord.js');
const Bot = require('./Bot');
const CommandManager = require('./CommandManager');

class OptionParser {

	/**
     *
     * @param {Bot} client Client instance of the bot
     * @param {CommandManager} manager Command manager instance of the bot
     */
	constructor(client, manager) {
		this.client = client;
		this.manager = manager;
	}

	/**
     *
     * @param {string} value Value of the option
     * @returns {boolean|null}
     */
	getBoolean(value) {
		return ['true', 'false'].includes(value.toLowerCase()) ? value.toLowerCase() === 'true' : null;
	}

	/**
     *
     * @param {string} value Value of the option
     */
	async getChannel(value) {
		return this.client.utils.resolveChannel(value);
	}

	/**
     *
     * @param {string} value Value of the option
     */
	async getRole(value) {
		return this.client.utils.resolveRole(value);
	}

	/**
     *
     * @param {string} value Value of the option
     */
	async getMember(value) {
		return this.client.utils.resolveMember(value, this.client.guild);
	}

	/**
     *
     * @param {string} value Value of the option
     */
	async getUser(value) {
		return this.client.utils.resolveUser(value);
	}

	/**
     *
     * @param {string} value Value of the option
     */
	async getMentionable(value) {
		return this.client.utils.resolveChannel(value) || this.client.utils.resolveRole(value) || this.client.utils.resolveMember(value, this.client.guild) || this.client.utils.resolveUser(value);
	}

}

module.exports = OptionParser;
