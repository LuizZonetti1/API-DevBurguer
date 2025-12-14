import * as Yup from 'yup';
import Product from '../models/Products.js';
import Category from '../models/Category.js';
import Order from '../schemas/Order.js';

class OrdersController {
	async store(req, res) {
		const schema = Yup.object().shape({
			products: Yup.array()
				.required()
				.of(
					Yup.object().shape({
						id: Yup.number().required(),
						quantity: Yup.number().required(),
					}),
				),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { userId, userName } = req;
			const { products } = req.body;

			const productIds = products.map((product) => product.id);

			const findedProducts = await Product.findAll({
				where: {
					id: productIds,
				},
				include: {
					model: Category,
					as: 'category',
					attributes: ['name'],
				},
			});

			const mapedProducts = findedProducts.map((product) => {
				const quantity = products.find((p) => p.id === product.id).quantity;
				const newProduct = {
					id: product.id,
					name: product.name,
					price: product.price,
					url: product.path,
					category: product.category.name,
					quantity,
				};
				return newProduct;
			});

			const order = {
				user: {
					id: userId,
					name: userName,
				},
				products: mapedProducts,
				status: 'Pedido realizado',
			};

			const newOrder = await Order.create(order);

			return res.status(201).json(newOrder);
		} catch (error) {
			console.error('Erro ao criar pedido:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async update(req, res) {
		const schema = Yup.object({
			status: Yup.string().required(),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false, strict: true });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { status } = req.body;
			const { id } = req.params;

			await Order.updateOne({ _id: id }, { status });

			return res.status(200).json({ message: 'Status do pedido atualizado com sucesso' });
		} catch (error) {
			console.error('Erro ao atualizar pedido:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async index(_req, res) {
		try {
			const orders = await Order.find();
			return res.status(200).json(orders);
		} catch (error) {
			console.error('Erro ao buscar pedidos:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}
}

export default new OrdersController();
