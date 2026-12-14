import fs from "fs";

const scriptCode = fs.readFileSync("scripts/ticket_main_script.js", "utf8");
console.log("SCRIPT PREVIEW:\n", scriptCode.slice(0, 1500));

// Find all URLs in scriptCode
const urls = [...scriptCode.matchAll(/https:\/\/[^"'\s\)]+/g)].map(m => m[0]);
console.log("All URLs in script:", urls);

// Also look at ticket_body.html
const body = fs.readFileSync("scripts/ticket_body.html", "utf8");
console.log("\nBODY PREVIEW:\n", body.slice(0, 2000));

