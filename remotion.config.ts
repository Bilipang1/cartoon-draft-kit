import {Config} from '@remotion/cli/config';

// 16 tabs lost the WebGL context on the full WW2 render (GPU memory): every tab holds whole worlds and 4K shadow maps
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer('angle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
// each browser tab builds the whole world on its first frame, far over the default 30 s when tabs start together
Config.setDelayRenderTimeoutInMilliseconds(180000);
