import { describe, expect, expectTypeOf, it } from "bun:test";
import { toCamelCase } from "../../src/core/toCamelCase";

describe("toCamelCase", () => {
	describe("string conversion", () => {
		it("converts snake_case to camelCase", () => {
			expect(toCamelCase("user_id")).toBe("userId");
			expect(toCamelCase("user_name")).toBe("userName");
		});

		it("converts kebab-case to camelCase", () => {
			expect(toCamelCase("user-id")).toBe("userId");
			expect(toCamelCase("user-name")).toBe("userName");
		});

		it("converts PascalCase to camelCase", () => {
			expect(toCamelCase("UserId")).toBe("userId");
			expect(toCamelCase("UserName")).toBe("userName");
		});

		describe("acronym handling", () => {
			it("converts UPPER_CASE with acronyms to camelCase", () => {
				expect(toCamelCase("HTML_PARSER")).toBe("htmlParser");
				expect(toCamelCase("API_KEY")).toBe("apiKey");
			});

			it("converts PascalCase with acronyms to camelCase", () => {
				expect(toCamelCase("HTMLParser")).toBe("htmlParser");
				expect(toCamelCase("XMLHttpRequest")).toBe("xmlHttpRequest");
			});

			it("converts camelCase with acronyms to normalized camelCase", () => {
				expect(toCamelCase("getAPIResponse")).toBe("getApiResponse");
				expect(toCamelCase("parseHTML")).toBe("parseHtml");
			});
		});
	});

	describe("object conversion", () => {
		it("converts keys of nested objects in unions and arrays", () => {
			const input = {} as {
				price_change: { change_amount: number } | null;
				sale_info: { sale_price: number } | undefined;
				product_list: ({ product_name: string } | null)[];
				tag_names: string[];
			};
			expectTypeOf(toCamelCase(input)).toEqualTypeOf<{
				priceChange: { changeAmount: number } | null;
				saleInfo: { salePrice: number } | undefined;
				productList: ({ productName: string } | null)[];
				tagNames: string[];
			}>();
		});

		it("keeps the index signature of Record<string, T>", () => {
			const input: Record<string, string | string[] | undefined> = {
				user_id: "1",
			};
			const result = toCamelCase(input);
			expectTypeOf(result).toEqualTypeOf<
				Record<string, string | string[] | undefined>
			>();
		});

		it("converts object keys to camelCase", () => {
			const input = { user_id: 1, user_name: "John" };
			const result = toCamelCase(input);
			expect(result).toEqual({ userId: 1, userName: "John" });
		});

		it("converts nested objects", () => {
			const input = { user_info: { user_name: "John" } };
			const result = toCamelCase(input);
			expect(result).toEqual({ userInfo: { userName: "John" } });
		});

		it("converts nested arrays", () => {
			const input = [{ user_name: "John" }, { user_name: "Jane" }];
			const result = toCamelCase(input);
			expect(result).toEqual([{ userName: "John" }, { userName: "Jane" }]);
		});

		it("preserves string values in arrays", () => {
			const input = { redirect_uris: ["https://example.com/callback"] };
			const result = toCamelCase(input);
			expect(result).toEqual({
				redirectUris: ["https://example.com/callback"],
			});
		});
	});

	it("returns non-string and non-object values as-is", () => {
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toCamelCase(123)).toBe(123);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toCamelCase(null)).toBe(null);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toCamelCase(undefined)).toBe(undefined);
	});
});
