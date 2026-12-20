/* Words used by Spelling and Memory match.
 *
 * Each entry is [picture, word]. The picture is an emoji, so there are no
 * image files to license. To add a word, pick an emoji that most children
 * would name with exactly that word, and put it in the right list:
 *   easy: 3 letters    medium: 4 or 5 letters    hard: 6 letters or more
 */
(function (root) {
  const WORDS = {
    easy: [
      ['🐱', 'cat'], ['🐶', 'dog'], ['🐷', 'pig'], ['🐮', 'cow'], ['🐝', 'bee'],
      ['🐜', 'ant'], ['🦊', 'fox'], ['🥚', 'egg'], ['🔑', 'key'], ['🚌', 'bus'],
      ['📦', 'box'], ['🦉', 'owl'], ['🛏️', 'bed'], ['🦇', 'bat'], ['👂', 'ear']
    ],
    medium: [
      ['🐟', 'fish'], ['🐸', 'frog'], ['🦆', 'duck'], ['🌙', 'moon'], ['⭐', 'star'],
      ['🌳', 'tree'], ['🎂', 'cake'], ['📖', 'book'], ['🍎', 'apple'], ['🍞', 'bread'],
      ['🍋', 'lemon'], ['🐍', 'snake'], ['🐴', 'horse'], ['🦓', 'zebra'], ['🚂', 'train'],
      ['🏠', 'house']
    ],
    hard: [
      ['🍌', 'banana'], ['🥕', 'carrot'], ['🌈', 'rainbow'], ['🐢', 'turtle'],
      ['🐘', 'elephant'], ['🦒', 'giraffe'], ['🐧', 'penguin'], ['🚀', 'rocket'],
      ['✏️', 'pencil'], ['🕷️', 'spider'], ['🦋', 'butterfly'], ['🐙', 'octopus'],
      ['🍍', 'pineapple'], ['🐬', 'dolphin']
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = WORDS;
  else root.OpenKidsWords = WORDS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
