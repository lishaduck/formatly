import path from "node:path";
import { describe, expect, it, vi } from "vitest";

import { formatTextOxfmt } from "./formatTextOxfmt.ts";

const mockRunPackageFormatterTextCommand = vi.fn();

vi.mock("./runFormatterCommand.ts", () => ({
	get runPackageFormatterTextCommand() {
		return mockRunPackageFormatterTextCommand;
	},
}));

const options = {
	cwd: path.resolve("project"),
	filePath: path.resolve("project", "image.svg"),
	text: "<svg/>",
};

describe(formatTextOxfmt, () => {
	it("resolves with the original text as unsupported when oxfmt doesn't support the file type", async () => {
		mockRunPackageFormatterTextCommand.mockResolvedValueOnce({
			error: new Error(
				"oxfmt exited with code 1.\nUnsupported file type for stdin-filepath",
			),
		});

		const result = await formatTextOxfmt(options);

		expect(result).toEqual({ formatted: "<svg/>", unsupported: true });
	});

	it("resolves with other errors", async () => {
		const error = new Error("oxfmt exited with code 1.\nUnexpected token");
		mockRunPackageFormatterTextCommand.mockResolvedValueOnce({ error });

		const result = await formatTextOxfmt(options);

		expect(result).toEqual({ error });
	});
});
