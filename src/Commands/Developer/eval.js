const Command = require('../../base/Command');
const CommandResponse = require('../../base/CommandResponse');
const Sourcebin = require('sourcebin');
const { Type } = require('@anishshobith/deeptype');
const { inspect } = require('util');
const Discord = require('discord.js');

module.exports = class EvalCommand extends Command {

	constructor(client, path) {
		super(client, path, {
			name: 'eval',
			description: 'Evaluates JavaScript code.',
			category: 'Developer',
			developer: true
		});

		this.addStringOption(option => option
			.setName('code')
			.setDescription('The code to evaluate')
			.setRequired(false)
		);
	}

	/**
     *
     * @param {CommandResponse} response Response of the command
     */
	async run(response) {
		const err = null;

		const { client } = this;

		const { guild, channel, user, member } = response;

		let code = response.options.getString('code');

		let msg;

		if (!code) {
			const row = this.client.utils.cancelButton();

			msg = await response.reply({
				content: 'Please provide the code to evaluate.',
				components: [row],
				fetchReply: true
			}).catch(() => {
			});

			if (!msg) return;

			const msgResponse = await this.client.utils.awaitResponse(msg, response.user, row, 60 * 1000).catch(() => {});

			if (!msgResponse) return;

			code = msgResponse.content;
		}

		if (!msg) {
			msg = await response.reply('Evaluating...').catch(() => {});
		}

		if (!msg) return;

		code = code.replace(/[""]/g, '"').replace(/['']/g, "'");

		let evaled;
		const start = process.hrtime();
		const startMS = Date.now();
		try {
			evaled = await eval(code);
		} catch (err2) {
			evaled = err2;
		}

		const timeMS = Math.round(Date.now() - startMS);

		const end = process.hrtime(start);

		let big = false;
		let link = null;

		if (inspect(evaled, { depth: 0 }).length > 999) {
			let output = await Sourcebin.create([{
				name: 'output',
				content: this.clean(inspect(evaled, { depth: 0 })),
				language: 'js'
			}], {
				title: 'Evaluation Output',
				description: 'Outcome of eval command.'
			});
			output = output.short;

			link = `[Click here to view result](${output})`;
			big = true;
		}

		const text = big ? link : `\`\`\`js\n${this.clean(inspect(evaled, { depth: 0 }))}\n\`\`\``;

		const embed = this.client.embeds.default()
			.addField({ name: ':inbox_tray: **INPUT**', value: `\`\`\`js\n${response}\n\`\`\`` })
			.addField({ name: ':outbox_tray: **OUTPUT**', value: text })
			.addField({ name: `:mailbox_with_mail:  **TYPE**`, value: `\`\`\`ts\n${new Type(evaled).is}\n\`\`\`` })
			.addField({ name: `:alarm_clock: **Execution Time:**`, value: `**\`\`\`\nPING: ${timeMS}ms\nTIME TAKEN: ${end[0]}s ${end[1] / 1000000}ms\n\`\`\`**` });

		const row = new Discord.ActionRowBuilder()
			.addComponents(
				new Discord.ButtonBuilder()
					.setStyle(Discord.ButtonStyle.Danger)
					.setLabel('Delete this message')
					.setCustomId('delete_dev_message')
			);

		await msg.edit({ content: null, embeds: [embed], components: [row] }).catch(() => {});
	}

	clean(text) {
		if (typeof text === 'string') {
			text = text
				.replace(/`/g, `\`${String.fromCharCode(8203)}`)
				.replace(/@/g, `@${String.fromCharCode(8203)}`)
				.replace(new RegExp(this.client.token, 'gi'), 'TOK3N');
		}
		return text;
	}

};
