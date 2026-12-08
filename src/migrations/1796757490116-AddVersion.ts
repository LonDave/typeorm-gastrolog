import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVersion1796757490116 implements MigrationInterface {
    name = 'AddVersion1796757490116'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = ? AND "name" = ?`, ["VIEW","restaurant_statistics"]);
        await queryRunner.query(`DROP VIEW "restaurant_statistics"`);
        await queryRunner.query(`DROP INDEX "IDX_resturant"`);
        await queryRunner.query(`CREATE TABLE "temporary_review" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "rating" integer NOT NULL, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "resturantId" integer NOT NULL, "version" integer NOT NULL DEFAULT (1), CONSTRAINT "UQ_users_resturants" UNIQUE ("userId", "resturantId"), CONSTRAINT "CHK_review_score" CHECK ((typeof(rating) = 'integer' AND rating >=1 AND rating <=10)), CONSTRAINT "FK_9867c01edcaa89b5ec8cbcb28ba" FOREIGN KEY ("resturantId") REFERENCES "resturant" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_1337f93918c70837d3cea105d39" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_review"("id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId") SELECT "id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId" FROM "review"`);
        await queryRunner.query(`DROP TABLE "review"`);
        await queryRunner.query(`ALTER TABLE "temporary_review" RENAME TO "review"`);
        await queryRunner.query(`CREATE INDEX "IDX_resturant" ON "review" ("resturantId") `);
        await queryRunner.query(`CREATE VIEW "restaurant_statistics" AS 
        SELECT
            r."id"                          AS "restaurantId",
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
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (NULL, NULL, NULL, ?, ?, ?)`, ["VIEW","restaurant_statistics","SELECT\n            r.\"id\"                          AS \"restaurantId\",\n            r.\"name\"                        AS \"name\",\n            r.\"city\"                        AS \"city\",\n            COALESCE(rc.\"reviewCount\", 0)   AS \"reviewCount\",\n            rc.\"averageRating\"              AS \"averageRating\",\n            COALESCE(wh.\"wishlistCount\", 0) AS \"wishlistCount\"\n        FROM \"resturant\" r\n\n        LEFT JOIN (\n            SELECT\n                rt.\"resturantId\"  AS \"resturantId\",\n                COUNT(*)          AS \"reviewCount\",\n                AVG(rt.\"rating\")  AS \"averageRating\"\n            FROM \"review\" rt\n            INNER JOIN \"user\" u ON u.\"id\" = rt.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY rt.\"resturantId\"\n        ) rc ON rc.\"resturantId\" = r.\"id\"\n\n        LEFT JOIN (\n            SELECT\n                w.\"resturantId\"   AS \"resturantId\",\n                COUNT(*)          AS \"wishlistCount\"\n            FROM \"user_wishlist_restaurant\" w\n            INNER JOIN \"user\" u ON u.\"id\" = w.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY w.\"resturantId\"\n        ) wh ON wh.\"resturantId\" = r.\"id\"\n\n        WHERE r.\"deletedAt\" IS NULL"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = ? AND "name" = ?`, ["VIEW","restaurant_statistics"]);
        await queryRunner.query(`DROP VIEW "restaurant_statistics"`);
        await queryRunner.query(`DROP INDEX "IDX_resturant"`);
        await queryRunner.query(`ALTER TABLE "review" RENAME TO "temporary_review"`);
        await queryRunner.query(`CREATE TABLE "review" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "rating" integer NOT NULL, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "resturantId" integer NOT NULL, CONSTRAINT "UQ_users_resturants" UNIQUE ("userId", "resturantId"), CONSTRAINT "CHK_review_score" CHECK ((typeof(rating) = 'integer' AND rating >=1 AND rating <=10)), CONSTRAINT "FK_9867c01edcaa89b5ec8cbcb28ba" FOREIGN KEY ("resturantId") REFERENCES "resturant" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_1337f93918c70837d3cea105d39" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "review"("id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId") SELECT "id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId" FROM "temporary_review"`);
        await queryRunner.query(`DROP TABLE "temporary_review"`);
        await queryRunner.query(`CREATE INDEX "IDX_resturant" ON "review" ("resturantId") `);
        await queryRunner.query(`CREATE VIEW "restaurant_statistics" AS SELECT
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

        WHERE r."deletedAt" IS NULL`);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (NULL, NULL, NULL, ?, ?, ?)`, ["VIEW","restaurant_statistics","SELECT\n            r.\"id\"                          AS \"resturantId\",\n            r.\"name\"                        AS \"name\",\n            r.\"city\"                        AS \"city\",\n            COALESCE(rc.\"reviewCount\", 0)   AS \"reviewCount\",\n            rc.\"averageRating\"              AS \"averageRating\",\n            COALESCE(wh.\"wishlistCount\", 0) AS \"wishlistCount\"\n        FROM \"resturant\" r\n\n        LEFT JOIN (\n            SELECT\n                rt.\"resturantId\"  AS \"resturantId\",\n                COUNT(*)          AS \"reviewCount\",\n                AVG(rt.\"rating\")  AS \"averageRating\"\n            FROM \"review\" rt\n            INNER JOIN \"user\" u ON u.\"id\" = rt.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY rt.\"resturantId\"\n        ) rc ON rc.\"resturantId\" = r.\"id\"\n\n        LEFT JOIN (\n            SELECT\n                w.\"resturantId\"   AS \"resturantId\",\n                COUNT(*)          AS \"wishlistCount\"\n            FROM \"user_wishlist_restaurant\" w\n            INNER JOIN \"user\" u ON u.\"id\" = w.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY w.\"resturantId\"\n        ) wh ON wh.\"resturantId\" = r.\"id\"\n\n        WHERE r.\"deletedAt\" IS NULL"]);
    }

}
