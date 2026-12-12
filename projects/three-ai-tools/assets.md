# Asset provenance

All files are copied at render time from the private asset catalog repository using the GitHub Actions secret `FDHL_TOKEN`. The workflow verifies each selected file against the corresponding `catalog/*.txt` index before copying.

| Local file | Source | License |
|---|---|---|
| `notebooklm.svg` | `vendor/brands/simple-icons__simple-icons/icons/notebooklm.svg` | CC0 1.0 (Simple Icons) |
| `ollama.svg` | `vendor/brands/simple-icons__simple-icons/icons/ollama.svg` | CC0 1.0 (Simple Icons) |
| `audio-waveform.svg`, `book-open-text.svg`, `file-text.svg`, `server.svg`, `cloud-off.svg` | `vendor/icons/lucide-icons__lucide/icons/` | ISC (Lucide) |
| `Cairo[slnt,wght].ttf` | `vendor/fonts/google__fonts/ofl/cairo/` | SIL Open Font License 1.1 |

The render artifact includes the license texts copied from the source repository. The Whisper wordmark is typographic only; no unofficial logo is presented as an official mark.
