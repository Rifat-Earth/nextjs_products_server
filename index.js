import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());

// connect to MongoDB
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

async function run() {
    try {
        const database = client.db("nextjsTaskDB");
        const products = database.collection("products");

        // Get all products
        app.get("/products", async (req, res) => {
            const result = await products.find().toArray();
            res.send(result);
        });

        app.get("/products/:id", async (req, res) => {
            const id = req.params.id;
            try {
                const product = await products.findOne({ _id: new ObjectId(id) });
                if (!product) {
                    return res.status(404).send({ message: "Product not found" });
                }
                res.send(product);
            } catch (error) {
                console.error(error);
                res.status(500).send({ message: "Server error" });
            }
        });

        // Add product
        app.post("/products", async (req, res) => {
            const newProduct = req.body;
            const result = await products.insertOne(newProduct);
            res.send(result);
        });

        console.log("✅ MongoDB connected successfully");
    } catch (error) {
        console.error(error);
    }
}

run().catch(console.dir);

app.get("/", (req, res) => {
    res.send("products server is running ");
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
