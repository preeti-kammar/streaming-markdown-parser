const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;

let currentContainer: HTMLElement | null = null;

// ---------- STATE ----------
let state: "TEXT" | "INLINE_CODE" | "CODE_BLOCK" = "TEXT";
let backtickCount = 0;
let currentTextNode: Text | null = null;
let currentCodeElement: HTMLElement | null = null;

// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer')!;

    const tokens: string[] = [];
    let remainingMarkdown = blogpostMarkdown;

    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}

/*
Please edit the addToken method to support at least inline codeblocks and codeblocks.
*/
function addToken(token: string) {
    if (!currentContainer) return;

    for (let i = 0; i < token.length; i++) {
        const char = token[i];

        if (char === "`") {
            backtickCount++;

            // start inline code
            if (backtickCount === 1 && state === "TEXT") {
                startInlineCode();
                continue;
            }

            // end inline code
            if (backtickCount === 1 && state === "INLINE_CODE") {
                endInlineCode();
                continue;
            }

            // start code block
            if (backtickCount === 3 && state === "TEXT") {
                startCodeBlock();
                backtickCount = 0;
                continue;
            }

            // end code block
            if (backtickCount === 3 && state === "CODE_BLOCK") {
                endCodeBlock();
                backtickCount = 0;
                continue;
            }

            continue;
        }

        backtickCount = 0;

        if (state === "TEXT") {
            appendText(char);
        } else {
            appendCode(char);
        }
    }
}

// ---------- HELPERS ----------
function appendText(char: string) {
    if (!currentTextNode) {
        currentTextNode = document.createTextNode("");
        currentContainer!.appendChild(currentTextNode);
    }
    currentTextNode.textContent += char;
}

function startInlineCode() {
    state = "INLINE_CODE";
    currentTextNode = null;

    const code = document.createElement("code");
    code.style.background = "#eee";
    code.style.padding = "2px 4px";
    code.style.borderRadius = "4px";

    currentContainer!.appendChild(code);
    currentCodeElement = code;
}

function endInlineCode() {
    state = "TEXT";
    currentCodeElement = null;
}

function startCodeBlock() {
    state = "CODE_BLOCK";
    currentTextNode = null;

    const pre = document.createElement("pre");
    const code = document.createElement("code");

    pre.style.background = "#f5f5f5";
    pre.style.padding = "8px";
    pre.style.borderRadius = "6px";

    pre.appendChild(code);
    currentContainer!.appendChild(pre);
    currentCodeElement = code;
}

function endCodeBlock() {
    state = "TEXT";
    currentCodeElement = null;
}

function appendCode(char: string) {
    if (currentCodeElement) {
        currentCodeElement.textContent += char;
    }
}
