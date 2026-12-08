import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn, VirtualColumn } from "typeorm";
import { User } from "./user.entity.js";
import { Cuisine } from "./cuisine.entity.js";
import { Review } from "./review.entity.js";

@Index("IDX_city_name", ["city", "name"])
@Entity()
export class Resturant {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    city: string;

    @Column()
    openedYear: number;

    @Column({ type: "varchar", nullable: true })
    description: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @VirtualColumn({
        type: "real",
        query: (alias) => `
                SELECT AVG(rt."rating")
                FROM "review" rt
                JOIN "user" u ON u."id" = rt."userId"
                WHERE rt."resturantId" = ${alias}."id"
                AND u."deletedAt" IS NULL
            `
    })
    averageRating: number | null;

    @ManyToMany(() => User, (user) => user.resturantlist)
    wishlistedBy: User[];

    @ManyToMany(() => Cuisine, (cuisine) => cuisine.resturants)
    @JoinTable({
        name: "restaurant_cuisines_cuisine",
        joinColumn: {
            name: "resturantId",
            referencedColumnName: "id"
        },
        inverseJoinColumn: {
            name: "cuisineId",
            referencedColumnName: "id"
        }
    })
    cusines: Cuisine[];

    @OneToMany(() => Review, (review) => review.resturant)
    reviews: Review[];
}