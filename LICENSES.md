# Third-party license review

Reviewed against official project license pages on 2026-12-12.

| Component | License model | Notes |
|---|---|---|
| Remotion / @remotion/cli / @remotion/three | Proprietary Remotion License (source-available) | Not OSI open source. Free license eligibility applies to individuals, teams up to 3, qualifying non-profits, and evaluation; otherwise company licensing may be required. Read https://www.remotion.dev/docs/license |
| Three.js | MIT | Include copyright and license notice when redistributing substantial portions. https://threejs.org/license/ |
| Blender | GNU GPL | Blender is GPL-licensed software; artwork rendered with Blender remains the creator's property. https://www.blender.org/about/license/ |
| React / React DOM | MIT | Verify installed package metadata and preserve notices. |
| React Three Fiber | MIT | Verify installed package metadata and preserve notices. |
| TypeScript | Apache-2.0 | Verify installed package metadata and preserve notices. |
| FFmpeg | LGPL/GPL build-dependent | Ubuntu package build configuration determines the effective license; H.264 codec patent obligations are separate. |

This is a preliminary dependency review, not legal advice. Before distributing binaries or the production system, generate an exact dependency license inventory from the lockfile and inspect the FFmpeg build configuration.
