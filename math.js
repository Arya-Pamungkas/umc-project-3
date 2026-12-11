// Generator Soal Perkalian Bilangan Cacah Sampai 100 (Kurikulum Merdeka Kelas 4 SD)
class MathGenerator {
  static generate(difficulty = 'easy') {
    let a, b, answer;

    if (difficulty === 'easy') {
      // Perkalian dasar hasil <= 40 (bilangan cacah 1..10)
      do {
        a = Math.floor(Math.random() * 9) + 2;
        b = Math.floor(Math.random() * 8) + 2;
        answer = a * b;
      } while (answer > 40);
    } else if (difficulty === 'medium') {
      // Perkalian menengah hasil 25..70 (termasuk 2 digit x 1 digit)
      do {
        if (Math.random() < 0.4) {
          a = Math.floor(Math.random() * 11) + 10; // 10..20
          b = Math.floor(Math.random() * 5) + 2;   // 2..6
        } else {
          a = Math.floor(Math.random() * 6) + 5;   // 5..10
          b = Math.floor(Math.random() * 6) + 5;   // 5..10
        }
        answer = a * b;
      } while (answer < 25 || answer > 70);
    } else {
      // Tantangan hasil 50..100 (2 digit x 1 digit atau 10x10)
      do {
        if (Math.random() < 0.55) {
          a = Math.floor(Math.random() * 36) + 12; // 12..47
          b = Math.floor(Math.random() * 7) + 2;   // 2..8
        } else {
          a = Math.floor(Math.random() * 4) + 7;   // 7..10
          b = Math.floor(Math.random() * 4) + 7;   // 7..10
        }
        answer = a * b;
      } while (answer < 50 || answer > 100);
    }

    // Buat 3 pengecoh (distractor) yang realistis
    const options = new Set([answer]);
    const offsets = [-10, -a, -b, -2, -1, 1, 2, b, a, 10];
    while (options.size < 4) {
      const offset = offsets[Math.floor(Math.random() * offsets.length)];
      const candidate = answer + offset;
      if (candidate > 0 && candidate <= 100 && candidate !== answer) {
        options.add(candidate);
      }
    }

    // Hint penjumlahan berulang / nilai tempat
    let hint = '';
    if (a <= 10 && b <= 10) {
      const terms = Array(Math.min(a, b)).fill(Math.max(a, b)).join(' + ');
      hint = `💡 Petunjuk: ${Math.min(a, b)} kelompok berisi ${Math.max(a, b)} (${terms})`;
    } else {
      const tens = Math.floor(a / 10) * 10;
      const ones = a % 10;
      hint = ones > 0
        ? `💡 Pecah bilangan: (${tens} × ${b}) + (${ones} × ${b})`
        : `💡 Perkalian puluhan: ${a / 10} puluhan × ${b}`;
    }

    return {
      a,
      b,
      answer,
      text: `${a} × ${b} = ?`,
      hint,
      options: Array.from(options).sort(() => Math.random() - 0.5)
    };
  }
}
