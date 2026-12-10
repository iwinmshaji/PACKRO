import assert from "node:assert/strict";
const B = process.env.BASE_URL || "http://localhost:3000";
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function client() {
  let cookie = "";
  return async (path, method = "GET", body) => {
    const r = await fetch(B + path, { method, headers: { cookie, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: "manual" });
    const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
    const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = t }
    return { s: r.status, j, sc };
  };
}
const a = client(), b = client();

// auth
assert.equal((await a("/api/packages")).s, 401, "no session → 401");
assert.equal((await a("/api/session", "POST", { username: "x" })).s, 400, "short username rejected");
let r = await a("/api/session", "POST", { username: "Ims" });
assert.equal(r.s, 200); assert.equal(r.j.username, "ims"); assert.match(r.sc, /HttpOnly/i);
await b("/api/session", "POST", { username: "other_user" });

// packages
assert.equal((await a("/api/packages", "POST", { name: "  " })).s, 400, "empty name rejected");
const p1 = (await a("/api/packages", "POST", { name: "Office week", description: "Mon–Fri" })).j;
const p2 = (await a("/api/packages", "POST", { name: "Gym bag" })).j;
assert.equal(p1.number, 1); assert.equal(p2.number, 2);
let pkg = (await a(`/api/packages/${p1._id}`)).j;
assert.deepEqual(pkg.categories.map(c => c.type), ["outfits", "skincare", "other"]);
const cat = Object.fromEntries(pkg.categories.map(c => [c.type, c._id]));

// isolation
assert.equal((await b(`/api/packages/${p1._id}`)).s, 404, "other user cannot read");
assert.equal((await b(`/api/packages/${p1._id}`, "DELETE")).s, 404, "other user cannot delete");
assert.equal((await b("/api/packages")).j.length, 0);
assert.equal((await b("/api/items", "POST", { categoryId: cat.skincare, name: "hack" })).s, 404);

// items
assert.equal((await a("/api/items", "POST", { categoryId: cat.outfits, name: "Shirt" })).s, 400, "wardrobe item needs slot");
const top = (await a("/api/items", "POST", { categoryId: cat.outfits, name: "White shirt", slot: "top", image: PNG })).j;
const top2 = (await a("/api/items", "POST", { categoryId: cat.outfits, name: "Blue shirt", slot: "top" })).j;
const bottom = (await a("/api/items", "POST", { categoryId: cat.outfits, name: "Black jeans", slot: "bottom" })).j;
const shoes = (await a("/api/items", "POST", { categoryId: cat.outfits, name: "Sneakers", slot: "other" })).j;
const wash = (await a("/api/items", "POST", { categoryId: cat.skincare, name: "Face wash", slot: "top", quantity: 2 })).j;
assert.equal(wash.slot, null, "non-wardrobe item has no slot");
assert.equal((await a(`/api/items/${wash._id}`, "PUT", { quantity: 0 })).s, 400, "quantity min 1");
assert.equal((await a(`/api/items/${wash._id}`, "PUT", { quantity: 5 })).j.quantity, 5);
assert.equal((await a(`/api/items?categoryId=${cat.outfits}&q=shirt`)).j.length, 2, "search");

// upload (no cloudinary keys → inline)
assert.equal((await a("/api/upload", "POST", { image: PNG })).j.url, PNG);
assert.equal((await a("/api/upload", "POST", { image: "data:text/html;base64,AAAA" })).s, 400);

