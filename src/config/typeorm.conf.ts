import "reflect-metadata";
import { DataSource } from "typeorm";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url"

// equivalente a __dirname di "commonjs"
const currDir = dirname(fileURLToPath(import.meta.url));

// datasource
export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: join(currDir, "..", "db", "GastroLog.sqlite"),
    entities: [join(currDir, "..", "entities", "*.ts")],
    migrations: [join(currDir, "..", "migrations", "*.ts")],
    synchronize: false,
    logging: true
});