import { MigrationInterface, QueryRunner } from "typeorm";

export class AddReviews1796750969724 implements MigrationInterface {
    name = 'AddReviews1796750969724'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "review" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "rating" integer NOT NULL, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "resturantId" integer NOT NULL, CONSTRAINT "UQ_users_resturants" UNIQUE ("userId", "resturantId"), CONSTRAINT "CHK_review_score" CHECK (typeof(rating) = 'integer' AND rating >=1 AND rating <=10))`);
        await queryRunner.query(`CREATE TABLE "temporary_review" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "rating" integer NOT NULL, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "resturantId" integer NOT NULL, CONSTRAINT "UQ_users_resturants" UNIQUE ("userId", "resturantId"), CONSTRAINT "CHK_review_score" CHECK (typeof(rating) = 'integer' AND rating >=1 AND rating <=10), CONSTRAINT "FK_1337f93918c70837d3cea105d39" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_9867c01edcaa89b5ec8cbcb28ba" FOREIGN KEY ("resturantId") REFERENCES "resturant" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_review"("id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId") SELECT "id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId" FROM "review"`);
        await queryRunner.query(`DROP TABLE "review"`);
        await queryRunner.query(`ALTER TABLE "temporary_review" RENAME TO "review"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "review" RENAME TO "temporary_review"`);
        await queryRunner.query(`CREATE TABLE "review" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "rating" integer NOT NULL, "comment" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "resturantId" integer NOT NULL, CONSTRAINT "UQ_users_resturants" UNIQUE ("userId", "resturantId"), CONSTRAINT "CHK_review_score" CHECK (typeof(rating) = 'integer' AND rating >=1 AND rating <=10))`);
        await queryRunner.query(`INSERT INTO "review"("id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId") SELECT "id", "rating", "comment", "createdAt", "updatedAt", "userId", "resturantId" FROM "temporary_review"`);
        await queryRunner.query(`DROP TABLE "temporary_review"`);
        await queryRunner.query(`DROP TABLE "review"`);
    }

}
