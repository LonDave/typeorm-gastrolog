
import { AppDataSource } from "./config/typeorm.conf.js";

async function main(): Promise<void> {
    await AppDataSource.initialize()

    try {
        console.log("Database initializated");

        if (await AppDataSource.showMigrations())
            console.log("Pending migration: npm run migration:run");

    } finally {
        await AppDataSource.destroy()
    }
}

main().catch(err => {
    console.log(err);
    process.exitCode = 1;
})