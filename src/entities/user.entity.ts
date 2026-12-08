import { Column, DeleteDateColumn, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Resturant } from "./resturant.entity.js";
import { Review } from "./review.entity.js";


@Entity()
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "varchar", unique: true })
    username: string;

    @Column({ type: "varchar", unique: true })
    email: string;

    @Column({ type: "varchar", nullable: true })
    bio: string | null;

    @Column({ default: true })
    isActive: boolean;

    @Column({ type: "varchar", nullable: true })
    firstName: string | null;

    @Column({ type: "varchar", nullable: true })
    lastName: string | null;

    @DeleteDateColumn()
    deletedAt: Date;

    @ManyToMany(() => Resturant, (resturant) => resturant.wishlistedBy)
    @JoinTable({
        name: "user_wishlist_restaurant",
        joinColumn: {
            name: "userId",
            referencedColumnName: "id"
        },
        inverseJoinColumn: {
            name: "resturantId",
            referencedColumnName: "id"
        }
    })
    resturantlist: Resturant[];

    @OneToMany(() => Review, (review) => review.user)
    reviews: Review[];
}