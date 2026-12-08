import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class NormalizeCuisines1796746006847 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.renameColumn("resturant", "cousine", "cuisine");

        // creazione tabella
        await queryRunner.createTable(new Table({
            name: "cuisine",
            columns: [
                { name: "id", type: "integer", isPrimary: true, isGenerated: true, generationStrategy: "increment" },
                { name: "name", type: "varchar", isUnique: true },
            ],
        }), false);

        // creazione tabella pivot
        await queryRunner.createTable(new Table({
            name: "restaurant_cuisines_cuisine",
            columns: [
                { name: "resturantId", type: "integer", isPrimary: true },
                { name: "cuisineId", type: "integer", isPrimary: true },
            ],
            foreignKeys: [
                { columnNames: ["resturantId"], referencedTableName: "resturant", referencedColumnNames: ["id"], onDelete: "CASCADE", onUpdate: "CASCADE" },
                { columnNames: ["cuisineId"], referencedTableName: "cuisine", referencedColumnNames: ["id"], onDelete: "CASCADE", onUpdate: "CASCADE" },
            ],
            indices: [
                { columnNames: ["resturantId"] },
                { columnNames: ["cuisineId"] },
            ],
        }), false);


        // popolazione tabella cusine dal
        await queryRunner.query(`
            INSERT INTO "cuisine"("name")
            SELECT DISTINCT TRIM("cuisine")
            FROM "resturant"
            WHERE TRIM("cuisine") <> ''
        `);

        // popolazione tabella pivot
        await queryRunner.query(`
            INSERT INTO "restaurant_cuisines_cuisine"("resturantId", "cuisineId")
            SELECT c."id", r."id"
            FROM "resturant" r
            JOIN "cuisine" c ON
            c."name" = TRIM(r."cuisine")
        `);

        // elimina la colonna "cuisine" dalla tabella "resturant"
        await queryRunner.query(`ALTER TABLE "resturant" DROP COLUMN "cuisine"`);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        // aggiunge una colonna "cuisine" alla tabella "resturant" 
        await queryRunner.query(`
            ALTER TABLE "resturant"
            ADD COLUMN "cuisine" varchar NOT NULL DEFAULT ''
        `);

        // popola la colonna "cuisine" dentro la tabella "resturant"
        await queryRunner.query(`
            UPDATE "resturant" SET "cuisine" = COALESCE((
            SELECT r."cuisine" FROM "resturant" r
            JOIN "restaurant_cuisines_cuisine" rc ON
            rc."cuisineId" = r."id"
            WHERE rc."resturantId" = "resturant"."id"
            ORDER BY r."id"
            LIMIT 1
            ), '')
        `);

        // elimina le tabelle create in up
        await queryRunner.dropTable("restaurant_cuisines_cuisine");
        await queryRunner.dropTable("cuisine");

        await queryRunner.renameColumn("resturant", "cuisine", "cousine");
    }

}