// outfits
assert.equal((await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-02-30", topItemIds: [top._id] })).s, 400, "bad date");
assert.equal((await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-12-14" })).s, 400, "empty outfit");
assert.equal((await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-12-14", topItemIds: [bottom._id] })).s, 400, "wrong column");
assert.equal((await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-12-14", topItemIds: [wash._id] })).s, 400, "skincare not wearable");
const o2 = (await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-12-15", topItemIds: [top2._id], bottomItemIds: [bottom._id] })).j;
const o1 = (await a("/api/outfits", "POST", { packageId: p1._id, date: "2026-12-14", topItemIds: [top._id], bottomItemIds: [bottom._id], otherItemIds: [shoes._id], notes: "Monday" })).j;
assert.equal(o1.topItemIds[0].name, "White shirt", "populated");
let list = (await a(`/api/outfits?packageId=${p1._id}`)).j;
assert.deepEqual(list.map(o => o.date), ["2026-12-14", "2026-12-15"], "chronological");
assert.equal((await a(`/api/outfits/${o1._id}`, "PUT", { date: "2026-12-16", topItemIds: [top2._id] })).j.date, "2026-12-16");
assert.equal((await b(`/api/outfits/${o1._id}`, "DELETE")).s, 404, "isolation outfits");

// deleting an item removes it from outfits; empty outfits disappear
await a(`/api/items/${top2._id}`, "DELETE");
list = (await a(`/api/outfits?packageId=${p1._id}`)).j;
assert.equal(list.length, 1, "o1 (only top2) removed");
assert.equal(list[0]._id, o2._id); assert.equal(list[0].topItemIds.length, 0);

// custom categories
const custom = (await a(`/api/packages/${p1._id}/categories`, "POST", { name: "Electronics" })).j;
assert.equal((await a(`/api/packages/${p1._id}/categories`, "POST", { name: "electronics" })).s, 400, "duplicate");
await a("/api/items", "POST", { categoryId: custom._id, name: "Laptop" });
assert.equal((await a(`/api/categories/${cat.outfits}`, "DELETE")).s, 404, "main categories protected");
assert.equal((await a(`/api/categories/${custom._id}`, "PUT", { name: "Tech" })).j.name, "Tech");

// counts
const all = (await a("/api/packages")).j;
const office = all.find(p => p._id === p1._id);
assert.deepEqual(office.counts, { outfits: 3, skincare: 1, other: 1 }); assert.equal(office.plannedOutfits, 1);
pkg = (await a(`/api/packages/${p1._id}`)).j;
assert.equal(pkg.totalItems, 5); assert.equal(pkg.categories.length, 4);

await a(`/api/categories/${custom._id}`, "DELETE");
assert.equal((await a(`/api/packages/${p1._id}`)).j.totalItems, 4, "custom delete cascades");

// package delete cascades
await a(`/api/packages/${p2._id}`, "DELETE");
assert.equal((await a("/api/packages")).j.length, 1);

// library
assert.equal((await a("/api/library", "POST", { kind: "shoes", name: "x" })).s, 400, "bad section");
const libShirt = (await a("/api/library", "POST", { kind: "top", name: "Lib shirt", image: PNG })).j;
const libCream = (await a("/api/library", "POST", { kind: "skincare", name: "Sunscreen" })).j;
assert.equal((await a("/api/library?kinds=top")).j.length, 1);
assert.equal((await b("/api/library")).j.length, 0, "library isolated");
assert.equal((await b(`/api/library/${libShirt._id}`, "DELETE")).s, 404);
pkg = (await a(`/api/packages/${p1._id}`)).j;
const outfitsCat = pkg.categories.find(c => c.type === "outfits")._id;
r = await a("/api/items/import", "POST", { categoryId: outfitsCat, libraryItemIds: [libShirt._id, libCream._id] });
assert.equal(r.s, 201); assert.equal(r.j.added.length, 1, "skincare not allowed in outfits");
assert.equal(r.j.added[0].slot, "top"); assert.equal(r.j.added[0].image, PNG, "photo reused");
r = await a("/api/items/import", "POST", { categoryId: outfitsCat, libraryItemIds: [libShirt._id] });
assert.equal(r.j.added.length, 0); assert.equal(r.j.skipped, 1, "no duplicates");
assert.equal((await b("/api/items/import", "POST", { categoryId: outfitsCat, libraryItemIds: [libShirt._id] })).s, 404, "import isolated");
await a(`/api/library/${libShirt._id}`, "DELETE");
assert.ok((await a(`/api/items?categoryId=${outfitsCat}`)).j.some(i => i.name === "Lib shirt"), "package copy kept");

// logout
await a("/api/session", "DELETE");
assert.equal((await a("/api/packages")).s, 401, "logged out");
// same username logs back into same data
await a("/api/session", "POST", { username: "ims" });
assert.equal((await a("/api/packages")).j.length, 1, "data persists");
console.log("ALL API TESTS PASSED");
