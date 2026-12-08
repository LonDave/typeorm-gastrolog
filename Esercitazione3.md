# Esercitazione 3 (Quasi autonoma): GastroLog — TypeORM & SQLite

**Dominio:** Guida gastronomica collaborativa con utenti (`User`), ristoranti (`Restaurant`), lista dei desideri (`wishlist`), tipologie di cucina (`Cuisine`), recensioni (`Review`) e dashboard statistiche (`RestaurantStatistics`).  
**Vincoli metodologici:** `synchronize: false`, evoluzione incrementale dello schema tramite migrazioni, nessuna cancellazione intermedia del file `database.sqlite`.

---

## Traccia di sviluppo (11 Step)

### Step 0 — Configurazione ambiente
Imposta il progetto Node/TypeScript (`CommonJS`, `experimentalDecorators`, `emitDecoratorMetadata`) con `better-sqlite3`, script CLI per le migrazioni TypeORM e `src/index.ts` con rilevamento delle migrazioni pendenti via `showMigrations()`.

### Step 1 — Modello iniziale e dati di prova (`InitialSchema`)
1. Definisci `User` (`id`, `username` unique, `email` unique, `bio` nullable, `createdAt`, relazione `@ManyToMany` `wishlist: Restaurant[]` con `@JoinTable` esplicita `user_wishlist_restaurant` su `userId` e `restaurantId`).
2. Definisci `Restaurant` (`id`, `name`, `city`, `openedYear` intero, `averagePrice` intero, `cuisine` stringa semplice, `description` nullable, `createdAt`, relazione inversa `wishlistedBy`).
3. Genera ed esegui `InitialSchema`.
4. Popola il database tramite uno script transazionale temporaneo (`src/seed.ts`) con almeno 2 utenti, 3 ristoranti (di cui due con la stessa `cuisine`, es. `"Giapponese"`, e uno `"Italiana"`) e relative wishlist, quindi rimuovi lo script di seed.

### Step 2 — Stato attivo dell'utente (`AddUserStatus`)
Aggiungi a `User` il flag `isActive` (booleano con default `true`), genera ed esegui la migrazione `AddUserStatus`, e verifica che i record preesistenti abbiano valore `1`.

### Step 3 — Dati anagrafici opzionali (`AddUserNames`)
Aggiungi a `User` i campi opzionali `firstName` e `lastName` (`string | null`, esplicitando il tipo SQL `varchar`), genera ed esegui `AddUserNames`.

### Step 4 — Normalizzazione delle cucine (`NormalizeCuisines`)
Un ristorante può offrire più cucine:
1. Introduci l'entità `Cuisine` (`id`, `name` unique, `restaurants`) e sostituisci `Restaurant.cuisine` con la relazione molti-a-molti `cuisines: Cuisine[]` tramite tabella ponte `restaurant_cuisines_cuisine` (`restaurantId`, `cuisineId`).
2. Scrivi una migrazione manuale (`migration:create`) `NormalizeCuisines`:
   * `up()` deve creare `cuisine` e `restaurant_cuisines_cuisine`, migrare i valori distinti senza perdita di associazioni ed eliminare la colonna `cuisine` da `restaurant`.
   * `down()` deve ricostruire `restaurant` ripristinando la colonna `cuisine` (primo valore alfabetico o `'Unknown'`) e la sequenza autoincrementale.
3. Applica la migrazione, verifica l'integrità referenziale con `PRAGMA foreign_key_check;`, testa `migration:revert` e riapplica `migration:run`.

### Step 5 — Recensioni e vincoli di integrità (`AddReviews`)
Crea l'entità associativa `Review`:
* Relazioni obbligatorie verso `User` (`userId`) e `Restaurant` (`restaurantId`) con `onDelete: "RESTRICT"`.
* `rating`: intero obbligatorio compreso tra `1` e `10` (garantito da `@Check` che controlli anche il tipo intero).
* `comment`: testo opzionale (`nullable: true`), `createdAt`, `updatedAt`.
* Vincolo `@Unique` sulla coppia `(user, restaurant)`.
* Genera ed esegui `AddReviews` e verifica su SQLite il rifiuto di voti fuori intervallo e recensioni duplicate.

### Step 6 — Cancellazione logica (`AddSoftDelete`)
Aggiungi `@DeleteDateColumn()` (`deletedAt`) a `User` e `Restaurant`, genera ed esegui `AddSoftDelete`, e verifica via script il funzionamento di `softDelete`, `withDeleted: true` e `restore`.

### Step 7 — Esposizione delle chiavi esterne (`@RelationId`)
Esponi su `Review` le proprietà `readonly userId: number` e `readonly restaurantId: number` tramite `@RelationId`, verificando che siano leggibili senza caricare le entità correlate.

### Step 8 — Ottimizzazione delle query (`AddCatalogIndexes`)
* Definisci su `Restaurant` un indice composto su `["city", "name"]` e su `Review` un indice su `["restaurant"]`.
* Confronta `EXPLAIN QUERY PLAN` per una ricerca filtrata per città e ordinata per nome prima e dopo la migrazione `AddCatalogIndexes`.

### Step 9 — Controllo concorrenza ottimistica (`AddReviewVersion`)
Aggiungi `@VersionColumn()` (`version`) a `Review`, genera ed esegui `AddReviewVersion`, e scrivi un test che simuli due modifiche concorrenti sullo stesso record a partire dalla stessa versione, dimostrando il fallimento del secondo aggiornamento.

### Step 10 — Media voti calcolata (`@VirtualColumn`)
Definisci su `Restaurant` una `@VirtualColumn` `averageRating` (`real`, nullable) che calcoli la media dei voti delle recensioni lasciate da utenti non cancellati logicamente (`deletedAt IS NULL`). Verifica che non venga creata alcuna colonna fisica nella tabella `restaurant`.

### Step 11 — Vista SQL per dashboard (`CreateRestaurantStatistics`)
Crea la `@ViewEntity` `RestaurantStatistics` (nome vista: `restaurant_statistics`) che esponga `restaurantId`, `name`, `city`, `reviewCount`, `averageRating` e `wishlistCount`, escludendo ristoranti e utenti con `deletedAt IS NOT NULL` ed evitando prodotti cartesiani tra recensioni e wishlist. Genera ed esegui `CreateRestaurantStatistics`, interroga la vista tramite repository e `QueryBuilder`, e verifica l'aggiornamento dinamico dei dati durante una transazione SQL poi annullata con `ROLLBACK`.