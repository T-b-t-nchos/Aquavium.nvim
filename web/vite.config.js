import fs from "node:fs";
import path from "node:path";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = import.meta.dirname;
const structuredDataDir = resolve(root, "structured-data");

function structuredDataPlugin() {
    return {
        name: "structured-data",

        transformIndexHtml: {
            order: "pre",

            handler(html) {
                const pattern =
                    /<json-ld\b(?=[^>]*\bsrc\s*=\s*(["'])(.*?)\1)[^>]*>(?:\s*<\/json-ld\s*>)?/gi;

                return html.replace(pattern, (match, _quote, src) => {
                    let decodedSrc;

                    try {
                        decodedSrc = decodeURIComponent(src);
                    } catch {
                        throw new Error(
                            `[structured-data] Invalid URL encoding: ${src}`,
                        );
                    }

                    if (
                        !decodedSrc.startsWith("/structured-data/") ||
                        decodedSrc.includes("?") ||
                        decodedSrc.includes("#")
                    ) {
                        throw new Error(
                            `[structured-data] Invalid src: ${src}`,
                        );
                    }

                    const filePath = resolve(root, `.${decodedSrc}`);

                    if (
                        !filePath.startsWith(structuredDataDir + path.sep)
                    ) {
                        throw new Error(
                            `[structured-data] Path traversal is not allowed: ${src}`,
                        );
                    }

                    if (path.extname(filePath).toLowerCase() !== ".json") {
                        throw new Error(
                            `[structured-data] Only JSON files are supported: ${src}`,
                        );
                    }

                    if (!fs.existsSync(filePath)) {
                        throw new Error(
                            `[structured-data] File not found: ${src}`,
                        );
                    }

                    let content;

                    try {
                        content = fs.readFileSync(filePath, "utf8");
                    } catch (error) {
                        throw new Error(
                            `[structured-data] Failed to read ${src}: ${error.message}`,
                        );
                    }

                    let data;

                    try {
                        data = JSON.parse(content);
                    } catch (error) {
                        throw new Error(
                            `[structured-data] Failed to parse ${src}: ${error.message}`,
                        );
                    }

                    const json = JSON.stringify(data, null, 4)
                        .replace(/</g, "\\u003c");

                    return [
                        '<script type="application/ld+json">',
                        json,
                        "</script>",
                    ].join("\n");
                });
            },
        },
    };
}

export default defineConfig({
    plugins: [
        structuredDataPlugin(),
    ],

    input: {
        main: resolve(root, "index.html"),
        links: resolve(root, "links/index.html"),
    },
});

