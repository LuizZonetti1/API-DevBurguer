import 'dotenv/config';
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error(
        '⚠️ STRIPE_SECRET_KEY não configurada. Defina-a no arquivo .env (veja .env.example).',
    );
}

// Instância única do SDK para ser reutilizada nos controllers/serviços
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2024-09-30.acacia',
});

export default stripe;
