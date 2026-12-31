import { Composition, registerRoot } from 'remotion';
import { Film } from './Film';
registerRoot(() => <Composition id="Film" component={Film} fps={60} durationInFrames={1740} width={1920} height={1080} />);
