# Итоговое задание. RPG-персонажи и поединки

Курс «Разработка на JavaScript».

## Структура

- src/weapons.js: класс Weapon и оружие Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff
- src/players.js: класс Player и бойцы Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge
- src/game.js: функция play(players), которая проводит битву и возвращает победителя
- src/index.js: пример битвы шести персонажей
- tests: тесты Jest для оружия, бойцов и битвы

## Запуск

```
npm install
npm start
npm test
```

npm start запускает битву и выводит ход боя в консоль. npm test запускает тесты с отчётом о покрытии, порог покрытия по строкам 70%.
