import { ensureSeeded } from "./seed";

ensureSeeded()
  .then((res) => {
    console.log("Database seeded successfully:", res);
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
