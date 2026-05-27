const { Message } = require('discord.js');
const Event = require('../../base/Event');

module.exports = class InteractionCreateEvent extends Event {

	/**
     *
     * @param {Message} message The message object
     */
	async run(message) {
		this.client.commands.handleMessageEvent(message);
	}

};
