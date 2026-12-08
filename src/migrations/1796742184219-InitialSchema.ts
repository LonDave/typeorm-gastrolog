import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1796742184219 implements MigrationInterface {
    name = 'InitialSchema1796742184219'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"), CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"))`);
        await queryRunner.query(`CREATE TABLE "resturant" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar NOT NULL, "city" varchar NOT NULL, "openedYear" integer NOT NULL, "cousine" varchar NOT NULL, "description" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')))`);
        await queryRunner.query(`CREATE TABLE "user_wishlist_restaurant" ("userId" integer NOT NULL, "resturantId" integer NOT NULL, PRIMARY KEY ("userId", "resturantId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f0726a8def644218d8364e1ee4" ON "user_wishlist_restaurant" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_5d5db3c7eb46ad3adc69720a0a" ON "user_wishlist_restaurant" ("resturantId") `);
        await queryRunner.query(`DROP INDEX "IDX_f0726a8def644218d8364e1ee4"`);
        await queryRunner.query(`DROP INDEX "IDX_5d5db3c7eb46ad3adc69720a0a"`);
        await queryRunner.query(`CREATE TABLE "temporary_user_wishlist_restaurant" ("userId" integer NOT NULL, "resturantId" integer NOT NULL, CONSTRAINT "FK_f0726a8def644218d8364e1ee4f" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT "FK_5d5db3c7eb46ad3adc69720a0a5" FOREIGN KEY ("resturantId") REFERENCES "resturant" ("id") ON DELETE CASCADE ON UPDATE CASCADE, PRIMARY KEY ("userId", "resturantId"))`);
        await queryRunner.query(`INSERT INTO "temporary_user_wishlist_restaurant"("userId", "resturantId") SELECT "userId", "resturantId" FROM "user_wishlist_restaurant"`);
        await queryRunner.query(`DROP TABLE "user_wishlist_restaurant"`);
        await queryRunner.query(`ALTER TABLE "temporary_user_wishlist_restaurant" RENAME TO "user_wishlist_restaurant"`);
        await queryRunner.query(`CREATE INDEX "IDX_f0726a8def644218d8364e1ee4" ON "user_wishlist_restaurant" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_5d5db3c7eb46ad3adc69720a0a" ON "user_wishlist_restaurant" ("resturantId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_5d5db3c7eb46ad3adc69720a0a"`);
        await queryRunner.query(`DROP INDEX "IDX_f0726a8def644218d8364e1ee4"`);
        await queryRunner.query(`ALTER TABLE "user_wishlist_restaurant" RENAME TO "temporary_user_wishlist_restaurant"`);
        await queryRunner.query(`CREATE TABLE "user_wishlist_restaurant" ("userId" integer NOT NULL, "resturantId" integer NOT NULL, PRIMARY KEY ("userId", "resturantId"))`);
        await queryRunner.query(`INSERT INTO "user_wishlist_restaurant"("userId", "resturantId") SELECT "userId", "resturantId" FROM "temporary_user_wishlist_restaurant"`);
        await queryRunner.query(`DROP TABLE "temporary_user_wishlist_restaurant"`);
        await queryRunner.query(`CREATE INDEX "IDX_5d5db3c7eb46ad3adc69720a0a" ON "user_wishlist_restaurant" ("resturantId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f0726a8def644218d8364e1ee4" ON "user_wishlist_restaurant" ("userId") `);
        await queryRunner.query(`DROP INDEX "IDX_5d5db3c7eb46ad3adc69720a0a"`);
        await queryRunner.query(`DROP INDEX "IDX_f0726a8def644218d8364e1ee4"`);
        await queryRunner.query(`DROP TABLE "user_wishlist_restaurant"`);
        await queryRunner.query(`DROP TABLE "resturant"`);
        await queryRunner.query(`DROP TABLE "user"`);
    }

}
