import * as Yup from 'yup';
import Category from '../models/Category.js';

class CategoryController {
	async store(req, res) {
		const schema = Yup.object({
			name: Yup.string().required(),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { name } = req.body;
			const { filename } = req.file;

			const existingCategory = await Category.findOne({
				where: { name },
			});
			if (existingCategory) {
				return res.status(400).json({ error: 'Category already exists!' });
			}

			const newCategory = await Category.create({
				name,
				path: filename,
			});

			return res.status(201).json(newCategory);
		} catch (error) {
			console.error('Erro ao criar categoria:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async update(req, res) {
		const schema = Yup.object({
			name: Yup.string().required(),
		});

		try {
			schema.validateSync(req.body, { abortEarly: false });
		} catch (error) {
			return res
				.status(400)
				.json({ message: 'Erro de validação', errors: error.errors });
		}

		try {
			const { name } = req.body;
			const { id } = req.params;

			let path;
			if (req.file) {
				const { filename } = req.file;
				path = filename;
			}

			const existingCategory = await Category.findOne({
				where: { name },
			});
			if (existingCategory) {
				return res.status(400).json({ error: 'Category already exists!' });
			}

			const newCategory = await Category.update(
				{
					name,
					path,
				},
				{
					where: { id },
				},
			);

			return res.status(201).json(newCategory);
		} catch (error) {
			console.error('Erro ao criar categoria:', error);
			return res.status(500).json({
				error: 'Erro interno do servidor',
				details: error.message,
			});
		}
	}

	async index(_req, res) {
		const categories = await Category.findAll();

		console.log(_req.userId);

		return res.status(200).json(categories);
	}
}

export default new CategoryController();
