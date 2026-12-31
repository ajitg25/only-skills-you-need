import { Composition, registerRoot } from 'remotion';
import { Reel } from './Reel';
registerRoot(() => <Composition id="Reel" component={Reel} fps={60} durationInFrames={1410} width={1080} height={1920} />);
