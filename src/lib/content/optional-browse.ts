import { io } from "next/cache";
import { SaleorDataError } from "@/lib/saleor";

/** Use at render boundaries only. Cached reads must still throw so recovery is immediate. */
export async function optionalBrowse<T>(read: Promise<T>): Promise<T | null> {
	try {
		return await read;
	} catch (error) {
		if (
			!(
				error instanceof SaleorDataError &&
				error.type === "http" &&
				error.isRetryable &&
				error.graphqlError.statusCode === 503
			)
		)
			throw error;
		await io();
		console.warn("[browse] Optional content unavailable (503)");
		return null;
	}
}
