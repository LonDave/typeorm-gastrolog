import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRestaurantStatistics1796752650644 implements MigrationInterface {
    name = 'CreateRestaurantStatistics1796752650644'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE VIEW "restaurant_statistics" AS 
        SELECT
            r."id"                          AS "resturantId",
            r."name"                        AS "name",
            r."city"                        AS "city",
            COALESCE(rc."reviewCount", 0)   AS "reviewCount",
            rc."averageRating"              AS "averageRating",
            COALESCE(wh."wishlistCount", 0) AS "wishlistCount"
        FROM "resturant" r

        LEFT JOIN (
            SELECT
                rt."resturantId"  AS "resturantId",
                COUNT(*)          AS "reviewCount",
                AVG(rt."rating")  AS "averageRating"
            FROM "review" rt
            INNER JOIN "user" u ON u."id" = rt."userId"
            WHERE u."deletedAt" IS NULL
            GROUP BY rt."resturantId"
        ) rc ON rc."resturantId" = r."id"

        LEFT JOIN (
            SELECT
                w."resturantId"   AS "resturantId",
                COUNT(*)          AS "wishlistCount"
            FROM "user_wishlist_restaurant" w
            INNER JOIN "user" u ON u."id" = w."userId"
            WHERE u."deletedAt" IS NULL
            GROUP BY w."resturantId"
        ) wh ON wh."resturantId" = r."id"

        WHERE r."deletedAt" IS NULL
    `);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (NULL, NULL, NULL, ?, ?, ?)`, ["VIEW","restaurant_statistics","SELECT\n            r.\"id\"                          AS \"resturantId\",\n            r.\"name\"                        AS \"name\",\n            r.\"city\"                        AS \"city\",\n            COALESCE(rc.\"reviewCount\", 0)   AS \"reviewCount\",\n            rc.\"averageRating\"              AS \"averageRating\",\n            COALESCE(wh.\"wishlistCount\", 0) AS \"wishlistCount\"\n        FROM \"resturant\" r\n\n        LEFT JOIN (\n            SELECT\n                rt.\"resturantId\"  AS \"resturantId\",\n                COUNT(*)          AS \"reviewCount\",\n                AVG(rt.\"rating\")  AS \"averageRating\"\n            FROM \"review\" rt\n            INNER JOIN \"user\" u ON u.\"id\" = rt.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY rt.\"resturantId\"\n        ) rc ON rc.\"resturantId\" = r.\"id\"\n\n        LEFT JOIN (\n            SELECT\n                w.\"resturantId\"   AS \"resturantId\",\n                COUNT(*)          AS \"wishlistCount\"\n            FROM \"user_wishlist_restaurant\" w\n            INNER JOIN \"user\" u ON u.\"id\" = w.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY w.\"resturantId\"\n        ) wh ON wh.\"resturantId\" = r.\"id\"\n\n        WHERE r.\"deletedAt\" IS NULL"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = ? AND "name" = ?`, ["VIEW","restaurant_statistics"]);
        await queryRunner.query(`DROP VIEW "restaurant_statistics"`);
    }

}
