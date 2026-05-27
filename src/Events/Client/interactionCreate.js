const { CommandInteraction } = require('discord.js');
const Event = require('../../base/Event');

module.exports = class InteractionCreateEvent extends Event {

	/**
     *
     * @param {CommandInteraction} interaction The interaction object
     */
	async run(interaction) {
		this.client.commands.handleInteractionEvent(interaction);
		this.client.interactions.handleComponentInteraction(interaction);
		this.client.interactions.handleContextInteraction(interaction);
	}

};
