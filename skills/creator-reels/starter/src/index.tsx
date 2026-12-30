import { Composition, registerRoot } from 'remotion';
import { FPS } from './kit';
import { Film, frames } from './Reel';

registerRoot(() => <Composition id="Reel" component={Film} fps={FPS} durationInFrames={frames} width={1080} height={1920} />);
