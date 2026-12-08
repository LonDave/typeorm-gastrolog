import { ViewColumn, ViewEntity } from "typeorm";

/**
 * Vista di sola lettura per la dashboard.
 * Recensioni e wishlist vengono aggregate in due subquery separate
 * (una riga per ristorante ciascuna) e poi unite al ristorante:
 * così non si genera il prodotto cartesiano review × wishlist.
 */
@ViewEntity({
    name: "restaurant_statistics",
    expression: `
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
    `
})
export class RestaurantStatistics {

    @ViewColumn()
    restaurantId: number;

    @ViewColumn()
    name: string;

    @ViewColumn()
    city: string;

    @ViewColumn()
    reviewCount: number;

    @ViewColumn()
    averageRating: number | null;

    @ViewColumn()
    wishlistCount: number;
}
