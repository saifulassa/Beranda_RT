import { mkdirSync } from "fs";
import { Database } from "bun:sqlite";

const DB_PATH = process.env.DB_PATH || "./data/beranda_rt.db";
mkdirSync("./data", { recursive: true });

export const sqlite = new Database(DB_PATH);
sqlite.run("PRAGMA journal_mode = WAL");
sqlite.run("PRAGMA foreign_keys = ON");
