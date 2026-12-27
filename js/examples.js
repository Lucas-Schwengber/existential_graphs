/*
 * examples.js: EG.EXAMPLES, the gallery of illustrative graphs (data only).
 * Schema: see SPECS.md. Every entry is checked by a node script (formulas, verdicts,
 * and a scripted proof for each entry that has a `goal`).
 */
(function (root) {
  var EG = root.EG = root.EG || {};

  var A1 = 'Alpha: connectives';
  var A2 = 'Alpha: laws and theorems';
  var A3 = 'Alpha: proofs to try';
  var B1 = 'Beta: quantifiers';
  var B2 = 'Beta: square of opposition';
  var B3 = 'Beta: relations and quantifier order';
  var B4 = 'Beta: identity and counting';
  var B5 = 'Beta: structure of relations';
  var B6 = 'Beta: proofs to try';

  EG.EXAMPLES = [

    /* ---------- Alpha: connectives ---------- */

    { id: 'a-or',
      title: 'Or: one graph, three readings',
      system: 'alpha', group: A1,
      egl: '((rain) (snow))',
      english: 'It rains or it snows.',
      note: '<p>The literal reading is <code>¬(¬rain ∧ ¬snow)</code>, the idiomatic one is <code>rain ∨ snow</code>, and as a scroll it says "if it does not rain, it snows". All three are the same picture.</p>' +
        '<p>Count three cuts. Without the outer one you get <span class="egl">(rain) (snow)</span>, which says neither happens.</p>' },

    { id: 'a-xor',
      title: 'Exclusive or',
      system: 'alpha', group: A1,
      egl: '((tea) (coffee)) (tea coffee)',
      english: 'Tea or coffee, but not both.',
      note: '<p>Two graphs side by side, so both are asserted. The left one is "or". The right one, a single cut around both letters, is "not both".</p>' +
        '<p>The truth table has exactly two true rows.</p>' },

    { id: 'a-nested',
      title: 'A conditional inside a conditional',
      system: 'alpha', group: A1,
      egl: '(P ((Q (R))))',
      english: 'If P, then if Q then R.',
      note: '<p>The consequent of the outer scroll is itself a scroll. The app reads it as <code>P → (Q → R)</code>.</p>' +
        '<p>The second and third cuts have nothing between them, so they are a double cut. Remove it and you get <span class="egl">(P Q (R))</span>, "if P and Q then R", with the same truth table.</p>' },

    /* ---------- Alpha: laws and theorems ---------- */

    { id: 'a-non-contradiction',
      title: 'Non-contradiction and identity',
      system: 'alpha', group: A2,
      egl: '(P (P))',
      english: 'It is not the case that P and not P.',
      note: '<p>The literal reading is <code>¬(P ∧ ¬P)</code>, the law of non-contradiction. The idiomatic reading is <code>P → P</code>, the law of identity. One graph carries both laws.</p>' +
        '<p>The verdict is tautology. Without the outer cut it is <span class="egl">P (P)</span>, a contradiction.</p>' },

    { id: 'a-excluded-middle',
      title: 'Excluded middle',
      system: 'alpha', group: A2,
      egl: '((P) ((P)))',
      english: 'P or not P.',
      note: '<p>This is the "or" pattern with <span class="egl">(P)</span> and <span class="egl">((P))</span> as the two alternatives. The verdict is tautology.</p>' +
        '<p>The two innermost cuts on the right are a double cut. Remove it and the graph becomes <span class="egl">(P (P))</span>, the previous example. That is why the app reads this one as <code>P → P</code> too.</p>' },

    { id: 'a-demorgan-and',
      title: 'De Morgan: not both',
      system: 'alpha', group: A2,
      egl: '(P Q)',
      english: 'Not both P and Q ⊢ not P or not Q.',
      goal: '(((P)) ((Q)))',
      proof: [
        'Double cut around P, inside the cut.',
        'Double cut around Q, inside the cut.'
      ],
      note: '<p>The goal is the "or" pattern applied to <span class="egl">(P)</span> and <span class="egl">(Q)</span>. The app reads it as <code>¬P ∨ ¬Q</code>.</p>' +
        '<p>Only the double cut rule is used, and it works in both directions, so the two graphs are equivalent.</p>' },

    { id: 'a-demorgan-or',
      title: 'De Morgan: neither',
      system: 'alpha', group: A2,
      egl: '(((P) (Q)))',
      english: 'Not (P or Q) ⊢ not P and not Q.',
      goal: '(P) (Q)',
      proof: [
        'Remove the double cut formed by the two outer cuts.'
      ],
      note: '<p>The premise is "or" with one more cut around it. The literal reading is <code>¬¬(¬P ∧ ¬Q)</code>.</p>' +
        '<p>The two outer cuts have nothing between them. One step removes them, and the step can be undone by drawing them again.</p>' },

    { id: 'a-peirce-law',
      title: "Peirce's law",
      system: 'alpha', group: A2,
      egl: '(((P (Q)) (P)) (P))',
      english: 'If P follows from "P implies Q", then P.',
      note: '<p>The app reads it as <code>((P → Q) → P) → P</code>. Look at the verdict: tautology, whatever Q is.</p>' +
        '<p>Q occurs once, four cuts deep. Change it to any other letter and the verdict stays the same.</p>' },

    { id: 'a-praeclarum',
      title: "Leibniz's praeclarum theorema",
      system: 'alpha', group: A2,
      egl: '((P (R)) (Q (S)) ((P Q (R S))))',
      english: 'If P implies R and Q implies S, then P and Q together imply R and S.',
      note: '<p>The outer cut holds two scrolls (the hypotheses) and a double cut around a third scroll (the conclusion). Check the verdict: tautology, over all 16 rows.</p>' +
        '<p>The idiomatic reading is <code>(P → R) ∧ (Q → S) → (P ∧ Q → R ∧ S)</code>. The literal reading shows the same graph with only ¬ and ∧.</p>' },

    /* ---------- Alpha: proofs to try ---------- */

    { id: 'a-hyp-syllogism',
      title: 'Hypothetical syllogism',
      system: 'alpha', group: A3,
      egl: '(P (Q)) (Q (R))',
      english: 'If P then Q. If Q then R ⊢ if P then R.',
      goal: '(P (R))',
      proof: [
        'Iterate the scroll (Q (R)) into the inner cut of the first scroll, next to its Q.',
        'Erase the original (Q (R)) on the sheet.',
        'Deiterate the innermost Q: it has a copy one cut further out.',
        'Remove the double cut around R.',
        'Erase the Q left in the inner cut (an even area).'
      ],
      note: '<p>The second premise is carried inside the first, where its Q meets the Q already there. Watch the depth: the copy lands two cuts deep.</p>' },

    { id: 'a-contraposition',
      title: 'Contraposition',
      system: 'alpha', group: A3,
      egl: '(P (Q))',
      english: 'If P then Q ⊢ if not Q then not P.',
      goal: '((Q) ((P)))',
      proof: [
        'Double cut around P, inside the outer cut.'
      ],
      note: '<p>One step. In the goal the antecedent is <span class="egl">(Q)</span> and the consequent is the cut holding <span class="egl">(P)</span>.</p>' +
        '<p>The idiomatic reading ignores double cuts and still shows <code>P → Q</code>. The literal reading shows the change.</p>' },

    { id: 'a-disj-syllogism',
      title: 'Disjunctive syllogism',
      system: 'alpha', group: A3,
      egl: '((P) (Q)) (P)',
      english: 'P or Q. Not P ⊢ Q.',
      goal: 'Q',
      proof: [
        'Deiterate the cut (P) inside the disjunction: it has a copy on the sheet.',
        'Remove the double cut around Q.',
        'Erase (P) on the sheet.'
      ],
      note: '<p>Here a whole cut is deiterated, not a letter. The <span class="egl">(P)</span> inside the disjunction is a copy of the <span class="egl">(P)</span> on the sheet.</p>' },

    { id: 'a-cases',
      title: 'Proof by cases',
      system: 'alpha', group: A3,
      egl: '((P) (Q)) (P (R)) (Q (R))',
      english: 'P or Q. If P then R. If Q then R ⊢ R.',
      goal: 'R',
      proof: [
        'Iterate the scroll (P (R)) into the cut (P) of the disjunction.',
        'Deiterate the innermost P.',
        'Remove the double cut around R. The disjunction is now ((P R) (Q)).',
        'Iterate the scroll (Q (R)) into the cut (Q) of the disjunction.',
        'Deiterate the innermost Q.',
        'Remove the double cut around R. The disjunction is now ((P R) (Q R)).',
        'Erase P (two cuts deep, an even area).',
        'Erase Q in the same way. The disjunction is now ((R) (R)).',
        'Deiterate one of the two cuts (R): the other is a copy in the same area.',
        'Remove the double cut around R.',
        'Erase the scroll (P (R)) on the sheet.',
        'Erase the scroll (Q (R)) on the sheet.'
      ],
      note: '<p>Each conditional is applied inside its own branch of the disjunction. Both branches end up as <span class="egl">(R)</span>, and two identical branches collapse into one.</p>' },

    { id: 'a-frege-blank',
      title: 'A theorem from the blank sheet',
      system: 'alpha', group: A3,
      egl: '',
      english: '⊢ if P, then if Q then P.',
      goal: '(P ((Q (P))))',
      proof: [
        'Add an empty double cut on the sheet.',
        'Add a second empty double cut inside the inner cut. There are now four nested cuts.',
        'Insert P in the outermost cut (one cut deep, an odd area).',
        'Iterate that P into the innermost cut.',
        'Insert Q in the third cut (three cuts deep, an odd area).'
      ],
      note: '<p>The sheet starts empty, so the goal is a theorem. Insertion is only allowed in odd areas, and the double cuts create them.</p>' +
        '<p>The inner P cannot be inserted (its area is even). It gets there by iteration.</p>' },

    { id: 'a-peirce-law-proof',
      title: 'Peirce\'s law from the blank sheet',
      system: 'alpha', group: A3,
      egl: '',
      english: '⊢ if (if P then Q) implies P, then P.',
      goal: '(((P (Q)) (P)) (P))',
      proof: [
        'Add an empty double cut on the sheet.',
        'Insert the whole graph ((P (Q)) (P)) into the ring (the odd area between the two cuts). Build it piece by piece: insert a cut, then inside it a cut holding P and a cut around Q, and next to that a cut holding P. Inside a cut you have just inserted you may keep inserting.',
        'Iterate that inserted cut into the empty inner cut.',
        'In the copy, erase the cut around Q (it sits four cuts deep, an even area).',
        'The copy now holds two identical cuts around P. Deiterate one of them.',
        'What is left of the copy is a double cut around P. Remove it.'
      ],
      note: '<p>Insertion puts <em>any</em> graph, however large, into an odd area in one step. The app lets you build it in pieces: what you have just inserted stays open for more insertion until you use another rule.</p>' +
        '<p>Steps 3 to 5 are the heart of it: a copy of the hypothesis is weakened until only P remains.</p>' },

    /* ---------- Beta: quantifiers ---------- */

    { id: 'b-none',
      title: 'Nothing is a phoenix',
      system: 'beta', group: B1,
      egl: '(phoenix:x)',
      english: 'There is no phoenix.',
      note: '<p>The whole line, dot included, is inside the cut. The app reads <code>¬∃x phoenix(x)</code>.</p>' +
        '<p>Peirce uses this graph and the next one as a pair in his tutorial manuscript MS 514.</p>' },

    { id: 'b-some-not',
      title: 'Something is not a phoenix',
      system: 'beta', group: B1,
      egl: '*x (phoenix:x)',
      english: 'Something is not a phoenix.',
      note: '<p>Same cut and same predicate as the previous example. The only difference is the dot: here the line starts on the sheet and crosses into the cut.</p>' +
        '<p>The quantifier sits where the dot is, so the reading is <code>∃x¬phoenix(x)</code>, not <code>¬∃x phoenix(x)</code>.</p>' },

    { id: 'b-all',
      title: 'Everything changes',
      system: 'beta', group: B1,
      egl: '(*x (changes:x))',
      english: 'Everything changes.',
      note: '<p>The dot is in the outer cut (an odd, shaded area) and the hook is in the inner cut. Literally: there is nothing that does not change.</p>' +
        '<p>A line whose outermost point is in an odd area reads as "every".</p>' },

    { id: 'b-not-all',
      title: 'Not all that glitters is gold',
      system: 'beta', group: B1,
      egl: 'glitters:x (gold:x)',
      english: 'Something glitters and is not gold.',
      note: '<p>The dot is on the sheet, so the graph claims that such a thing exists. One line carries both predicates, one outside the cut and one inside.</p>' +
        '<p>Put one cut around the whole graph and it becomes <span class="egl">(glitters:x (gold:x))</span>, "all that glitters is gold".</p>' },

    /* ---------- Beta: square of opposition ---------- */

    { id: 'b-square-a',
      title: 'A: every swan is white',
      system: 'beta', group: B2,
      egl: '(swan:x (white:x))',
      english: 'Every swan is white.',
      note: '<p>A scroll with a line running from the outer cut into the inner one. The app reads <code>∀x (swan(x) → white(x))</code>.</p>' +
        '<p>Compare with form O: this graph is O with one cut around it. No line reaches the sheet, so the graph does not claim that swans exist.</p>' },

    { id: 'b-square-e',
      title: 'E: no swan is white',
      system: 'beta', group: B2,
      egl: '(swan:x white:x)',
      english: 'No swan is white.',
      note: '<p>One cut, with both predicates on one line inside it. This is form I with one cut around it.</p>' +
        '<p>Compare with form A: the only difference is the inner cut around <code>white</code>.</p>' },

    { id: 'b-square-i',
      title: 'I: some swan is white',
      system: 'beta', group: B2,
      egl: 'swan:x white:x',
      english: 'Some swan is white.',
      note: '<p>No cut at all. One line on the sheet joins the two predicates.</p>' +
        '<p>Its contradictory is form E, the same graph inside a cut.</p>' },

    { id: 'b-square-o',
      title: 'O: some swan is not white',
      system: 'beta', group: B2,
      egl: 'swan:x (white:x)',
      english: 'Some swan is not white.',
      note: '<p>Form I with a cut around <code>white</code> only. The dot stays on the sheet.</p>' +
        '<p>Its contradictory is form A, the same graph inside a cut. Each diagonal of the square differs by exactly one enclosing cut.</p>' },

    { id: 'b-darapti',
      title: 'Darapti: a syllogism that fails',
      system: 'beta', group: B2,
      egl: '(phoenix:x (bird:x)) (phoenix:y (rises:y))',
      english: 'Every phoenix is a bird, and every phoenix rises from its ashes.',
      note: '<p>The traditional mood Darapti would conclude <span class="egl">bird:x rises:x</span>, "some bird rises from its ashes". Peirce uses the phoenix in MS 514 to show that this does not follow.</p>' +
        '<p>Look at the dots: both lines start inside a cut. The conclusion needs a line with its dot on the sheet, and no rule moves a line outward.</p>' },

    /* ---------- Beta: relations and quantifier order ---------- */

    { id: 'b-loves-every-some',
      title: 'Everyone loves someone',
      system: 'beta', group: B3,
      egl: '(person:x (loves:x,y person:y))',
      english: 'Everyone loves someone.',
      note: '<p>The lover\'s line has its dot in the outer cut, so it reads "every". The beloved\'s line lies wholly in the inner cut, so each person may have a different beloved.</p>' +
        '<p>The app reads <code>∀x (person(x) → ∃y (loves(x, y) ∧ person(y)))</code>.</p>' },

    { id: 'b-loves-some-every',
      title: 'Someone is loved by everyone',
      system: 'beta', group: B3,
      egl: 'person:y (person:x (loves:x,y))',
      english: 'Someone is loved by everyone.',
      note: '<p>Same cuts and same predicates as the previous example. Only the beloved\'s line differs: its dot is now on the sheet, and the line crosses both cuts to reach the second hook of <code>loves</code>.</p>' +
        '<p>One beloved is fixed first, for everybody. The app reads <code>∃x (person(x) ∧ ∀y (person(y) → loves(y, x)))</code>.</p>' },

    { id: 'b-gives',
      title: 'A predicate with three hooks',
      system: 'beta', group: B3,
      egl: 'teacher:x gives:x,y,z student:z book:y',
      english: 'Some teacher gives some book to some student.',
      note: '<p><code>gives</code> has three hooks in a fixed order: giver, gift, receiver. Three separate lines, three dots on the sheet.</p>' +
        '<p>Exchange the lines on the first and third hooks and the student gives the book to the teacher.</p>' },

    /* ---------- Beta: identity and counting ---------- */

    { id: 'b-at-least-two',
      title: 'At least two',
      system: 'beta', group: B4,
      egl: 'moon:x (x=y) moon:y',
      english: 'There are at least two moons.',
      note: '<p>Two lines, each with its dot on the sheet, meet inside the cut. Meeting means "identical", and the cut denies it: <code>x ≠ y</code>.</p>' +
        '<p>Without the cut the two lines would be one, and the graph would only say that there is a moon.</p>' },

    { id: 'b-at-most-one',
      title: 'At most one',
      system: 'beta', group: B4,
      egl: '(king:x (x=y) king:y)',
      english: 'There is at most one king.',
      note: '<p>This is "at least two kings" with one cut around it. Both dots are now in an odd area.</p>' +
        '<p>The app reads <code>∀x∀y (king(x) ∧ king(y) → x = y)</code>. The graph is true when there is no king.</p>' },

    { id: 'b-exactly-one',
      title: 'Exactly one',
      system: 'beta', group: B4,
      egl: 'king:x (king:y (x=y))',
      english: 'There is exactly one king.',
      note: '<p>The first line starts on the sheet at <code>king</code> and runs through both cuts. The second line starts in the outer cut. They meet two cuts deep.</p>' +
        '<p>Reading: there is a king, and every king is that one.</p>' },

    { id: 'b-king-of-france',
      title: 'The present king of France is bald',
      system: 'beta', group: B4,
      egl: 'king:x bald:x (king:y (x=y))',
      english: 'There is exactly one king of France, and he is bald.',
      note: '<p>Russell\'s analysis of "the". It is the previous graph with one more predicate, <code>bald</code>, on the line that starts on the sheet.</p>' +
        '<p>The dot on the sheet claims existence, so the sentence is false when there is no king.</p>' },

    { id: 'b-exactly-two',
      title: 'Exactly two',
      system: 'beta', group: B4,
      egl: 'pole:x (x=y) pole:y (pole:z (z=x) (z=y))',
      english: 'There are exactly two poles.',
      note: '<p>Left part: at least two poles. Right part: there is no pole that differs from both.</p>' +
        '<p>Follow the two lines from the sheet: each enters three cuts, one on the left and two on the right.</p>' },

    { id: 'b-teridentity',
      title: 'A branching line',
      system: 'beta', group: B4,
      egl: 'male:x human:x african:x',
      english: 'There is a male human African.',
      note: '<p>One line with three hooks. Peirce calls the branching point teridentity: all three branches denote the same individual. The example is from MS 514.</p>' +
        '<p>Sever one hook in Prove mode and the graph weakens to two separate individuals.</p>' },

    /* ---------- Beta: structure of relations ---------- */

    { id: 'b-self',
      title: 'A line on both hooks',
      system: 'beta', group: B5,
      egl: '(shaves:x,x)',
      english: 'No one shaves himself.',
      note: '<p>One line is attached to both hooks of <code>shaves</code>, so shaver and shaved are the same individual.</p>' +
        '<p>The app reads <code>¬∃x shaves(x, x)</code>. Remove the cut and someone shaves himself.</p>' },

    { id: 'b-barber',
      title: 'The barber',
      system: 'beta', group: B5,
      egl: '*x (shaves:x,y shaves:y,y) (*z (shaves:x,z) (shaves:z,z))',
      english: 'Someone shaves exactly those who do not shave themselves.',
      note: '<p>The barber\'s line starts on the sheet and enters both cuts. Left cut: he shaves no one who shaves himself. Right cut: everyone is shaved by him or by himself.</p>' +
        '<p>No world makes this graph true. Ask whether the barber shaves himself, and each cut rules out one answer.</p>' },

    { id: 'b-transitive',
      title: 'Transitivity',
      system: 'beta', group: B5,
      egl: '(taller:x,y taller:y,z (taller:x,z))',
      english: 'If x is taller than y and y is taller than z, then x is taller than z.',
      note: '<p>Three lines, all with their dots in the outer cut, so all three read "every". The middle line stays in the outer cut. The other two continue into the inner cut.</p>' },

    { id: 'b-functional',
      title: 'No one has two mothers',
      system: 'beta', group: B5,
      egl: '(mother:y,x mother:z,x (y=z))',
      english: 'Any two mothers of the same person are the same individual.',
      note: '<p>Read <code>mother(x, y)</code> as "x is a mother of y". The child\'s line goes to the second hook of both predicates.</p>' +
        '<p>The two mother lines enter the inner cut and meet there. With predicates in the outer cut and identity in the inner cut, the graph says the relation is a function.</p>' },

    { id: 'b-successor',
      title: 'Every number has a successor',
      system: 'beta', group: B5,
      egl: '(number:x (succ:x,y number:y))',
      english: 'Every number has a successor that is a number.',
      note: '<p>The same shape as "everyone loves someone": one line starts in the outer cut, the other lies wholly in the inner cut.</p>' +
        '<p>The successor depends on the number because its line starts deeper.</p>' },

    { id: 'b-drinker',
      title: 'The drinker',
      system: 'beta', group: B5,
      egl: '*x (drinks:x *y (drinks:y))',
      english: 'There is someone such that, if he drinks, everyone drinks.',
      note: '<p>The app reads <code>∃x∀y (drinks(x) → drinks(y))</code>. It sounds false and yet holds in every non-empty world.</p>' +
        '<p>Either everyone drinks, and anyone will do as x, or someone does not drink, and that person is x.</p>' },

    /* ---------- Beta: proofs to try ---------- */

    { id: 'b-prove-some',
      title: 'Cutting a line',
      system: 'beta', group: B6,
      egl: 'cat:x black:x',
      english: 'Some cat is black ⊢ there is a cat.',
      goal: 'cat:x',
      proof: [
        'Sever the hook of black. The sheet now says: there is a cat, and there is something black.',
        'Erase black (the sheet is an even area).'
      ],
      note: '<p>Severing a line in an even area is an erasure: it forgets that the two things are the same.</p>' +
        '<p>After the first step there are two dots on the sheet where there was one.</p>' },

    { id: 'b-prove-all-some',
      title: 'From every to some',
      system: 'beta', group: B6,
      egl: '*y (*x (changes:x))',
      english: 'Something exists. Everything changes ⊢ something changes.',
      goal: 'changes:x',
      proof: [
        'Join the bare line on the sheet to the line inside the cut (the inner dot is in an odd area).',
        'Remove the double cut: the line now only passes through it.'
      ],
      note: '<p>The bare line on the sheet is the premise "something exists". Without it there is nothing to join to, and the conclusion does not follow.</p>' +
        '<p>After the join the dot is on the sheet, and nothing is left between the two cuts.</p>' },

    { id: 'b-prove-socrates',
      title: 'Socrates is mortal',
      system: 'beta', group: B6,
      egl: 'socrates:y man:y (man:x (mortal:x))',
      english: 'Socrates is a man. Every man is mortal ⊢ Socrates is mortal.',
      goal: 'socrates:x mortal:x',
      proof: [
        'Join the Socrates line to the line inside the cut (its dot is in an odd area).',
        'Deiterate man inside the cut: it is now a copy of man on the sheet, on the same line.',
        'Remove the double cut around mortal.',
        'Erase man on the sheet.'
      ],
      note: '<p>This is modus ponens plus one join. There is no substitution of a name for a variable: instantiating "every man" is joining two lines.</p>' +
        '<p>Try to deiterate <code>man</code> before the join. It fails, because the two copies are on different lines.</p>' },

    { id: 'b-prove-barbara',
      title: 'Syllogism: Barbara',
      system: 'beta', group: B6,
      egl: '(man:x (mortal:x)) (greek:y (man:y))',
      english: 'Every man is mortal. Every Greek is a man ⊢ every Greek is mortal.',
      goal: '(greek:x (mortal:x))',
      proof: [
        'Iterate the first premise into the inner cut of the second, next to its man.',
        'Erase the first premise on the sheet.',
        'Join the Greek line to the line of the copy (the copy\'s dot is three cuts deep, an odd area).',
        'Deiterate man in the innermost scroll: it has a copy one cut further out, on the same line.',
        'Erase the remaining man (two cuts deep, an even area).',
        'Remove the double cut around mortal.'
      ],
      note: '<p>These are the six steps of Peirce\'s own proof in MS 514. It is the hypothetical syllogism of Alpha with one join added.</p>' +
        '<p>The copy made in step 1 brings its own line. Step 4 only works after step 3 has joined that line to the Greek line.</p>' },

    { id: 'b-prove-celarent',
      title: 'Syllogism: Celarent',
      system: 'beta', group: B6,
      egl: '(reptile:x furry:x) (snake:y (reptile:y))',
      english: 'No reptile is furry. Every snake is a reptile ⊢ no snake is furry.',
      goal: '(snake:x furry:x)',
      proof: [
        'Iterate the first premise into the inner cut of the second, next to its reptile.',
        'Erase the first premise on the sheet.',
        'Join the snake line to the line of the copy (the copy\'s dot is three cuts deep, an odd area).',
        'Deiterate reptile in the innermost cut: it has a copy one cut further out, on the same line.',
        'Erase the remaining reptile (two cuts deep, an even area).',
        'Remove the double cut around furry.'
      ],
      note: '<p>The same six steps as Barbara. The only difference is the shape of the first premise: one cut (form E) instead of a scroll (form A).</p>' },

    { id: 'b-prove-insert',
      title: 'An insertion of Peirce\'s',
      system: 'beta', group: B6,
      egl: '(certain:x contact:x,y)',
      english: 'No contact with anyone is certain ⊢ no contact with anyone dead is certain.',
      goal: '(certain:x contact:x,y dead:y)',
      proof: [
        'Insert the predicate dead inside the cut (an odd area).',
        'Join the line of dead to the line on the second hook of contact (both dots are in the cut).'
      ],
      note: '<p>Adapted from MS 514, where Peirce passes from "no communication with anybody is known for certain" to the same about anybody deceased.</p>' +
        '<p>Inside a cut, adding a condition makes the denied statement stronger, so the whole graph becomes weaker. That is why insertion is allowed in odd areas.</p>' },

    { id: 'b-prove-loves',
      title: 'Swapping the quantifiers',
      system: 'beta', group: B6,
      egl: 'person:y (person:x (loves:x,y))',
      english: 'Someone is loved by everyone ⊢ everyone loves someone.',
      goal: '(person:x (loves:x,y person:y))',
      proof: [
        'Double cut around the whole graph: select person, the cut and the dot of the line on the sheet.',
        'Insert a new predicate person in the outer cut (one cut deep, an odd area).',
        'Join the line of the new person to the lover\'s line (its dot is three cuts deep, an odd area).',
        'Deiterate the person three cuts deep: it has a copy in the outer cut, on the same line.',
        'Remove the double cut around loves.'
      ],
      note: '<p>The double cut takes the beloved\'s dot from the sheet to an area two cuts deep. The join then takes the lover\'s dot from three cuts deep to one.</p>' +
        '<p>The converse does not hold. To go back, the beloved\'s dot would have to move outward past the lover\'s, and no rule does that.</p>' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
