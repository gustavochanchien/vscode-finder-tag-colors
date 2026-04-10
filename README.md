# Finder Folder Colors

Colors files and folders in VS Code's Explorer to match their macOS Finder tag colors — so your workspace organization carries over seamlessly from Finder.

## Features

- Automatically reads Finder tag metadata from files and folders
- Applies matching colors in the VS Code Explorer sidebar
- Supports all 7 built-in Finder tag colors: Gray, Green, Purple, Blue, Yellow, Red, and Orange
- Optional dot badge (●) next to tagged items
- Works in real-time — refreshes when tags change

## Requirements

- macOS only (reads macOS extended attributes for Finder tag data)
- VS Code 1.75.0 or later

## Extension Settings

| Setting | Default | Description |
|---|---|---|
| `finderTagColors.showBadge` | `true` | Show a ● dot badge next to tagged files and folders |
| `finderTagColors.tagSelection` | `last` | Which tag color to use when multiple tags are applied (`first`, `second`, `secondToLast`, `last`) |
| `finderTagColors.applyTo` | `both` | Apply colors to `both`, `foldersOnly`, or `filesOnly` |

## Commands

- **Finder Tag Colors: Refresh** — manually re-scan and reapply tag colors

## How It Works

Finder stores tag information in a macOS extended attribute (`com.apple.metadata:_kMDItemUserTags`) on each file and folder. This extension reads that attribute using native macOS tooling and maps the tag color names to VS Code's file decoration color API.

## License

MIT
