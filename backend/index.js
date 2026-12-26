import "dotenv/config";
import app from "./src/app.js";
import dbConnect from "./src/db/db.js";

const port = Number(process.env.PORT) || 3000;

dbConnect().then(() => {
    app.listen(port, "0.0.0.0", () => {
        console.log(`Server started on port http://127.0.0.1:${port}`);
    });
});