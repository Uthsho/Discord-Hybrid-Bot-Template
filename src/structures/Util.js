// eslint-disable-next-line no-unused-vars
const { ButtonBuilder, ActionRowBuilder, Guild, TextChannel, NewsChannel, ThreadChannel, Role, GuildMember, User, VoiceChannel, Message, ButtonStyle } = require('discord.js');
const Bot = require('./Bot');
const { glob } = require('glob');
const path = require('path');


class Util {

	/**
     *
     * @param {Bot} client Client
     */
	constructor(client) {
		this.client = client;
	}

	get directory() {
		return `${path.dirname(require.main.filename)}${path.sep}`;
	}

	loadFiles(directory) {
		return glob(directory, {
			absolute: true
		});
	}

	isClass(input) {
		return typeof input === 'function' &&
        typeof input.prototype === 'object' &&
        input.toString().substring(0, 5) === 'class';
	}

	isEmpty(obj) {
		return Object.keys(obj).length === 0;
	}

	extract(input) {
		// eslint-disable-next-line no-useless-escape
		var elements = input.split(/([^\']\S*|\'.+?\')\s*/),
			matches = [];
		for (const index in elements) {
			if (elements[index].length > 0) {
				if (elements[index].charAt(0) === "'") {
					matches.push(elements[index].substring(1, elements[index].length - 1));
				} else {
					matches.push(elements[index]);
				}
			}
		}
		return matches;
	}

	trimArray(arr, maxLen = 10) {
		if (arr.length > maxLen) {
			const len = arr.length - maxLen;
			arr = arr.slice(0, maxLen);
			arr.push(`${len} more...`);
		}
		return arr;
	}

	formatBytes(bytes) {
		if (bytes === 0) return '0 Bytes';
		const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
		const i = Math.floor(Math.log(bytes) / Math.log(1024));
		return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
	}

	removeDuplicates(arr) {
		return [...new Set(arr)];
	}

	capitalise(string) {
		return string.split(' ').map(str => str.slice(0, 1).toUpperCase() + str.slice(1)).join(' ');
	}

	comparePerms(member, target) {
		return member.roles.highest.position < target.roles.highest.position;
	}

	formatPerms(perm) {
		return perm
			.toLowerCase()
		// eslint-disable-next-line id-length
			.replace(/(^|"|_)(\S)/g, (s) => s.toUpperCase())
			.replace(/_/g, ' ')
			.replace(/Guild/g, 'Server')
			.replace(/Use Vad/g, 'Use Voice Activity');
	}

	formatArray(array, type = 'conjunction') {
		return new Intl.ListFormat('en-GB', { style: 'short', type: type }).format(array);
	}

	nthNumber(number) {
		return `${number}${nth(number)}`;
	}

	formatNumber(number) {
		const nf = new Intl.NumberFormat();
		return nf.format(number);
	}

	makeId(length) {
		var result = '';
		var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		var charactersLength = characters.length;
		for (let i = 0; i < length; i++) {
			result += characters.charAt(Math.floor(Math.random() * charactersLength));
		}
		return result;
	}
	checkBadString(str = '') {
		// eslint-disable-next-line no-useless-escape
		const regex = /^[^a-zA-Z0-9\[\]\(\)\{\}\! +]/;

		return str.match(regex);
	}

	checkBadHoist(str = '') {
		const regex = /[^a-zA-Z0-9]/;

		return (str[0] || '').match(regex);
	}

	convertBytes(bytes) {
		const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

		if (bytes === 0) {
			return 'n/a';
		}

		const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));

		if (i === 0) {
			return `${bytes} ${sizes[i]}`;
		}

		return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
	}
	/**
	 *
	 * @param {string} search Search
	 * @returns {Promise<User>}
	 */
	async resolveUser(search) {
		let user = null;
		if (!search || typeof search !== 'string') return;
		// Try ID search
		if (search.match(/^<@!?(\d+)>$/)) {
			const id = search.match(/^<@!?(\d+)>$/)[1];
			// eslint-disable-next-line no-empty-function
			user = await this.client.users.fetch(id).catch(() => {});
			// eslint-disable-next-line consistent-return
			if (user) return user;
		}
		// Try username search
		if (search.match(/^!?(\w+)#(\d+)$/)) {
			const username = search.match(/^!?(\w+)#(\d+)$/)[0];
			const discriminator = search.match(/^!?(\w+)#(\d+)$/)[1];
			// eslint-disable-next-line id-length
			user = this.client.users.cache.find((u) => u.username === username && u.discriminator === discriminator);
			// eslint-disable-next-line consistent-return
			if (user) return user;
		}
		// eslint-disable-next-line no-empty-function
		user = await this.client.users.fetch(search).catch(() => {});
		// eslint-disable-next-line consistent-return
		return user;
	}

	/**
	 *
	 * @param {string} search Search
	 * @param {Guild} guild Guild
	 * @returns {Promise<GuildMember>}
	 */
	async resolveMember(search, guild) {
		let member = null;
		if (!search || typeof search !== 'string') return null;
		// Try ID search
		if (search.match(/^<@!?(\d+)>$/)) {
			const id = search.match(/^<@!?(\d+)>$/)[1];
			// eslint-disable-next-line no-empty-function
			member = await guild.members.fetch(id).catch(() => {});
			// eslint-disable-next-line consistent-return
			if (member) return member;
		}
		// eslint-disable-next-line no-empty-function
		member = await guild.members.fetch(search).catch(() => {});
		// eslint-disable-next-line consistent-return
		return member;
	}

	/**
	 *
	 * @param {string} search Search
	 * @param {Guild} guild Guild
	 * @returns {Promise<Role>}
	 */
	async resolveRole(search, guild) {
		let role = null;
		if (!search || typeof search !== 'string') return null;
		// Try ID search
		if (search.match(/^<@&!?(\d+)>$/)) {
			const id = search.match(/^<@&!?(\d+)>$/)[1];
			role = guild.roles.cache.get(id);
			// eslint-disable-next-line consistent-return
			if (role) return role;
		}
		// Try name search
		// eslint-disable-next-line id-length
		role = guild.roles.cache.find((r) => search === r.name);
		// eslint-disable-next-line consistent-return
		if (role) return role;
		role = guild.roles.cache.get(search);
		// eslint-disable-next-line id-length
		if (!role) role = guild.roles.cache.find(r => r.name.startsWith(search));
		// eslint-disable-next-line consistent-return
		return role;
	}

	/**
	 *
	 * @param {string} search Search
	 * @param {Guild} guild Guild
	 * @returns {Promise<TextChannel|NewsChannel|ThreadChannel|VoiceChannel>}
	 */
	async resolveChannel(search, guild) {
		let channel = null;
		if (!search || typeof search !== 'string') return;
		// Try ID search
		if (search.match(/^<#?(\d+)>$/)) {
			const id = search.match(/^<#?(\d+)>$/)[1];
			channel = guild.channels.cache.get(id);
			// eslint-disable-next-line consistent-return
			if (channel) return channel;
		}

		channel = await guild.channels.cache.get(search);
		// eslint-disable-next-line consistent-return
		return channel;
	}

	/**
	 *
	 * @param {GuildMember} member Member
	 * @returns {string}
	 */
	getMemberAvatar(member) {
		const { user } = member;
		return member.avatarURL({ format: 'png', dynamic: true }) || user.avatarURL({
			format: 'png',
			dynamic: true
		}) || user.defaultAvatarURL;
	}

	cancelButton() {
		const row = new ActionRowBuilder()
			.addComponents(
				new ButtonBuilder()
					.setLabel('Cancel')
					.setCustomId('cancel')
					.setStyle(ButtonStyle.Danger)
			);
		return row;
	}
	/**
	 *
	 * @param {Message} message Message
	 * @param {User} user User
	 * @param {MessageActionRow} row Row
	 * @param {number} time Time
	 * @returns {Message}
	 */
	async awaitResponse(message, user, row, time) {
		return new Promise((resolve, reject) => {
			row.components = row.components.map(button => button.setDisabled(true));
			const collector = message.channel.createMessageCollector({
				filter: (msg) => msg.author.id === user.id && (msg.content || '').length,
				time: 10 * 60000,
				max: 1
			});

			collector.on('collect', (msg) => {
				resolve(msg);
			});

			collector.on('end', async (_e, reason) => {
				await message.edit({ components: [row] }).catch(() => {
					// .
				});

				if (!interactionCollector.ended) interactionCollector.stop();

				if (reason === 'time') reject();
			});

			const interactionCollector = message.createMessageComponentCollector({
				time,
				max: 1,
				filter: (interaction) => interaction.customId === 'cancel' && interaction.user.id === user.id
			});

			interactionCollector.on('collect', async (interaction) => {
				await interaction.deferUpdate().catch(() => {
					// .
				});

				collector.stop('time');
			});

			interactionCollector.on('end', (_e, reason) => {
				if (reason === 'time') {
					collector.stop('time');
				}
			});
		});
	}

	/**
	 *
	 * @param {Message} message Message
	 * @param {number} timeout Timeout
	 */
	deleteMessage(message, timeout) {
		if (!timeout) {
			if (message.channel) {
				message.delete().catch(() => {
					// .
				});
			}
		} else {
			setTimeout(() => {
				if (message.channel) {
					message.delete().catch(() => {
					// .
					});
				}
			}, timeout);
		}
	}

	formatTime(ms) {
		const time = parseMilliseconds(ms);

		let text = '';

		if (time.days) text += `**${time.days}** day(s) `;

		if (time.hours) text += `**${time.hours}** hour(s) `;

		if (time.minutes) text += `**${time.minutes}** minute(s) `;

		if (time.seconds) text += `**${time.seconds}** second(s)`;

		if (!text.length) text = '**0** seconds';

		return text;
	}

}

// eslint-disable-next-line id-length
function nth(n) {
	// eslint-disable-next-line no-mixed-operators
	return ['st', 'nd', 'rd'][((n + 90) % 100 - 10) % 10 - 1] || 'th';
}

function parseMilliseconds(milliseconds) {
	if (typeof milliseconds !== 'number') {
		throw new TypeError('Expected a number');
	}

	const roundTowardsZero = milliseconds > 0 ? Math.floor : Math.ceil;

	return {
		days: roundTowardsZero(milliseconds / 86400000),
		hours: roundTowardsZero(milliseconds / 3600000) % 24,
		minutes: roundTowardsZero(milliseconds / 60000) % 60,
		seconds: roundTowardsZero(milliseconds / 1000) % 60,
		milliseconds: roundTowardsZero(milliseconds) % 1000,
		microseconds: roundTowardsZero(milliseconds * 1000) % 1000,
		nanoseconds: roundTowardsZero(milliseconds * 1e6) % 1000
	};
}

module.exports = Util;
