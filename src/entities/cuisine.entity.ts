import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from "typeorm";
import { Resturant } from "./resturant.entity.js";


@Entity()
export class Cuisine {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "varchar", unique: true })
    name: string;

    @ManyToMany(() => Resturant, (resturant) => resturant.cusines)
    resturants: Resturant[]

}