import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCatalogIndexes1796751326243 implements MigrationInterface {
    name = 'AddCatalogIndexes1796751326243'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "temporary_user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, "isActive" boolean NOT NULL DEFAULT (1), "firstName" varchar, "lastName" varchar, "deletedAt" datetime, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"))`);
        await queryRunner.query(`INSERT INTO "temporary_user"("id", "username", "email", "bio", "isActive", "firstName", "lastName") SELECT "id", "username", "email", "bio", "isActive", "firstName", "lastName" FROM "user"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`ALTER TABLE "temporary_user" RENAME TO "user"`);
        await queryRunner.query(`CREATE TABLE "temporary_resturant" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar NOT NULL, "city" varchar NOT NULL, "openedYear" integer NOT NULL, "description" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "deletedAt" datetime)`);
        await queryRunner.query(`INSERT INTO "temporary_resturant"("id", "name", "city", "openedYear", "description", "createdAt") SELECT "id", "name", "city", "openedYear", "description", "createdAt" FROM "resturant"`);
        await queryRunner.query(`DROP TABLE "resturant"`);
        await queryRunner.query(`ALTER TABLE "temporary_resturant" RENAME TO "resturant"`);
        await queryRunner.query(`CREATE INDEX "IDX_resturant" ON "review" ("resturantId") `);
        await queryRunner.query(`CREATE INDEX "IDX_city_name" ON "resturant" ("city", "name") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_city_name"`);
        await queryRunner.query(`DROP INDEX "IDX_resturant"`);
        await queryRunner.query(`ALTER TABLE "resturant" RENAME TO "temporary_resturant"`);
        await queryRunner.query(`CREATE TABLE "resturant" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar NOT NULL, "city" varchar NOT NULL, "openedYear" integer NOT NULL, "description" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')))`);
        await queryRunner.query(`INSERT INTO "resturant"("id", "name", "city", "openedYear", "description", "createdAt") SELECT "id", "name", "city", "openedYear", "description", "createdAt" FROM "temporary_resturant"`);
        await queryRunner.query(`DROP TABLE "temporary_resturant"`);
        await queryRunner.query(`ALTER TABLE "user" RENAME TO "temporary_user"`);
        await queryRunner.query(`CREATE TABLE "user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, "isActive" boolean NOT NULL DEFAULT (1), "firstName" varchar, "lastName" varchar, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"))`);
        await queryRunner.query(`INSERT INTO "user"("id", "username", "email", "bio", "isActive", "firstName", "lastName") SELECT "id", "username", "email", "bio", "isActive", "firstName", "lastName" FROM "temporary_user"`);
        await queryRunner.query(`DROP TABLE "temporary_user"`);
    }

}
