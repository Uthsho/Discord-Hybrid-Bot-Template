const Event = require('../../base/Event');

module.exports = class ReadyEvent extends Event {

	constructor(client, name) {
		super(client, name, {
			once: true
		});
	}

	async run() {
		this.client.logger.log('Bot', `Logged in as ${this.client.user.tag}!`);

		this.client.user.setPresence({
			activities: [
				this.client.config.presence.activity
			],
			status: this.client.config.presence.status
		});

		await this.checkApplicationCommands();
		await this.checkApplicationPrivateCommands();
	}

	async checkApplicationCommands() {
		this.client.logger.log('Bot', 'Checking application commands...');

		const cmdData = await this.client.commands.check();
		const ctxData = await this.client.interactions.checkContextMenu();
		const cmds = cmdData.commands.concat(ctxData.menus);

		if (cmdData.update || ctxData.update) {
			this.client.logger.log('Bot', 'Updating application commands...');

			await this.client.application.commands.set(cmds)
				.then(() => this.client.logger.log('Bot', 'Application commands updated successfully.'))
				.catch((error) => {
					this.client.logger.crash('Bot', 'Error while updating application commands.', error);
				});
		} else {
			this.client.logger.log('Bot', 'No changes detected in application commands.');
		}


		setInterval(() => {
			const commands = [...this.client.commands.cooldowns.values()];

			for (const command of commands) {
				for (const [key, value] of command.entries()) {
					if (value < Date.now()) command.delete(key);
				}
			}
		}, 30000);
	}

	async checkApplicationPrivateCommands() {
		this.client.logger.log('Bot', 'Checking private commands...');

		for (const data of this.client.config.private.servers) {
			const guild = this.client.guilds.cache.get(data.id);

			if (!guild) {
				this.client.logger.error('Bot', `Guild ${data.id} not found.`);
				continue;
			}

			const cmdData = await this.client.commands.checkPrivateCommands(guild, data.all, data.allowed_cmds);
			const ctxData = await this.client.interactions.checkPrivateContext(guild, data.all, data.allowed_context);

			const cmds = cmdData.commands.concat(ctxData.menus);

			if (cmdData.update || ctxData.update) {
				this.client.logger.log('Bot', `Updating private commands for guild ${guild.name}...`);

				await guild.commands.set(cmds)
					.then(() => this.client.logger.log('Bot', `Private commands for guild ${guild.name} updated successfully.`))
					.catch((error) => {
						this.client.logger.error('Bot', `Error while updating private commands for guild ${guild.name}.`);
						console.error(error);
					});
			} else {
				this.client.logger.log('Bot', `No changes detected in private commands for guild ${guild.name}.`);
			}
		}
	}

};
