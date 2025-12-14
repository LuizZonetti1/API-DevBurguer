import * as Yup from 'yup';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import authConfig from '../../config/auth.js';

class SessionsController {
	async store(req, res) {
		// Lógica para autenticar o usuário e criar uma sessão
		const schema = Yup.object({
			email: Yup.string().email().required(),
			password: Yup.string().required(),
		});
		const isValid = await schema.isValid(req.body, { strict: true });

		const emailOrPassword = () => {
			return res.status(400).json({ error: 'Email or password is invalid' });
		};

		if (!isValid) {
			emailOrPassword();
		}

		const { email, password } = req.body;

		const existingUser = await User.findOne({
			where: {
				email: req.body.email,
			},
		});
		if (!existingUser) {
			emailOrPassword();
		}
		const isPasswordValid = await bcrypt.compare(
			password,
			existingUser.password_hash,
		);
		if (!isPasswordValid) {
			emailOrPassword();
		}

		const token = jwt.sign(
			{
				id: existingUser.id,
				admin: existingUser.admin,
				name: existingUser.name,
			},
			authConfig.secret,
			{ expiresIn: authConfig.expiresIn },
		);

		return res.status(200).json({
			id: existingUser.id,
			name: existingUser.name,
			email: existingUser.email,
			admin: existingUser.admin,
			token,
		});
	}
}

export default new SessionsController();
