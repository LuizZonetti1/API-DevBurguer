import Sequelize, { Model } from 'sequelize';

class Category extends Model {
	static init(sequelize) {
		super.init(
			{
				name: Sequelize.STRING,
				path: Sequelize.STRING,
				url: {
					type: Sequelize.VIRTUAL,
					get() {
						return `http://localhost:3001/category-file/${this.path}`;
					},
				},
			},
			{
				sequelize,
				tableName: 'categories',
				timestamps: true, //habilita created_at e updated_at
				underscored: true, //usa snake_case para os nomes dos campos
			},
		);
		return this;
	}

	static associate(models) {
		this.hasMany(models.Product, {
			foreignKey: 'category_id',
			as: 'products',
		});
	}
}

export default Category; //exporta a classe Category
