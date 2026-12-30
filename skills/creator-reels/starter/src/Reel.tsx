import { beats, Fill, Knock, Reel, type Scene, Slam, type Sound, Wall } from './kit';

// An example to rewrite. Set BPM from the music, then place every cut on a beat.
const BPM = 140;
const at = beats(BPM);
export const frames = at(24);
const C = { ink: '#14213d', bright: '#12c46b', tint: '#0fb562', hot: '#c2321f', white: '#ffffff' };

const scenes: Scene[] = [
  [0, at(4), (f) => <Fill bg={C.hot}><Knock f={f} hits={[at(2)]}><Slam f={f + 20} text="THE PAIN" y={620} ink={C.white} /><Slam f={f} from={at(2)} text="AGAIN." y={860} ink={C.ink} /></Knock></Fill>],
  [at(4), at(8), (f) => <Fill bg={C.ink}><Slam f={f} text="ENOUGH." y={760} ink={C.white} start={0.8} /></Fill>],
  [at(8), at(16), (f) => <Fill bg={C.bright}><Knock f={f} hits={[0, at(1), at(2)]}><Wall f={f} symbol="+" ink={C.tint} /><Slam f={f} text="THE" y={480} ink={C.ink} max={200} /><Slam f={f} from={at(1)} text="PROMISE" y={700} ink={C.white} start={2} /></Knock></Fill>],
  [at(16), frames, (f) => <Fill bg={C.ink}><Knock f={f} hits={[0]}><Slam f={f} text="Product name" y={690} ink={C.white} max={150} /><Slam f={f} from={at(1)} text="product.example" y={860} ink={C.bright} max={90} /></Knock></Fill>],
];
// const music = 'music.wav'; const sounds: Sound[] = [['impact.mp3', at(8), 0.8]];
const music = undefined;
const sounds: Sound[] = [];

export const Film = () => <Reel scenes={scenes} music={music} sounds={sounds} />;
