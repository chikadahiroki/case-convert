import { describe, expect, expectTypeOf, it } from "bun:test";
import { toPascalCase } from "../../src/core/toPascalCase";

describe("toPascalCase", () => {
	describe("string conversion", () => {
		it("converts snake_case to PascalCase", () => {
			expect(toPascalCase("user_id")).toBe("UserId");
			expect(toPascalCase("user_name")).toBe("UserName");
		});

		it("converts kebab-case to PascalCase", () => {
			expect(toPascalCase("user-id")).toBe("UserId");
			expect(toPascalCase("user-name")).toBe("UserName");
		});

		it("converts camelCase to PascalCase", () => {
			expect(toPascalCase("userId")).toBe("UserId");
			expect(toPascalCase("userName")).toBe("UserName");
		});

		describe("acronym handling", () => {
			it("converts UPPER_CASE with acronyms to PascalCase", () => {
				expect(toPascalCase("HTML_PARSER")).toBe("HtmlParser");
				expect(toPascalCase("API_KEY")).toBe("ApiKey");
			});

			it("converts PascalCase with acronyms to normalized PascalCase", () => {
				expect(toPascalCase("HTMLParser")).toBe("HtmlParser");
				expect(toPascalCase("XMLHttpRequest")).toBe("XmlHttpRequest");
			});

			it("converts camelCase with acronyms to PascalCase", () => {
				expect(toPascalCase("getAPIResponse")).toBe("GetApiResponse");
				expect(toPascalCase("parseHTML")).toBe("ParseHtml");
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
			expectTypeOf(toPascalCase(input)).toEqualTypeOf<{
				PriceChange: { ChangeAmount: number } | null;
				SaleInfo: { SalePrice: number } | undefined;
				ProductList: ({ ProductName: string } | null)[];
				TagNames: string[];
			}>();
		});

		it("keeps the index signature of Record<string, T>", () => {
			const input: Record<string, string | string[] | undefined> = {
				user_id: "1",
			};
			const result = toPascalCase(input);
			expectTypeOf(result).toEqualTypeOf<
				Record<string, string | string[] | undefined>
			>();
		});

		it("converts object keys to PascalCase", () => {
			const input = { userId: 1, userName: "John" };
			const result = toPascalCase(input);
			expect(result).toEqual({ UserId: 1, UserName: "John" });
		});

		it("converts nested objects", () => {
			const input = { user_info: { user_name: "John" } };
			const result = toPascalCase(input);
			expect(result).toEqual({ UserInfo: { UserName: "John" } });
		});

		it("converts nested arrays", () => {
			const input = [{ user_name: "John" }, { user_name: "Jane" }];
			const result = toPascalCase(input);
			expect(result).toEqual([{ UserName: "John" }, { UserName: "Jane" }]);
		});
	});

	it("returns non-string and non-object values as-is", () => {
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toPascalCase(123)).toBe(123);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toPascalCase(null)).toBe(null);
		// @ts-expect-error testing runtime behavior with invalid input
		expect(toPascalCase(undefined)).toBe(undefined);
	});
});
