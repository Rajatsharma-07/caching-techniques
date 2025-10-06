// server.js

import express from "express";
import quorumCacheRouter from "./quorumCacheRouter.js";
import fs from "fs";

const app = express();

app.use(express.json());

app.use("/quorum", quorumCacheRouter);

app.get("/status", (req, res) => {
    res.json({ status: "OK", message: "Quorum cache module is loaded." });
});


const PORT = 8000;
app.listen(PORT, () => console.log(`Cache system running on port ${PORT} 🚀`));