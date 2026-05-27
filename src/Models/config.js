const { DataTypes } = require('sequelize');
const Model = require('../base/Model');

module.exports = class ConfigModel extends Model {

	constructor(client, manager) {
		super('config', {
			id: {
				type: DataTypes.STRING,
				allowNull: false,
				primaryKey: true
			},
			active: {
				type: DataTypes.BOOLEAN,
				defaultValue: false
			}
		}, client, manager);
	}

	create(id) {
		return this.model.create({
			id
		});
	}

	async get(id) {
		return this.model.findOne({
			where: {
				id
			}
		});
	}

	async update(id, data) {
		return this.model.update(data, {
			where: {
				id
			}
		});
	}

	async delete(id) {
		return this.model.destroy({
			where: {
				id
			}
		});
	}

	async fetch(id) {
		const config = await this.get(id);

		if (!config) {
			return this.create(id);
		}

		return config;
	}

};
