const {
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
} = require('./players');
const { play } = require('./game');

let players = [
  new Warrior(0, 'Алёша Попович'),
  new Archer(3, 'Леголас'),
  new Mage(6, 'Гендальф'),
  new Dwarf(9, 'Гимли'),
  new Crossbowman(12, 'Робин Гуд'),
  new Demiurge(15, 'Саруман')
];

play(players);
