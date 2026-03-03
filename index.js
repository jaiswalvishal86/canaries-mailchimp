import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
    origin: "https://www.thecanariesinthecoalmine.com"
}));

const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY;
const MAILCHIMP_AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID;
const MAILCHIMP_SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX;
const PORT = process.env.PORT || 3000;

app.post("/subscribe", async (req, res) => {
    const { email, firstName } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            error: "Email is required"
        });
    }

    // Mailchimp requires lowercase for hashing
    const subscriberHash = crypto
        .createHash("md5")
        .update(email.toLowerCase())
        .digest("hex");

    const url = `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_AUDIENCE_ID}/members/${subscriberHash}`;

    const data = {
        email_address: email,
        status_if_new: "subscribed",
        status: "subscribed",
        merge_fields: {
            FNAME: firstName || ""
        }
    };

    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Basic ${Buffer.from(
                    `anystring:${MAILCHIMP_API_KEY}`
                ).toString("base64")}`
            },
            body: JSON.stringify(data)
        });

        const json = await response.json();

        if (!response.ok) {
            return res.status(400).json({
                success: false,
                error: json.detail
            });
        }

        return res.json({
            success: true,
            message: "Subscribed successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Server error"
        });
    }
});

app.listen(PORT, () =>
    console.log(`Server running on port ${PORT}`)
);