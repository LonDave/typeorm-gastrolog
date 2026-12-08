// ! DOPO LA PRIMA POPOLAZIONE NON SERVE
// import { AppDataSource } from "../config/typeorm.conf.js";
// import { Resturant } from "../entities/resturant.entity.js";
// import { User } from "../entities/user.entity.js";


// async function PopolaDatabase(): Promise<void> {
//     await AppDataSource.initialize()

//     try {
//         await AppDataSource.transaction(async manager => {
//             const repoUser = manager.getRepository(User);
//             const repoResturant = manager.getRepository(Resturant);

//             const resturantOne = await repoResturant.save(repoResturant.create({
//                 name: "Luna Convento",
//                 city: "Copanello",
//                 cousine: "Mare e monti",
//                 openedYear: 2018
//             }));

//             const resturantTwo = await repoResturant.save(repoResturant.create({
//                 name: "Bob",
//                 city: "Montepaone",
//                 cousine: "Pizzeria",
//                 openedYear: 2022
//             }));

//             const resturantThree = await repoResturant.save(repoResturant.create({
//                 name: "Tortuga",
//                 city: "Catanzaro Lido",
//                 cousine: "Pizzeria",
//                 openedYear: 2013
//             }));

//             await repoUser.save(repoUser.create({
//                 username: "Banana67",
//                 email: "banana67@email.dp",
//                 bio: "Mangio 67 banane prima di morire",
//                 resturantlist: [resturantOne, resturantThree]
//             }));

//             await repoUser.save(repoUser.create({
//                 username: "Fragolina76",
//                 email: "fragolina76@email.dp",
//                 resturantlist: [resturantTwo]
//             }));

//         })
//     } finally {
//         await AppDataSource.destroy()
//     }
// }

// PopolaDatabase().catch(err => {
//     console.log(err);
//     process.exitCode = 1;
// })