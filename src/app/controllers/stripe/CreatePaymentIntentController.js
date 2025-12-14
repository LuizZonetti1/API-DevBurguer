import Stripe from "stripe";
import * as Yup from "yup";
import stripe from "../../../config/stripe.js";

const calculateOrderAmount = (items) => {
    const total = items.reduce((acc, current) => {
        return current.price * current.quantity + acc;
    }, 0);

    return total * 100; // Convertendo para centavos
}

class CreatePaymentIntentController {
    async store(req, res) {
        const schema = Yup.object().shape({
            Products: Yup.array().required().of(
                Yup.object().shape({
                    id: Yup.number().required(),
                    quantity: Yup.number().required(),
                    price: Yup.number().required(),
                }),
            ),
        })

        try {
            schema.validateSync(req.body, { abortEarly: false });
        } catch (error) {
            return res.status(400).json({ error: error.errors });
        }

        const { Products } = req.body;
        
        const amount = calculateOrderAmount(Products);

        const paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: "brl",
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.json({
            clientSecret: paymentIntent.client_secret,

            dpmCheckerLink: `https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=${paymentIntent.id}`,
        })
        
    }
}
export default new CreatePaymentIntentController();
