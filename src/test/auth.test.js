const request = require("supertest");
const app = require("../app");
require("./setup");

describe("Auth Routes", () => {
  test("Register User", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "12345678",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.email).toBe("test@example.com");
  });

  test("Login User", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "12345678",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe("test@example.com");
  });
});


test("Get Current User (Protected)", async () => {
  const login = await request(app).post("/api/auth/login").send({
    email: "test@example.com",
    password: "12345678",
  });

  const cookie = login.headers["set-cookie"];

  const res = await request(app).get("/api/auth/me").set("Cookie", cookie);

  expect(res.statusCode).toBe(200);
  expect(res.body.data.user.email).toBe("test@example.com");
});