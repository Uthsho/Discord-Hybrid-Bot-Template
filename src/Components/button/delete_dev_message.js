const { ButtonInteraction } = require('discord.js');
const Component = require('../../base/Component');

module.exports = class ExampleButton extends Component {

	constructor(client, path) {
		super(client, path, 'delete_dev_message', 'button');
	}

	/**
     *
     * @param {ButtonInteraction} interaction Button interaction
     */
	async run(interaction) {
		await interaction.deferUpdate();

		if (!this.client.config.developers.includes(interaction.user.id)) return;

		await interaction.message.delete().catch(err => {
			this.client.logger.error('Delete Message Button', `Error occured while deleting message`);
			console.log(err);
		});
	}

};
