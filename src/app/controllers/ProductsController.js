import * as Yup from 'yup';
import Product from '../models/Products.js';

class ProductsController {
	async store(req, res) {
		const schema = Yup.object({
			name: Yup.string().required(),
			price: Yup.number().required(),
			category_id: Yup.number().required(),
			offer: Yup.boolean(),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { name, price, category_id, offer } = req.body;
			const { filename } = req.file; // Aqui você pode acessar o arquivo enviado, se necessário

			const newProduct = await Product.create({
				name,
				price,
				category_id,
				offer,
				path: filename, // Corrigido: usando 'path' em vez de 'image'
			});

			return res.status(201).json(newProduct);
		} catch (error) {
			console.error('Erro ao criar produto:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async update(req, res) {
		const schema = Yup.object({
			name: Yup.string(),
			price: Yup.number(),
			category_id: Yup.number(),
			offer: Yup.boolean(),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { name, price, category_id, offer } = req.body;
			const { id } = req.params;

			let path;
			if (req.file) {
				const { filename } = req.file; // Aqui você pode acessar o arquivo enviado, se necessário
				path = filename;
			}

			const updatedProduct = await Product.update(
				{
					name,
					price,
					category_id,
					offer,
					path, // Corrigido: usando 'path' em vez de 'image'
				},
				{
					where: { id },
				},
			);

			return res.status(200).json(updatedProduct);
		} catch (error) {
			console.error('Erro ao atualizar produto:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async index(_req, res) {
		try {
			const products = await Product.findAll({
				include: [
					{
						association: 'category',
						attributes: ['id', 'name'],
					},
				],
				order: [['created_at', 'DESC']],
			});

			console.log(_req.userId);

			return res.status(200).json(products);
		} catch (error) {
			console.error('Erro ao buscar produtos:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}
}

export default new ProductsController();
