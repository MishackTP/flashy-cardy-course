import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { decksTable, cardsTable } from "./db/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  const deck = await db
    .insert(decksTable)
    .values({
      userId: "seed_user_id",
      name: "Indonesian basics",
    })
    .returning()
    .then((rows) => rows[0]);

  if (!deck) throw new Error("Failed to create deck");
  console.log("Deck created:", deck.name);

  await db.insert(cardsTable).values([
    { deckId: deck.id, front: "Dog", back: "Anjing" },
    { deckId: deck.id, front: "Cat", back: "Kucing" },
    { deckId: deck.id, front: "Hello", back: "Halo" },
  ]);
  console.log("Cards added to deck");

  const cards = await db.select().from(cardsTable).where(eq(cardsTable.deckId, deck.id));
  console.log("Cards in deck:", cards);

  await db.delete(cardsTable).where(eq(cardsTable.deckId, deck.id));
  await db.delete(decksTable).where(eq(decksTable.id, deck.id));
  console.log("Seed data cleaned up");
}

main();
