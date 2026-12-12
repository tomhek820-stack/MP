import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  OffthreadVideo
} from 'remotion';

type Props = {
  title: string;
  subtitle: string;
  durationSeconds: number;
};

const Typography: React.FC<Props> = ({title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 85}
  });

  const opacity = interpolate(
    frame,
    [0, 20, 300, 360],
    [0, 1, 1, 0],
    {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'}
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        color: 'white',
        opacity,
        padding: 50
      }}
    >
      <div style={{
        fontSize: 76,
        fontWeight: 900,
        letterSpacing: 5,
        transform: `translateY(${120 * (1-entrance)}px) scale(${0.8+0.2*entrance})`,
        textShadow: '0 0 30px #9365ff, 0 0 80px #5629bd'
      }}>
        {title}
      </div>
      <div style={{
        fontSize: 27,
        marginTop: 28,
        letterSpacing: 8,
        color: '#d5caff',
        opacity: entrance
      }}>
        {subtitle}
      </div>
      <div style={{
        width: `${Math.min(700,frame*5)}px`,
        height: 3,
        marginTop: 45,
        background: '#a58aff',
        boxShadow: '0 0 20px #865bff'
      }}/>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC<Props> = (props) => {
  const frames = Math.max(90,Math.min(900,props.durationSeconds*30));

  return (
    <AbsoluteFill style={{backgroundColor:'#080816'}}>
      <Sequence from={0} durationInFrames={frames}>
        <OffthreadVideo
          src={staticFile('scene3d.mp4')}
          muted
          loop
          style={{width:'100%',height:'100%',objectFit:'cover'}}
        />
      </Sequence>
      <Sequence from={0} durationInFrames={frames}>
        <Typography {...props}/>
      </Sequence>
    </AbsoluteFill>
  );
};
