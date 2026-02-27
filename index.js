import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY;
const MAILCHIMP_AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID;
const MAILCHIMP_SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX;
const PORT = process.env.PORT || 3000;

app.post("/subscribe", async (req, res) => {
    const { email } = req.body;

    const url = `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_AUDIENCE_ID}/members/`;

    const data = {
        email_address: email,
        status: "subscribed",
        merge_fields: {
            FNAME: firstName,
        }
    };

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${Buffer.from(
                `anystring:${MAILCHIMP_API_KEY}`
            ).toString("base64")}`,
        },
        body: JSON.stringify(data),
    });

    const json = await response.json();

    if (response.ok) {
        res.json({ success: true, message: "Subscribed successfully!" });
    } else {
        res.status(400).json({ success: false, error: json.detail });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));