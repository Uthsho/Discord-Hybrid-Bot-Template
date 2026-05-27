const { AutocompleteInteraction } = require('discord.js');
const Component = require('../../base/Component');

module.exports = class ExampleAutoComplete extends Component {

	constructor(client, path) {
		super(client, path, 'help', 'autocomplete');
	}

	/**
         *
         * @param {AutocompleteInteraction} interaction AutoComplete interaction
         */
	async run(interaction) {
		const value = interaction.options.getFocused();

		const commands = this.client.commands.cache.map(cmd => cmd.name);
		const aliases = this.client.commands.cache.map(cmd => cmd.aliases).flat();

		const all = commands.concat(aliases);

		let options = [];

		if (value.length) {
			const filtered = all.filter(cmd => cmd.toLowerCase().includes(value) || cmd.toLowerCase().startsWith(value));

			if (filtered.length) {
				options = filtered;
			}
		} else {
			options = commands;
		}

		await interaction.respond(
			options.map(cmd => ({
				name: cmd,
				value: cmd
			})).slice(0, 25)
		);
	}

};
