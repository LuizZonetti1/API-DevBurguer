import Sequelize, { Model } from 'sequelize';

class Products extends Model {
	static init(sequelize) {
		super.init(
			{
				name: Sequelize.STRING,
				price: Sequelize.INTEGER,
				path: Sequelize.STRING,
				offer: Sequelize.BOOLEAN,
				category_id: Sequelize.INTEGER,
				url: {
					type: Sequelize.VIRTUAL,
					get() {
						return `http://localhost:3001/product-file/${this.path}`;
					},
				},
			},
			{
				sequelize,
				tableName: 'products',
				timestamps: true, //habilita created_at e updated_at
				underscored: true, //usa snake_case para os nomes dos campos
			},
		);
		return this;
	}

	static associate(models) {
		this.belongsTo(models.Category, {
			foreignKey: 'category_id',
			as: 'category',
		});
	}
}

export default Products; //exporta a classe Products
