import express from "express";
import fs from "fs";

const router = express.Router();

const hotCache = new Map();

const coldCacheFile = "./coldCache.json";

const loadColdCache = () => {
  if (!fs.existsSync(coldCacheFile)) return {};
  try {
    return JSON.parse(fs.readFileSync(coldCacheFile, "utf-8"));
  } catch (e) {
    console.error("Error reading cold cache file:", e);
    return {};
  }
};

const saveColdCache = (data) => {
  fs.writeFileSync(coldCacheFile, JSON.stringify(data, null, 2));
};

const HOT_CACHE_TTL_MS = 30000;
const hotCacheTimestamps = new Map();

const setHotCache = (key, value) => {
  hotCache.set(key, value);
  hotCacheTimestamps.set(key, Date.now());
};

const isHotCacheExpired = (key) => {
  const addedTime = hotCacheTimestamps.get(key);
  if (!addedTime) return true;
  return Date.now() - addedTime > HOT_CACHE_TTL_MS;
};

const originDB = {
  user1: { name: "Alice", age: 25 },
  user2: { name: "Bob", age: 30 },
};


router.get("/data/:key", (req, res) => {
  const { key } = req.params;

  if (hotCache.has(key) && !isHotCacheExpired(key)) {
    return res.json({
      source: "Hot Cache",
      data: hotCache.get(key),
    });
  }

  const coldCache = loadColdCache();
  if (coldCache[key]) {
    setHotCache(key, coldCache[key]);
    return res.json({
      source: "Cold Cache",
      data: coldCache[key],
    });
  }

  const data = originDB[key];
  if (!data) return res.status(404).json({ message: "Data not found" });

  setHotCache(key, data);
  coldCache[key] = data;
  saveColdCache(coldCache);

  return res.json({
    source: "Origin DB",
    data,
  });
});

router.post("/data/:key", (req, res) => {
  const { key } = req.params;
  const data = req.body;

  originDB[key] = data;

  setHotCache(key, data);

  const coldCache = loadColdCache();
  coldCache[key] = data;
  saveColdCache(coldCache);

  return res.json({ message: "Data written to all storages (quorum achieved)" });
});

export default router;