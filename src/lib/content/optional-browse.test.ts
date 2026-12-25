import { describe, expect, it, vi } from "vitest";
import { io } from "next/cache";
import { SaleorDataError } from "@/lib/saleor";
import { optionalBrowse } from "./optional-browse";

vi.mock("next/cache", () => ({ io: vi.fn() }));

describe("optional browse content", () => {
	it("only degrades the current render and reads again after recovery", async () => {
		const error = new SaleorDataError({ type: "http", message: "busy", statusCode: 503, isRetryable: true });
		await expect(optionalBrowse(Promise.reject(error))).resolves.toBeNull();
		expect(io).toHaveBeenCalledOnce();
		await expect(optionalBrowse(Promise.resolve("menu"))).resolves.toBe("menu");
	});
	it.each([
		new Error("unexpected"),
		new SaleorDataError({ type: "http", message: "denied", statusCode: 403, isRetryable: false }),
	])("preserves other failures", async (error) => {
		await expect(optionalBrowse(Promise.reject(error))).rejects.toBe(error);
	});
});
