# Sprockets Support

VS Code extension that brings Sprockets asset pipeline tooling to **legacy Rails 4.x / Ruby 2.x** projects — filling the gap left by modern extensions that only target Webpacker or Rails 6+.

## Features

- **Directive autocomplete** — suggests `//= require`, `//= require_tree`, `//= stub`, `*= require`, and all other Sprockets directives as you type.
- **File & directory autocomplete** — after a directive, lists the assets available in your load paths (`app/assets`, `vendor/assets`, `lib/assets`) using Sprockets logical paths.
- **Go to Definition** — `F12` / `Ctrl+Click` on any required path jumps to that file.
- **Hover documentation** — hover over any directive keyword to read what it does.
- **Snippets** — Ruby 2.x and Rails 4.x code snippets for `.rb` files.

### Supported file types

| Language | Extensions |
|---|---|
| JavaScript | `.js`, `.js.erb`, `.jsx` |
| CoffeeScript | `.coffee`, `.coffee.erb` |
| CSS | `.css`, `.css.erb` |
| SCSS | `.scss` |
| LESS | `.less` |

## Installation

The extension is distributed as a `.vsix` package. Download the latest `sprockets-support-x.x.x.vsix` from the [Releases](../../releases) page, then choose one of the methods below.

### From the VS Code UI

1. Open VS Code.
2. Go to the **Extensions** panel (`Ctrl+Shift+X`).
3. Click the **`···`** menu (top-right of the panel) → **Install from VSIX…**
4. Select the downloaded `.vsix` file.
5. Reload when prompted.

### From the terminal

```bash
code --install-extension sprockets-support-1.0.0.vsix
```

### Installing into a specific profile

VS Code profiles let you keep separate sets of extensions. To install into a profile other than the default:

**From the UI:**
1. Switch to the target profile: bottom-left gear icon → **Profiles** → select the profile.
2. Follow the _From the VS Code UI_ steps above — the extension will be scoped to that profile.

**From the terminal:**
```bash
code --profile "MyProfileName" --install-extension sprockets-support-1.0.0.vsix
```

Replace `"MyProfileName"` with the exact name of your profile.

> **Tip:** You can create a dedicated `Rails Legacy` profile with only the extensions needed for older projects and switch to it per workspace, keeping your main profile clean.

## Requirements

- VS Code `1.80.0` or later.
- A Rails project that uses the Sprockets asset pipeline (typically Rails ≤ 5.x).

## Extension settings

This extension has no configuration options — it activates automatically on asset files inside `**/assets/**` directories.

## License

MIT
