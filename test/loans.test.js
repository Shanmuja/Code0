import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../server/app.js";
import { isCalendarDate } from "../server/loan.js";

let mongo;
let app;

before(async () => {
  if (process.env.MONGODB_TEST_URI) {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  } else {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  }
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test("isCalendarDate accepts leap days and rejects invalid dates", () => {
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(isCalendarDate("2023-02-29"), false);
  assert.equal(isCalendarDate("2024-13-01"), false);
});

test("creates and lists a trimmed loan", async () => {
  const created = await request(app).post("/api/loans").send({
    item: "  HDMI adapter  ",
    borrower: "  Lab Team A  ",
    dueDate: "2027-01-20",
    returnedAt: "2020-01-01"
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.item, "HDMI adapter");
  assert.equal(created.body.borrower, "Lab Team A");
  assert.equal(created.body.returnedAt, null);

  const listed = await request(app).get("/api/loans");
  assert.equal(listed.status, 200);
  assert.equal(listed.body[0].item, "HDMI adapter");
});

test("rejects invalid names and calendar dates", async () => {
  const responses = await Promise.all([
    request(app).post("/api/loans").send({ item: "   ", borrower: "Team", dueDate: "2027-01-20" }),
    request(app).post("/api/loans").send({ item: "Camera", borrower: 42, dueDate: "2027-01-20" }),
    request(app).post("/api/loans").send({ item: "Camera", borrower: "Team", dueDate: "2023-02-29" })
  ]);
  responses.forEach((response) => assert.equal(response.status, 400));
});

test("concurrent returns preserve the first timestamp", async () => {
  const created = await request(app).post("/api/loans").send({
    item: "Tripod", borrower: "Media Club", dueDate: "2027-01-15"
  });
  const [first, second] = await Promise.all([
    request(app).patch(`/api/loans/${created.body._id}/return`),
    request(app).patch(`/api/loans/${created.body._id}/return`)
  ]);
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.equal(first.body.returnedAt, second.body.returnedAt);
  const listed = await request(app).get("/api/loans");
  const saved = listed.body.find((loan) => loan._id === created.body._id);
  assert.equal(saved.returnedAt, first.body.returnedAt);
});

test("handles malformed IDs, missing loans, malformed JSON, and oversized bodies", async () => {
  assert.equal((await request(app).patch("/api/loans/not-an-id/return")).status, 400);
  const missingId = new mongoose.Types.ObjectId();
  assert.equal((await request(app).patch(`/api/loans/${missingId}/return`)).status, 404);
  assert.equal((await request(app).post("/api/loans").set("Content-Type", "application/json").send("{")).status, 400);
  assert.equal((await request(app).post("/api/loans").send({ item: "x".repeat(20000), borrower: "Team", dueDate: "2027-01-20" })).status, 413);
});
