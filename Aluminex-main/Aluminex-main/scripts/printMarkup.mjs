import fs from "fs";

const markup = fs.readFileSync("scripts/ticket_component_markup.html", "utf8");
console.log(markup.slice(0, 4000));
console.log("\n--- MIDDLE ---\n");
console.log(markup.slice(4000, 8000));
console.log("\n--- END ---\n");
console.log(markup.slice(8000));

