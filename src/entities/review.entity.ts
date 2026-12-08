import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, RelationId, Unique, UpdateDateColumn } from "typeorm";
import type { Relation } from "typeorm";
import { User } from "./user.entity.js";
import { Resturant } from "./resturant.entity.js";


@Index("IDX_resturant", ["resturant"])
@Unique("UQ_users_resturants", ["user", "resturant"])
@Check("CHK_review_score", "typeof(rating) = 'integer' AND rating >=1 AND rating <=10")
@Entity()
export class Review {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    rating: number

    @Column({ type: "varchar", nullable: true })
    comment: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => User, (user) => user.reviews, {
        nullable: false,
        onDelete: "RESTRICT"
    })
    @JoinColumn({ name: "userId" })
    user: Relation<User>

    @ManyToOne(() => Resturant, (resturant) => resturant.reviews, {
        nullable: false,
        onDelete: "RESTRICT"
    })
    @JoinColumn({ name: "resturantId" })
    resturant: Relation<Resturant>

    @RelationId((review: Review) => review.user)
    readonly userId: number;

    @RelationId((review: Review) => review.resturant)
    readonly resturantId: number;
}