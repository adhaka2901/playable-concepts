export interface UpcomingConcept {
  id: string;
  title: string;
  tagline: string;
  buildsOn: { id: string; how: string }[];
}

/** Shown on the map as "Coming later". Remove an entry when its concept is built. */
export const upcoming: readonly UpcomingConcept[] = [
  {
    id: 'softmax-cross-entropy',
    title: 'Softmax and cross-entropy',
    tagline: 'Turn raw scores into chances, then measure how wrong they are.',
    buildsOn: [{ id: 'gradient-descent', how: 'gives it a loss made for picking one answer out of many' }],
  },
  {
    id: 'convolution',
    title: 'Convolution',
    tagline: 'Slide one small pattern detector across a whole picture.',
    buildsOn: [{ id: 'backpropagation', how: 'trains one small set of weights used in many places' }],
  },
  {
    id: 'embeddings',
    title: 'Embeddings',
    tagline: 'Give every word a spot on a map, with similar words close together.',
    buildsOn: [{ id: 'softmax-cross-entropy', how: 'learns the spots by guessing nearby words' }],
  },
  {
    id: 'rnn-memory',
    title: 'RNN memory',
    tagline: 'Read a sentence one word at a time and carry a memory along.',
    buildsOn: [{ id: 'embeddings', how: 'reads words after they become numbers' }],
  },
  {
    id: 'lstm-gates',
    title: 'LSTM gates',
    tagline: 'Add gates that decide what to keep and what to forget.',
    buildsOn: [
      { id: 'rnn-memory', how: 'protects its memory' },
      { id: 'vanishing-gradients', how: 'keeps the correction from fading over long sentences' },
    ],
  },
  {
    id: 'encoder-decoder',
    title: 'Encoder-decoder',
    tagline: 'One network reads the sentence, a second one writes the reply.',
    buildsOn: [{ id: 'lstm-gates', how: 'joins two of these networks together' }],
  },
  {
    id: 'self-attention',
    title: 'Self-attention',
    tagline: 'Let every word look directly at every other word.',
    buildsOn: [{ id: 'encoder-decoder', how: 'removes the squeeze between reader and writer' }],
  },
];
