import "dotenv/config";
import app from "./src/app.js";
import dbConnect from "./src/db/db.js";

const port = process.env.PORT;

dbConnect().then(() => {
    app.listen(port, () => {
        console.log(`Server started on port http://localhost:${port}`);
    });
});