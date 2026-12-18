import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { formatTextOxfmt } from "./formatTextOxfmt.ts";

let directory: string;

beforeEach(async () => {
	directory = await fs.mkdtemp(path.join(os.tmpdir(), "formatly-"));

	await fs.symlink(
		path.resolve("node_modules"),
		path.join(directory, "node_modules"),
		"junction",
	);
});

afterEach(async () => {
	await fs.rm(directory, { force: true, recursive: true });
});

describe("formatTextOxfmt (integration)", () => {
	it("formats a supported file", async () => {
		const result = await formatTextOxfmt({
			cwd: directory,
			filePath: path.join(directory, "index.ts"),
			text: "const value   =   1\n",
		});

		expect(result).toEqual({ formatted: "const value = 1;\n" });
	});

	it("resolves with the original text as unsupported for a file type oxfmt can't format", async () => {
		const text = "some data\n";

		const result = await formatTextOxfmt({
			cwd: directory,
			filePath: path.join(directory, "data.unknown"),
			text,
		});

		expect(result).toEqual({ formatted: text, unsupported: true });
	});

	it("resolves with an error for a supported file that can't be parsed", async () => {
		const result = await formatTextOxfmt({
			cwd: directory,
			filePath: path.join(directory, "index.ts"),
			text: "const invalid =",
		});

		expect(result).toEqual({ error: expect.any(Error) });
	});
});
