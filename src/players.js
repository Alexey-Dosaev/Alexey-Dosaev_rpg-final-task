const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('./weapons');

// Базовый класс игрока
class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }

  // Коэффициент удачи: случайное число от 0 до 100 плюс удача игрока, делённое на 100
  getLuck() {
    let randomNumber = Math.random() * 100;
    return (randomNumber + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    let weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = this.life - damage;
    if (this.life < 0) {
      this.life = 0;
    }
  }

  isDead() {
    return this.life === 0;
  }

  // За один вызов игрок проходит не больше, чем его скорость
  moveLeft(distance) {
    let step = Math.min(Math.abs(distance), this.speed);
    this.position = this.position - step;
  }

  moveRight(distance) {
    let step = Math.min(Math.abs(distance), this.speed);
    this.position = this.position + step;
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  // Игрок принимает удар: блок, уклонение или урон по здоровью
  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      console.log(`${this.name} блокирует удар, оружие ${this.weapon.name} теряет ${damage.toFixed(2)} прочности`);
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      console.log(`${this.name} уклоняется от удара`);
      return;
    }

    this.takeDamage(damage);
    console.log(`${this.name} получает ${damage.toFixed(2)} урона, жизнь: ${this.life.toFixed(2)}`);
  }

  // Сломанное оружие меняется на следующее: основное -> нож -> рука
  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    let oldName = this.weapon.name;
    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    } else {
      this.weapon = new Knife();
    }
    console.log(`У игрока ${this.name} сломалось оружие ${oldName}, теперь у него ${this.weapon.name}`);
  }

  tryAttack(enemy) {
    let distance = Math.abs(this.position - enemy.position);
    if (distance === 0) {
      distance = 1;
    }

    if (this.weapon.range < distance) {
      console.log(`${this.name} не достаёт до игрока ${enemy.name}`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);
    console.log(`${this.name} (${this.description}) атакует игрока ${enemy.name} оружием ${this.weapon.name}`);

    if (this.position === enemy.position) {
      enemy.moveRight(1);
      console.log(`${enemy.name} отлетает на позицию ${enemy.position}, удар двойной`);
      enemy.takeAttack(damage * 2);
    } else {
      enemy.takeAttack(damage);
    }
    this.checkWeapon();
  }

  // Противник - живой игрок с минимальным здоровьем, сам игрок не подходит
  chooseEnemy(players) {
    let enemy = null;
    for (let i = 0; i < players.length; i++) {
      let player = players[i];
      if (player === this || player.isDead()) {
        continue;
      }

      if (enemy === null || player.life < enemy.life) {
        enemy = player;
      }
    }
    return enemy;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    let enemy = this.chooseEnemy(players);
    if (enemy === null) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = 120;
    this.speed = 2;
    this.attack = 10;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  // При здоровье меньше половины и удаче больше 0.8 урон идёт в ману
  takeDamage(damage) {
    let isLowLife = this.life < this.maxLife / 2;
    if (isLowLife && this.magic > 0 && this.getLuck() > 0.8) {
      if (damage <= this.magic) {
        this.magic = this.magic - damage;
        return;
      }

      // Маны не хватило, остаток урона уходит в здоровье
      let restDamage = damage - this.magic;
      this.magic = 0;
      super.takeDamage(restDamage);
      return;
    }
    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  // Лучник бьёт сильнее, чем дальше стоит противник
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    let weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.maxMagic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  // При мане больше половины урон в 2 раза меньше, а мана уменьшается на 12
  takeDamage(damage) {
    if (this.magic > this.maxMagic / 2) {
      this.magic = this.magic - 12;
      super.takeDamage(damage / 2);
      return;
    }
    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  // Каждый шестой удар при удаче больше 0.5 наносит в 2 раза меньше урона
  takeDamage(damage) {
    this.hitCount = this.hitCount + 1;
    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      super.takeDamage(damage / 2);
      return;
    }
    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.maxMagic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  // При мане больше 0 и удаче больше 0.6 урон в 1.5 раза выше
  getDamage(distance) {
    let damage = super.getDamage(distance);
    if (this.magic > 0 && this.getLuck() > 0.6) {
      return damage * 1.5;
    }
    return damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
