import React from 'react';
import {Composition} from 'remotion';
import {MainVideo} from './Video';

export const Root: React.FC = () => (
  <Composition
    id="MainVideo"
    component={MainVideo}
    durationInFrames={450}
    fps={30}
    width={1280}
    height={720}
    defaultProps={{
      title: 'CREATE YOUR FUTURE',
      subtitle: 'AI MOTION PRODUCTION',
      durationSeconds: 15
    }}
  />
);
