import { describe, expect, expectTypeOf, it } from "bun:test";
import { toKebabCase } from "../../src/core/toKebabCase";

describe("toKebabCase", () => {
	describe("string conversion", () => {
		it("converts camelCase to kebab-case", () => {
			expect(toKebabCase("userId")).toBe("user-id");
			expect(toKebabCase("userName")).toBe("user-name");
		});

		it("converts PascalCase to kebab-case", () => {
			expect(toKebabCase("UserId")).toBe("user-id");
			expect(toKebabCase("UserName")).toBe("user-name");
		});

		it("converts snake_case to kebab-case", () => {
			expect(toKebabCase("user_id")).toBe("user-id");
			expect(toKebabCase("user_name")).toBe("user-name");
		});

		describe("acronym handling", () => {
			it("converts UPPER_CASE with acronyms to kebab-case", () => {
				expect(toKebabCase("HTML_PARSER")).toBe("html-parser");
				expect(toKebabCase("API_KEY")).toBe("api-key");
			});

			it("converts PascalCase with acronyms to kebab-case", () => {
				expect(toKebabCase("HTMLParser")).toBe("html-parser");
				expect(toKebabCase("XMLHttpRequest")).toBe("xml-http-request");
			});

			it("converts camelCase with acronyms to kebab-case", () => {
				expect(toKebabCase("getAPIResponse")).toBe("get-api-response");
				expect(toKebabCase("parseHTML")).toBe("parse-html");
			});
		});
	});

	describe("object conversion", () => {
		it("converts keys of nested objects in unions and arrays", () => {
			const input = {} as {
				priceChange: { changeAmount: number } | null;
				saleInfo: { salePrice: number } | undefined;
				productList: ({ productName: string } | null)[];
				tagNames: string[];
			};
			expectTypeOf(toKebabCase(input)).toEqualTypeOf<{
				"price-change": { "change-amount": number } | null;
				"sale-info": { "sale-price": number } | undefined;
				"product-list": ({ "product-name": string } | null)[];
				"tag-names": string[];
			}>();
		});

		it("keeps the index signature of Record<string, T>", () => {
			const input: Record<string, string | string[] | undefined> = {
				user_id: "1",
			};
			const result = toKebabCase(input);
			expectTypeOf(result).toEqualTypeOf<
				Record<string, string | string[] | undefined>
			>();
		});

		it("converts object keys to kebab-case", () => {
			const input = { userId: 1, userName: "John" };
			const result = toKebabCase(input);
			expect(result).toEqual({ "user-id": 1, "user-name": "John" });
		});

		it("converts nested objects", () => {
			const input = { userInfo: { userName: "John" } };
			const result = toKebabCase(input);
			expect(result).toEqual({ "user-info": { "user-name": "John" } });
		});

		it("converts nested arrays", () => {
			const input = [{ userName: "John" }, { userName: "Jane" }];
			const result = toKebabCase(input);
			expect(result).toEqual([
				{ "user-name": "John" },
				{ "user-name": "Jane" },
			]);
		});
	});

	it("returns non-string and non-object values as-is", () => {
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toKebabCase(123)).toBe(123);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toKebabCase(null)).toBe(null);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toKebabCase(undefined)).toBe(undefined);
	});
});
