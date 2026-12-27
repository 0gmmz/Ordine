import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePage } from "./page.ts";

describe("parsePage", () => {
  it("trunca decimales a un entero positivo", () => {
    assert.equal(parsePage("2.7"), 2);
    assert.equal(parsePage(2.7), 2);
  });

  it("usa 1 cuando el valor no es una página válida", () => {
    assert.equal(parsePage("abc"), 1);
    assert.equal(parsePage("0"), 1);
    assert.equal(parsePage("-3"), 1);
    assert.equal(parsePage(""), 1);
    assert.equal(parsePage(undefined), 1);
  });

  it("conserva enteros positivos", () => {
    assert.equal(parsePage("3"), 3);
    assert.equal(parsePage(4), 4);
  });
});
