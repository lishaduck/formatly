import { FormatterTextRunner } from "../types.ts";
import { runPackageFormatterTextCommand } from "./runFormatterCommand.ts";

export const formatTextOxfmt: FormatterTextRunner = async (options) => {
	const result = await runPackageFormatterTextCommand(
		{
			args: (filePath) => ["--stdin-filepath", filePath],
			command: "oxfmt",
		},
		options,
	);

	// oxfmt has no way to skip unknown files when reading stdin.
	return result.error?.message.includes(
		"Unsupported file type for stdin-filepath",
	)
		? { formatted: options.text, unsupported: true }
		: result;
};
