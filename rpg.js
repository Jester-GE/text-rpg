// Shattered Vale — a small branching text RPG with simple turn-based combat.
(() => {
  const logEl = document.getElementById('log');
  const choicesEl = document.getElementById('choices');
  const restartBtn = document.getElementById('restartBtn');

  const hpStat = document.getElementById('hpStat');
  const mpStat = document.getElementById('mpStat');
  const atkStat = document.getElementById('atkStat');
  const defStat = document.getElementById('defStat');
  const potStat = document.getElementById('potStat');
  const goldStat = document.getElementById('goldStat');

  let player;
  let combat = null; // active combat state, or null

  const CLASSES = {
    warrior: { label: 'Warrior', hp: 40, mp: 5,  atk: 8, def: 5, potions: 2, blurb: 'Tough and dependable. Big hits, thick skin.' },
    mage:    { label: 'Mage',    hp: 25, mp: 20, atk: 4, def: 2, potions: 2, blurb: 'Fragile but deadly at range with spells.' },
    rogue:   { label: 'Rogue',   hp: 30, mp: 10, atk: 6, def: 3, potions: 3, blurb: 'Quick and lucky — good at escaping trouble.' }
  };

  function newPlayer(cls) {
    const base = CLASSES[cls];
    return {
      cls,
      name: base.label,
      hp: base.hp, maxHp: base.hp,
      mp: base.mp, maxMp: base.mp,
      atk: base.atk, def: base.def,
      potions: base.potions,
      gold: 10,
      flags: {}
    };
  }

  function updateStats() {
    if (!player) return;
    hpStat.textContent = `${player.hp}/${player.maxHp}`;
    mpStat.textContent = `${player.mp}/${player.maxMp}`;
    atkStat.textContent = player.atk;
    defStat.textContent = player.def;
    potStat.textContent = player.potions;
    goldStat.textContent = player.gold;
  }

  function setLog(html) {
    logEl.innerHTML = html;
  }

  function renderChoices(list) {
    choicesEl.innerHTML = '';
    list.forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'rpg-choice-btn';
      btn.innerHTML = choice.label + (choice.hint ? `<span class="hint">${choice.hint}</span>` : '');
      btn.addEventListener('click', choice.action);
      choicesEl.appendChild(btn);
    });
  }

  // ---------- Story graph ----------
  // Each node: { tag, text, choices: [{label, hint, action}] }
  // goTo(nodeId) renders a story node. startCombat(...) begins a fight.

  const STORY = {
    classSelect: {
      tag: 'Character Creation',
      text: "The road to the village of Ashwell is long. Before you set out, decide who you are.\n\nChoose your class:",
      choices: [
        { label: '🛡️ Warrior', hint: CLASSES.warrior.blurb, effect: () => { player = newPlayer('warrior'); }, next: 'intro' },
        { label: '🔮 Mage', hint: CLASSES.mage.blurb, effect: () => { player = newPlayer('mage'); }, next: 'intro' },
        { label: '🗡️ Rogue', hint: CLASSES.rogue.blurb, effect: () => { player = newPlayer('rogue'); }, next: 'intro' }
      ]
    },

    intro: {
      tag: 'Ashwell Village',
      text: () => `You arrive in Ashwell as a ${player.name.toLowerCase()}, carrying little more than your weapon and ${player.potions} healing potions. The village elder greets you: a wyrm has taken residence in the old caves above the vale, and livestock has gone missing for weeks.\n\n"Will you help us?" she asks.`,
      choices: [
        { label: 'Agree to help, ask for supplies', next: 'elderSupplies' },
        { label: 'Agree, but head straight for the caves', next: 'forestPath' },
        { label: 'Ask around town first', next: 'townGossip' }
      ]
    },

    elderSupplies: {
      tag: 'Ashwell Village',
      text: "The elder presses a small pouch into your hands — 15 gold — and warns you to be careful on the forest path; something has been prowling it at night.",
      choices: [
        { label: 'Thank her and head out', effect: () => { player.gold += 15; }, next: 'forestPath' }
      ]
    },

    townGossip: {
      tag: 'Ashwell Village',
      text: "An old hunter at the tavern warns you: \"That wyrm's hoarded treasure for years. But it's not alone up there — some kind of goblin has been raiding the forest trail. Watch yourself.\"",
      choices: [
        { label: 'Head for the forest path', next: 'forestPath' }
      ]
    },

    forestPath: {
      tag: 'The Old Forest Path',
      text: "The trail narrows as trees close in overhead. Something rustles in the underbrush ahead — a hunched goblin scout steps into view, blade drawn.",
      choices: [
        { label: 'Fight the goblin', next: '__combat_goblin' },
        { label: 'Try to sneak past', next: 'sneakAttempt' }
      ]
    },

    sneakAttempt: {
      tag: 'The Old Forest Path',
      text: () => {
        const luck = player.cls === 'rogue' ? 0.75 : 0.4;
        player.flags.sneakLuck = Math.random() < luck;
        return player.flags.sneakLuck
          ? "You slip through the shadows unseen and continue up the trail."
          : "A twig snaps under your foot — the goblin whirls and lunges at you!";
      },
      choices: [
        { label: 'Continue', next: () => player.flags.sneakLuck ? 'caveEntrance' : '__combat_goblin' }
      ]
    },

    caveEntrance: {
      tag: 'Cave Entrance',
      text: "Beyond the treeline, a jagged cave mouth breathes cold air into the night. Bones litter the ground outside. You could press on into the dark, or rest here first if you're hurt.",
      choices: [
        { label: 'Rest and prepare', hint: 'Fully restores HP and MP', effect: () => { player.hp = player.maxHp; player.mp = player.maxMp; }, next: 'caveDeeper' },
        { label: 'Press on without resting', next: 'caveDeeper' }
      ]
    },

    caveDeeper: {
      tag: 'Deep Cave',
      text: "The passage opens into a wide cavern glittering with hoarded gold and bone. Coiled atop the pile, a young wyrm lifts its head, eyes glowing like embers.",
      choices: [
        { label: 'Attack the wyrm head-on', next: '__combat_wyrm' },
        { label: 'Look for another way around it', next: 'wyrmSneak' }
      ]
    },

    wyrmSneak: {
      tag: 'Deep Cave',
      text: () => {
        const luck = player.cls === 'mage' ? 0.5 : 0.3;
        player.flags.wyrmSneakLuck = Math.random() < luck;
        return player.flags.wyrmSneakLuck
          ? "You spot a narrow ledge and creep along it, grabbing a stray pouch of gold as the wyrm dozes."
          : "The wyrm's nostrils flare — it's caught your scent. No more hiding.";
      },
      choices: [
        { label: 'Continue', effect: () => { if (player.flags.wyrmSneakLuck) player.gold += 20; },
          next: () => player.flags.wyrmSneakLuck ? 'goodEnding' : '__combat_wyrm' }
      ]
    },

    goodEnding: {
      tag: 'Victory Without Bloodshed',
      text: () => `You slip out of the cave with a pouch of stolen gold and never wake the wyrm. Ashwell throws a small feast in your honor, unaware how close the danger really was.\n\nFinal gold: ${player.gold}\n\n— THE END —`,
      choices: [
        { label: 'Play again', next: 'classSelect' }
      ]
    },

    victoryEnding: {
      tag: 'The Wyrm Falls',
      text: () => `The wyrm crashes down in a heap, its hoard finally still. You gather what treasure you can carry and descend from the caves as Ashwell's hero.\n\nFinal gold: ${player.gold}\n\n— THE END —`,
      choices: [
        { label: 'Play again', next: 'classSelect' }
      ]
    },

    deathEnding: {
      tag: 'Fallen',
      text: "Your vision fades to black. Whatever became of Ashwell, you won't live to find out.\n\n— GAME OVER —",
      choices: [
        { label: 'Try again', next: 'classSelect' }
      ]
    },

    fleeEnding: {
      tag: 'A Hasty Retreat',
      text: () => `Wounded and shaken, you flee the cave and return to Ashwell empty-handed. The wyrm remains, and the village's troubles are far from over.\n\nFinal gold: ${player.gold}\n\n— THE END —`,
      choices: [
        { label: 'Play again', next: 'classSelect' }
      ]
    }
  };

  // Renders a story node, resolving any dynamic (function) text/hints/next targets.
  function goTo(nodeId) {
    const node = STORY[nodeId];
    if (!node) { console.error('Missing node', nodeId); return; }
    const resolvedText = typeof node.text === 'function' ? node.text() : node.text;
    updateStats();
    setLog(`<span class="tag">${node.tag || 'Shattered Vale'}</span>${resolvedText}`);
    renderChoices(node.choices.map(c => ({
      label: c.label,
      hint: typeof c.hint === 'function' ? c.hint(player) : c.hint,
      action: () => {
        if (c.effect) c.effect();
        let nextId = typeof c.next === 'function' ? c.next() : c.next;
        if (nextId && nextId.startsWith('__combat_')) {
          startCombat(nextId.replace('__combat_', ''));
        } else if (nextId) {
          goTo(nextId);
        }
      }
    })));
  };

  // ---------- Combat system ----------
  const ENEMIES = {
    goblin: { name: 'Goblin Scout', hp: 18, atk: 5, def: 1, goldReward: 8, onWin: 'caveEntrance', onFlee: 'forestPath' },
    wyrm:   { name: 'Young Wyrm', hp: 55, atk: 9, def: 4, goldReward: 40, onWin: 'victoryEnding', onFlee: 'fleeEnding' }
  };

  function startCombat(key) {
    const template = ENEMIES[key];
    combat = {
      key,
      name: template.name,
      hp: template.hp,
      maxHp: template.hp,
      atk: template.atk,
      def: template.def,
      goldReward: template.goldReward,
      onWin: template.onWin,
      onFlee: template.onFlee,
      log: [`A wild ${template.name} appears! (HP ${template.hp})`]
    };
    renderCombat();
  }

  function combatLogText() {
    return combat.log.map(line => `<span class="combat-line">${line}</span>`).join('<br>');
  }

  function renderCombat() {
    updateStats();
    setLog(`<span class="tag">Combat — ${combat.name} (${combat.hp}/${combat.maxHp} HP)</span>${combatLogText()}`);
    renderChoices([
      { label: '⚔️ Attack', action: () => playerAction('attack') },
      { label: '✨ Special (5 MP)', hint: player.mp >= 5 ? 'A stronger strike' : 'Not enough MP', action: () => playerAction('special') },
      { label: '🧪 Use Potion', hint: player.potions > 0 ? 'Heals 15 HP' : 'None left', action: () => playerAction('potion') },
      { label: '🏃 Flee', action: playerFlee }
    ]);
  }

  function pushCombatLog(line) {
    combat.log.push(line);
    if (combat.log.length > 6) combat.log = combat.log.slice(-6);
  }

  function enemyTurn() {
    if (combat.hp <= 0) return;
    const dmg = Math.max(1, combat.atk - Math.floor(player.def / 2) + Math.floor(Math.random() * 4) - 1);
    player.hp -= dmg;
    pushCombatLog(`${combat.name} hits you for ${dmg} damage.`);
    if (player.hp <= 0) {
      player.hp = 0;
      updateStats();
      goTo('deathEnding');
    }
  }

  function playerAction(action) {
    if (!combat) return;

    if (action === 'attack') {
      const dmg = Math.max(1, player.atk - combat.def + Math.floor(Math.random() * 4) - 1);
      combat.hp -= dmg;
      pushCombatLog(`You strike the ${combat.name} for ${dmg} damage.`);
    } else if (action === 'special') {
      if (player.mp < 5) {
        pushCombatLog(`Not enough MP for a special attack.`);
        renderCombat();
        return;
      }
      player.mp -= 5;
      const dmg = Math.max(2, (player.atk + 6) - combat.def + Math.floor(Math.random() * 5));
      combat.hp -= dmg;
      pushCombatLog(`You unleash a special attack for ${dmg} damage!`);
    } else if (action === 'potion') {
      if (player.potions <= 0) {
        pushCombatLog(`You have no potions left.`);
        renderCombat();
        return;
      }
      player.potions -= 1;
      const heal = 15;
      player.hp = Math.min(player.maxHp, player.hp + heal);
      pushCombatLog(`You drink a potion and recover ${heal} HP.`);
    }

    if (combat.hp <= 0) {
      pushCombatLog(`The ${combat.name} is defeated!`);
      player.gold += combat.goldReward;
      const winNode = combat.onWin;
      gainItemMsg(`You gained ${combat.goldReward} gold.`);
      combat = null;
      goTo(winNode);
      return;
    }

    enemyTurn();
    if (combat) renderCombat();
  }

  // fix flee lookup (needs enemy key, not name) — simpler: store flee target directly on combat object already (combat.onFlee)
  function playerFlee() {
    const success = Math.random() < (player.cls === 'rogue' ? 0.7 : 0.45);
    if (success) {
      pushCombatLog('You break away and flee the fight.');
      const target = combat.onFlee;
      combat = null;
      goTo(target);
    } else {
      pushCombatLog("You try to flee but can't get away!");
      enemyTurn();
      if (combat) renderCombat();
    }
  }

  restartBtn.addEventListener('click', () => {
    combat = null;
    goTo('classSelect');
  });

  goTo('classSelect');
})();
