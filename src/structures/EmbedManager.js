// eslint-disable-next-line no-unused-vars
const Embed = require('../base/Embed');
const Bot = require('../structures/Bot');

class EmbedManager {

	/**
     *
     * @param {Bot} client Client
     */
	constructor(client) {
		this.client = client;
	}

	default() {
		return new Embed()
			.setColor(this.client.colors.default);
	}

	/**
	 *
	 * @param {string} text Error message to display
	 * @returns {Embed}
	 */
	error(text) {
		const embed = new Embed()
			.setColor(this.client.colors.fail);

		if (text) embed.setDescription(text);

		return embed;
	}

	success(text) {
		const embed = new Embed()
			.setColor(this.client.colors.default);

		if (text) embed.setDescription(text);

		return embed;
	}

}

module.exports = EmbedManager;
