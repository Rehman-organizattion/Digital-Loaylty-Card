import sgMail from "@sendgrid/mail";
import AppConfig from "../model/appConfigSchema.js";
import fs from "fs";
import path from "path";
import handlebars from "handlebars";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class EmailConfig {
    static send_email = async ({ to, subject, text = "", template_name, template_data = {} }) => {
        try {
            if (!to || !subject) throw new Error("Fields 'to' and 'subject' are required.");

            const config = await AppConfig.findOne({ key: "SENDGRID_API_KEY" });
            const apiKey = config?.value;
            const sender = config?.sender_email;

            if (!apiKey || !sender)
                throw new Error("SendGrid API key or sender email missing in DB.");

            sgMail.setApiKey(apiKey);

            let html = "";
            if (template_name) {
                try {
                    const filePath = path.join(__dirname, "..", "templates", `${template_name}.html`);

                    const source = fs.readFileSync(filePath, "utf8");
                    const compiledTemplate = handlebars.compile(source);
                    html = compiledTemplate(template_data);
                } catch (err) {
                    throw new Error("Failed to render email template.");
                }
            }

            const msg = {
                to,
                from: { email: sender, name: "Digital Loyalty Card" },
                reply_to: { email: sender, name: "Digital Loyalty Card" },
                subject,
                text: text || " ",
                html: html || "<p>No template content.</p>"
            };

            await sgMail.send(msg);
            console.log(` Email sent successfully to ${to}`);

            return true;
        } catch (error) {
            console.error(" Email sending failed:", error.message);

            throw new Error(error.message || "Failed to send email.");
        }
    };
}
