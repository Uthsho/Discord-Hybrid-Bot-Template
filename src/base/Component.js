const Bot = require('../structures/Bot');

class Component {

	/**
     *
     * @param {Bot} client Client that instantiated this component
     * @param {string} path Path to the component
     * @param {string} name Name of the component
     * @param {'button'|'modal'|'string_select'|'user_select'|'role_select'|'mentionable_select'|'channel_select'|'autocomplete'} type Type of the component
     */
	constructor(client, path, name, type) {
		this.client = client;
		this.name = name;
		this.type = type;
		this.path = path;
	}

	async run() {
		this.client.logger.error(`Command Builder`, `Response for ${this.name} in ${this.path} has not been implemented yet.`);
	}

}

module.exports = Component;
