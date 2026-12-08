import { AppDataSource } from "./config/typeorm.conf.js";
import { RestaurantStatistics } from "./entities/resturantStatistics.entity.js";

async function main(): Promise<void> {
    await AppDataSource.initialize();

    try {
        const repo = AppDataSource.getRepository(RestaurantStatistics);

        // 1) Interrogazione tramite repository
        const all = await repo.find({ order: { restaurantId: "ASC" } });
        console.log("\n[Repository] restaurant_statistics:");
        console.table(all);

        // 2) Interrogazione tramite QueryBuilder (filtro + ordinamento)
        const ranked = await repo
            .createQueryBuilder("s")
            .where("s.reviewCount > :min", { min: 0 })
            .orderBy("s.averageRating", "DESC")
            .addOrderBy("s.name", "ASC")
            .getMany();
        console.log("\n[QueryBuilder] ristoranti con almeno una recensione, per media voti:");
        console.table(ranked);

        // 3) Aggiornamento dinamico della vista dentro una transazione poi annullata
        const qr = AppDataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction();
        try {
            const [user] = await qr.query(
                `SELECT "id" FROM "user" WHERE "deletedAt" IS NULL ORDER BY "id" LIMIT 1`
            );

            await qr.query(
                `INSERT INTO "resturant" ("name", "city", "openedYear") VALUES (?, ?, ?)`,
                ["Trattoria Test", "Milano", 2024]
            );
            const [{ id: newId }] = await qr.query(`SELECT last_insert_rowid() AS "id"`);

            await qr.query(
                `INSERT INTO "review" ("rating", "userId", "resturantId") VALUES (?, ?, ?)`,
                [8, user.id, newId]
            );
            await qr.query(
                `INSERT INTO "user_wishlist_restaurant" ("userId", "resturantId") VALUES (?, ?)`,
                [user.id, newId]
            );

            // Stessa connessione della transazione: vede i dati non ancora committati
            const inside = await qr.manager.findOneBy(RestaurantStatistics, { restaurantId: newId });
            console.log("\n[Transazione] riga nella vista prima del ROLLBACK:");
            console.table([inside]);

            await qr.rollbackTransaction();

            const after = await repo.findOneBy({ restaurantId: newId });
            console.log("[Dopo ROLLBACK] riga nella vista:", after); // atteso: null
        } catch (err) {
            if (qr.isTransactionActive) await qr.rollbackTransaction();
            throw err;
        } finally {
            await qr.release();
        }
    } finally {
        await AppDataSource.destroy();
    }
}

main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
