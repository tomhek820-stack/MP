# Asset provenance

The selected assets were located through the indexed files in `fdhl/catalog/` and copied from `tomhek820-stack/fdhl` into this project only after verifying their exact catalog entries and license files.

The MP Actions runner did not receive the requested `FDHL_TOKEN` secret (GitHub reported `Input required and not supplied: token`). The connected GitHub repository access was therefore used to copy the selected source files directly into this project. The render job now uses these pinned project-local copies and does not need a cross-repository token.

| Local file | Exact FDHL source path | License |
|---|---|---|
| `notebooklm.svg` | `vendor/brands/simple-icons__simple-icons/icons/notebooklm.svg` | CC0 1.0 |
| `ollama.svg` | `vendor/brands/simple-icons__simple-icons/icons/ollama.svg` | CC0 1.0 |
| `audio-waveform.svg`, `book-open-text.svg`, `file-text.svg`, `server.svg`, `cloud-off.svg` | `vendor/icons/lucide-icons__lucide/icons/` | ISC |
| `Cairo.ttf.base64` (decoded during render) | `vendor/fonts/google__fonts/ofl/cairo/Cairo[slnt,wght].ttf` | SIL Open Font License 1.1 |

Source snapshots recorded in FDHL `SOURCES.md`: Simple Icons `7dad6e3`, Lucide `bc3f401`, Google Fonts `97b86ff`.

The render artifact includes the original license texts copied from FDHL. Whisper is represented by a generic waveform icon and a text label, not an unofficial logo. All product panels are original symbolic graphics, not screenshots or replicas.
