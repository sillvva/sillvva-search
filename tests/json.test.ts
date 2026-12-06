import { JSONSearchParser } from "../src/json";

interface Item {
	id: number;
	name: string | null;
	score?: number | null;
	active?: boolean | null;
	created?: Date | null;
}

describe("JSONSearchParser", () => {
	describe("Sorting with null and undefined values", () => {
		const items: Item[] = [
			{ id: 1, name: "Charlie", score: 20, active: false, created: new Date("2024-06-01") },
			{ id: 2, name: null, score: null, active: null, created: null },
			{ id: 3, name: "Alice", score: 10, active: true, created: new Date("2024-01-01") },
			{ id: 4, name: "Zara", score: 30, active: false, created: new Date("2025-01-01") },
			{ id: 5, name: null, score: undefined, active: undefined, created: undefined }
		];

		it("should sort null string values last when sorting ascending (including strings after 'Infinity')", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });
			const result = parser.filter("asc:name");

			expect(result.map((i) => i.name)).toEqual(["Alice", "Charlie", "Zara", null, null]);
		});

		it("should sort null string values last when sorting descending", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });
			const result = parser.filter("desc:name");

			expect(result.map((i) => i.name)).toEqual(["Zara", "Charlie", "Alice", null, null]);
		});

		it("should sort null and undefined numeric values last when sorting ascending", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });
			const result = parser.filter("asc:score");

			expect(result.slice(0, 3).map((i) => i.score)).toEqual([10, 20, 30]);
			expect(result.slice(3).every((i) => i.score === null || i.score === undefined)).toBe(true);
		});

		it("should sort null and undefined numeric values last when sorting descending", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });
			const result = parser.filter("desc:score");

			expect(result.slice(0, 3).map((i) => i.score)).toEqual([30, 20, 10]);
			expect(result.slice(3).every((i) => i.score === null || i.score === undefined)).toBe(true);
		});

		it("should sort null and undefined boolean values last regardless of direction", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });

			const ascResult = parser.filter("asc:active");
			expect(ascResult.slice(0, 3).map((i) => i.active)).toEqual([true, false, false]);
			expect(ascResult.slice(3).every((i) => i.active === null || i.active === undefined)).toBe(true);

			const descResult = parser.filter("desc:active");
			expect(descResult.slice(0, 3).map((i) => i.active)).toEqual([false, false, true]);
			expect(descResult.slice(3).every((i) => i.active === null || i.active === undefined)).toBe(true);
		});

		it("should sort null and undefined Date values last regardless of direction", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });

			const ascResult = parser.filter("asc:created");
			expect(ascResult.slice(0, 3).map((i) => i.created?.toISOString())).toEqual([
				"2024-01-01T00:00:00.000Z",
				"2024-06-01T00:00:00.000Z",
				"2025-01-01T00:00:00.000Z"
			]);
			expect(ascResult.slice(3).every((i) => i.created === null || i.created === undefined)).toBe(true);

			const descResult = parser.filter("desc:created");
			expect(descResult.slice(0, 3).map((i) => i.created?.toISOString())).toEqual([
				"2025-01-01T00:00:00.000Z",
				"2024-06-01T00:00:00.000Z",
				"2024-01-01T00:00:00.000Z"
			]);
			expect(descResult.slice(3).every((i) => i.created === null || i.created === undefined)).toBe(true);
		});

		it("should fall through to secondary sort condition when both primary values are null", () => {
			const parser = new JSONSearchParser(items, { validKeys: ["id", "name", "score", "active", "created"] });

			const ascSecondary = parser.filter("desc:name asc:id");
			expect(ascSecondary.map((i) => ({ id: i.id, name: i.name }))).toEqual([
				{ id: 4, name: "Zara" },
				{ id: 1, name: "Charlie" },
				{ id: 3, name: "Alice" },
				{ id: 2, name: null },
				{ id: 5, name: null }
			]);

			const descSecondary = parser.filter("desc:name desc:id");
			expect(descSecondary.map((i) => ({ id: i.id, name: i.name }))).toEqual([
				{ id: 4, name: "Zara" },
				{ id: 1, name: "Charlie" },
				{ id: 3, name: "Alice" },
				{ id: 5, name: null },
				{ id: 2, name: null }
			]);
		});

		it("should handle arrays where all values for the sort key are null", () => {
			const allNull = [
				{ id: 2, name: null },
				{ id: 1, name: null }
			];
			const parser = new JSONSearchParser(allNull, { validKeys: ["id", "name"] });

			expect(parser.filter("asc:name asc:id").map((i) => i.id)).toEqual([1, 2]);
			expect(parser.filter("desc:name asc:id").map((i) => i.id)).toEqual([1, 2]);
		});
	});
});
