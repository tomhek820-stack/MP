# Supertonic 3 model license notice

- Model weights: BigScience OpenRAIL-M. Section 5 and Attachment A impose use restrictions; this is not an unrestricted MIT license.
- sherpa-onnx runtime and int8 conversion: sherpa-onnx project (Apache-2.0). This does not replace the upstream model-weight license.
- Supertonic sample code: MIT; this does not change the model license.
- CI downloads model weights at build time and does not commit them to this repository. The upstream license is downloaded alongside the weights and included in the artifact.
- Arabic language code: ar. Preset speaker ID: 5 (M1 in the sherpa-onnx model pack). Generated speech is synthetic.
- Review the complete current OpenRAIL-M license and prohibited-use list before public/commercial distribution. No additional rights are granted by this workflow.

Primary sources:
https://huggingface.co/Supertone/supertonic-3
https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE
https://k2-fsa.github.io/sherpa/onnx/tts/supertonic.html
https://github.com/k2-fsa/sherpa-onnx
