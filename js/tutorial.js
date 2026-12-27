/*
 * tutorial.js: EG.TUTORIAL, the step-by-step tutorial (data only). Schema in SPECS.md.
 * Every graph, formula, verdict and task in this file is checked by a node script
 * (see tests/content.test.js for the schema checks).
 */
(function (root) {
  var EG = root.EG = root.EG || {};

  EG.TUTORIAL = [

    /* ================================ ALPHA ================================ */

    { id: 'alpha-sheet', title: 'Alpha 1: the sheet of assertion', system: 'alpha',
      steps: [
        { title: 'Logic you can draw',
          html: `<p>Existential graphs are a way of writing logic as pictures. Charles S. Peirce invented them in 1896 and kept working on them for some fifteen years. This tutorial builds them from nothing, in two parts. <strong>Alpha</strong> handles whole sentences joined by “and”, “not”, “if”. <strong>Beta</strong> adds “something” and “everything”.</p>
<p>The dark surface on this page is where graphs are drawn. Under it, the <strong>Reading</strong> strip translates whatever is on the surface into a formula, so you can always check how a drawing is read.</p>`,
          graph: '' },

        { title: 'The blank sheet',
          html: `<p>The surface is called the <strong>sheet of assertion</strong>. The convention is simple: whatever you write on the sheet, you assert to be true.</p>
<p>Right now the sheet is blank. A blank sheet asserts nothing, so it cannot be wrong. The Reading strip shows it as <code>⊤</code>, the symbol for “true”, and the truth-table verdict says <strong>tautology</strong>: true in every case.</p>`,
          graph: '' },

        { title: 'Writing is asserting',
          html: `<p>In Alpha, a name stands for a whole sentence. Here <span class="egl">rain</span> stands for “it rains”. Placing it on the sheet asserts that it rains.</p>
<p>The Reading strip now shows <code>rain</code>, and the verdict is <strong>contingent</strong>: true in some cases, false in others. Most graphs you draw will be contingent. Logicians usually use single letters such as P and Q, and so will most of this tutorial.</p>`,
          graph: 'rain' },

        { title: 'Side by side means “and”',
          html: `<p>Two graphs on the same sheet are both asserted. With <span class="egl">wet</span> standing for “the ground is wet”, the sheet now says “it rains and the ground is wet”: <code>rain ∧ wet</code>.</p>
<p>Notice that there is no sign for “and”. Being on the same sheet is enough. Putting graphs next to each other is called <strong>juxtaposition</strong>.</p>`,
          graph: 'rain wet' },

        { title: 'Position means nothing',
          html: `<p>Where a letter sits on the sheet has no meaning. Left or right, above or below, near or far: all the same. <span class="egl">P Q</span> and <span class="egl">Q P</span> are one and the same graph, read <code>P ∧ Q</code>. Only two things will ever matter in a graph: what is inside what, and what is connected to what.</p>`,
          graph: '',
          task: {
            prompt: `<p>Assert both P and Q. Pick the <strong>Letter</strong> tool and place a P and a Q on the sheet. Then take the <strong>Select</strong> tool, drag them around, and watch the Reading strip: the order of the letters may change, the meaning does not.</p>`,
            goal: 'P Q',
            hint: `<p>You need exactly two letters on the sheet, <code>P</code> and <code>Q</code>, and nothing else. <strong>Clear</strong> empties the sheet if you want to start again.</p>` } }
      ] },

    { id: 'alpha-cut', title: 'Alpha 2: the cut', system: 'alpha',
      steps: [
        { title: 'A cut denies what it encloses',
          html: `<p>The second and last sign of Alpha is the <strong>cut</strong>: a closed curve drawn around part of the sheet. A cut says that what it encloses is false. So this graph says “it does not rain”: <code>¬rain</code>.</p>
<p>The space directly inside a cut is called its <strong>area</strong>. The sheet itself is the outermost area. This app shades the area of the cut to remind you that things in there are denied. The shape and size of a cut mean nothing.</p>`,
          graph: '(rain)' },

        { title: 'Draw a cut',
          html: `<p>There are two ways to build a cut. You can select something and press <strong>Cut</strong> to wrap it. Or you can click an empty spot with the <strong>Cut</strong> tool to get an empty cut, and then place or drag things into it.</p>`,
          graph: '',
          task: {
            prompt: `<p>Draw “not P”.</p>`,
            goal: '(P)',
            hint: `<p>Place a P with the <strong>Letter</strong> tool, select it, then press <strong>Cut</strong>. The result should look like <span class="egl">(P)</span>.</p>` } },

        { title: 'A cut around several things',
          html: `<p>A cut denies everything in its area taken together. Here the cut holds two letters, so it denies their conjunction: <code>¬(rain ∧ wet)</code>, “it is not the case that it rains and the ground is wet”. At least one of the two fails, but the graph does not say which.</p>
<p>Compare with two separate cuts, <span class="egl">(rain) (wet)</span>, which reads <code>¬rain ∧ ¬wet</code>: both fail.</p>`,
          graph: '(rain wet)' },

        { title: 'From “not both” to “neither”',
          html: `<p>The sheet shows <span class="egl">(P Q)</span>, “not both P and Q”. Your job is to turn it into “neither P nor Q”.</p>`,
          graph: '(P Q)',
          task: {
            prompt: `<p>Change the graph so that it says “not P, and not Q”.</p>`,
            goal: '(P) (Q)',
            hint: `<p>Each letter needs its own cut. With <strong>Select</strong>, drag Q out of the cut onto the sheet, then select it and press <strong>Cut</strong>. The target is <span class="egl">(P) (Q)</span>.</p>` } },

        { title: 'The empty cut',
          html: `<p>A cut with nothing in it denies the blank. Since the blank is always true, the empty cut is always false. The Reading strip shows <code>⊥</code>, the symbol for “false”, or <code>¬⊤</code> in the literal style, and the verdict is <strong>contradiction</strong>.</p>
<p>So Alpha has a picture for truth (the blank sheet) and a picture for falsity (the empty cut), and you have now seen its whole vocabulary: letters, cuts, and placing things together.</p>`,
          graph: '()' },

        { title: 'Cuts inside cuts',
          html: `<p>Cuts can be nested, and they can sit side by side. They never cross each other. Here P is denied, and that denial is denied again.</p>
<p>The Reading strip has two styles. The <strong>literal</strong> style writes exactly what is drawn, using only “not” and “and”: <code>¬¬P</code>. The <strong>idiomatic</strong> style simplifies and uses the usual connectives, so here it shows just <code>P</code>. Both are correct readings of the same graph.</p>`,
          graph: '((P))' },

        { title: 'Reading from the outside in',
          html: `<p>To read a graph, start on the sheet and work inward. Each time you enter a cut, say “it is false that”, then read what is in its area joined by “and”. Peirce had a word for this outside-in order: <em>endoporeutic</em>.</p>
<p>Try it on this graph before looking at the Reading strip. You should get “it is false that: P, and it is false that Q”, which is the literal reading <code>¬(P ∧ ¬Q)</code>. The idiomatic style calls it something shorter. The next chapter is about this shape.</p>`,
          graph: '(P (Q))' }
      ] },

    { id: 'alpha-scroll', title: 'Alpha 3: if, or, and counting cuts', system: 'alpha',
      steps: [
        { title: 'The scroll: if-then',
          html: `<p>Read this graph from the outside in: “it is false that it rains and the ground is not wet”, <code>¬(rain ∧ ¬wet)</code>. That rules out exactly one situation, rain with dry ground. It is what we mean by “if it rains, the ground is wet”: <code>rain → wet</code>.</p>
<p>Two cuts, one inside the other, with the condition in the outer area and the consequence in the inner area, are called a <strong>scroll</strong>. The scroll is how existential graphs say “if … then …”.</p>`,
          graph: '(rain (wet))' },

        { title: 'Draw a scroll',
          html: `<p>In a scroll, the “if” part sits in the outer cut, next to the inner cut. The “then” part sits in the inner cut.</p>`,
          graph: '',
          task: {
            prompt: `<p>Draw “if P then Q”.</p>`,
            goal: '(P (Q))',
            hint: `<p>Place Q, select it and press <strong>Cut</strong>. Place P next to that cut. Then select both P and the cut and press <strong>Cut</strong> again. You should see <span class="egl">(P (Q))</span>, and the Reading strip should say <code>P → Q</code>.</p>` } },

        { title: 'Which way does it point?',
          html: `<p>Left and right mean nothing on the sheet, so you cannot find the “if” part by looking at what comes first. Look at depth instead: the letter in the outer cut is the condition, the letter in the inner cut is the consequence.</p>
<p>Which is the condition in this graph? Decide, then check the Reading strip. The answer is Q: the graph says <code>Q → P</code>.</p>`,
          graph: '((P) Q)' },

        { title: 'Or',
          html: `<p>“P or Q” means that they are not both false. That is how it is drawn: one cut for “not P”, one for “not Q”, and a cut around the pair. Literal reading: <code>¬(¬P ∧ ¬Q)</code>. Idiomatic reading: <code>P ∨ Q</code>.</p>
<p>Do not forget the outer cut. Without it you get <span class="egl">(P) (Q)</span>, which says <code>¬P ∧ ¬Q</code>, the opposite. Notice also that this graph is a scroll with <span class="egl">(P)</span> as its condition: “if not P, then Q”. One graph, several correct readings.</p>`,
          graph: '((P) (Q))' },

        { title: 'A longer “or”',
          html: `<p>The pattern extends to any number of alternatives: one cut per alternative, and one cut around them all.</p>`,
          graph: '',
          task: {
            prompt: `<p>Draw “P or Q or R”. Any drawing with the right truth table is accepted.</p>`,
            goal: '((P) (Q) (R))',
            check: 'equivalent',
            hint: `<p>Put each of P, Q, R in its own cut. Then select the three cuts and press <strong>Cut</strong> to wrap them: <span class="egl">((P) (Q) (R))</span>. The Reading strip should say <code>P ∨ Q ∨ R</code>.</p>` } },

        { title: 'If and only if',
          html: `<p>“P if and only if Q” is two conditionals, one in each direction. Asserting two things takes no extra sign: draw the two scrolls side by side. The Reading strip shows <code>(P → Q) ∧ (Q → P)</code>.</p>`,
          graph: '(P (Q)) (Q (P))' },

        { title: 'Reading drill',
          html: `<p>Read this graph from the outside in before you look at the Reading strip. There is one outer cut. In its area you find P and two small cuts. So: “it is false that P holds while Q fails and R fails”.</p>
<p>As a conditional, that is “if P, then Q or R”: <code>P → Q ∨ R</code>. A scroll can have several inner cuts, and they act as alternatives.</p>`,
          graph: '(P (Q) (R))',
          task: {
            prompt: `<p>Now change the graph so that it says “if P and Q, then R”. Any drawing with the right truth table is accepted.</p>`,
            goal: '(P Q (R))',
            check: 'equivalent',
            hint: `<p>Q has to move from the “then” side to the “if” side. Select the small cut around Q and press <strong>Unwrap</strong>. That removes the cut and leaves Q next to P: <span class="egl">(P Q (R))</span>, read <code>P ∧ Q → R</code>.</p>` } },

        { title: 'Even and odd areas',
          html: `<p>Count the cuts you must cross to reach an area from outside. That number is the <strong>depth</strong> of the area. The sheet has depth 0. An area is <strong>even</strong> if its depth is even and <strong>odd</strong> if its depth is odd. Odd areas are shaded.</p>
<p>In this graph P is in an odd area (depth 1), Q in an even area (depth 2), and R in an odd area (depth 3). The graph reads <code>P → Q ∧ ¬R</code>.</p>
<p>The distinction matters because denials cancel in pairs. What sits in an even area counts in favour of the whole graph, and what sits in an odd area counts against it. Every rule in the next chapter depends on this.</p>`,
          graph: '(P (Q (R)))' }
      ] },

    { id: 'alpha-rules', title: 'Alpha 4: the rules of inference', system: 'alpha',
      steps: [
        { title: 'From drawing to proving',
          html: `<p>So far you have used the sheet to <em>say</em> things. Peirce's real aim was to <em>reason</em> with it. A proof starts from a graph taken to be true and changes it step by step. Each step must follow a rule that can never turn a true graph into a false one. Such a rule is called <strong>sound</strong>.</p>
<p>There are five rules, in three pairs: erase and insert, iterate and deiterate, add and remove a double cut. The app is now in <strong>Prove</strong> mode, where only these rules are available. Every step is logged, and <strong>Undo</strong> takes a step back.</p>`,
          graph: 'rain wet', mode: 'prove' },

        { title: 'Rule 1: erasure',
          html: `<p><strong>Erasure.</strong> Any graph in an <em>even</em> area may be erased.</p>
<p>Why it is sound: something in an even area is asserted, perhaps under denials that cancel. Dropping it makes the whole graph claim less, and claiming less cannot make a true graph false. From “P and Q” you may conclude “P”.</p>`,
          graph: 'P Q', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">P Q</span>, derive <span class="egl">P</span>.</p>`,
            goal: 'P',
            hint: `<p>Select Q and press <strong>Erase</strong>. Q is on the sheet, at depth 0, which is even.</p>`,
            solution: ['Erase: select Q on the sheet and press Erase.'] } },

        { title: 'Rule 2: insertion',
          html: `<p><strong>Insertion.</strong> Any graph may be written in an <em>odd</em> area.</p>
<p>Why it is sound: an odd area is under a denial. Adding to what is denied makes the denied claim stronger, so the denial as a whole gets weaker. From “not P” you may conclude “not both P and Q”, whatever Q is.</p>
<p>This is the mirror image of erasure. Erasing in an odd area or inserting in an even area is not allowed. For example, erasing Q in <span class="egl">(P Q)</span> would turn <code>¬(P ∧ Q)</code> into <code>¬P</code>, which does not follow.</p>`,
          graph: '(P)', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(P)</span>, derive <span class="egl">(P Q)</span>.</p>`,
            goal: '(P Q)',
            hint: `<p>Pick the <strong>Letter</strong> tool and click inside the cut, in the shaded area, to insert Q. In Prove mode the tool refuses to write in an even area.</p>`,
            solution: ['Insert: with the Letter tool, place Q inside the cut (depth 1, odd).'] } },

        { title: 'Rule 3: iteration',
          html: `<p><strong>Iteration.</strong> A graph may be copied into its own area, or into any area nested inside that area, at any depth.</p>
<p>Why it is sound: here P is asserted on the sheet. Anything inside the cut is being considered in a world where P already holds, so writing P there again adds nothing new. Even and odd do not matter for this rule. What matters is that the copy goes <em>inward</em>, never outward or sideways into a neighbouring cut.</p>`,
          graph: 'P (Q)', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">P (Q)</span>, derive <span class="egl">P (P Q)</span>.</p>`,
            goal: 'P (P Q)',
            hint: `<p>Select the P on the sheet, press <strong>Iterate</strong>, then click inside the cut.</p>`,
            solution: ['Iterate: select P on the sheet, press Iterate, click inside the cut.'] } },

        { title: 'Rule 4: deiteration',
          html: `<p><strong>Deiteration.</strong> A graph may be erased if it could have been put there by iteration, that is, if an identical copy stands in the same area or in an area that encloses it.</p>
<p>It is iteration run backwards, and it is sound for the same reason: with P asserted outside, the inner P carries no information. This rule does most of the work in proofs, because it lets you erase inside odd areas, where plain erasure is forbidden.</p>`,
          graph: 'P (P Q)', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">P (P Q)</span>, derive <span class="egl">P (Q)</span>.</p>`,
            goal: 'P (Q)',
            hint: `<p>Select the P <em>inside</em> the cut and press <strong>Deiterate</strong>. The outer P is the original and has to stay.</p>`,
            solution: ['Deiterate: select the P inside the cut and press Deiterate (its copy stands on the sheet).'] } },

        { title: 'Rule 5: double cut',
          html: `<p><strong>Double cut.</strong> Two cuts, one directly inside the other with nothing between them, may be drawn around any graph in any area, or removed from around it.</p>
<p>Why it is sound: denying a denial changes nothing. This rule works in both directions and at any depth.</p>`,
          graph: '((P)) Q', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">((P)) Q</span>, derive <span class="egl">P ((Q))</span>: remove one double cut and add another.</p>`,
            goal: 'P ((Q))',
            hint: `<p>Select either of the two cuts around P and press <strong>Remove double cut</strong>. Then select Q and press <strong>Double cut</strong>.</p>`,
            solution: ['Remove double cut: select one of the two cuts around P and press Remove double cut.',
              'Double cut: select Q and press Double cut.'] } },

        { title: 'The ring must be empty',
          html: `<p>The space between the two cuts of a double cut is its <strong>ring</strong>. The rule only applies when the ring is empty. This scroll is <em>not</em> a double cut around Q, because P sits in the ring. Try it: select a cut and press <strong>Remove double cut</strong>. The app refuses. If it did not, you could turn <code>P → Q</code> into plain Q.</p>
<p>That is the whole system:</p>
<ul><li><strong>Erase</strong> in even areas, <strong>Insert</strong> in odd areas.</li><li><strong>Iterate</strong> inward, <strong>Deiterate</strong> a copy that has an original outside it.</li><li>Add or remove a <strong>Double cut</strong> anywhere.</li></ul>`,
          graph: '(P (Q))', mode: 'prove' }
      ] },

    { id: 'alpha-proofs', title: 'Alpha 5: proofs', system: 'alpha',
      steps: [
        { title: 'Modus ponens',
          html: `<p>Time to chain rules together. The sheet holds two premises: “it rains”, and “if it rains, the ground is wet”. The conclusion “the ground is wet” should follow.</p>
<p>In a graph, modus ponens is not a rule of its own. It comes out of three small steps. Try to find them before opening the solution.</p>`,
          graph: 'rain (rain (wet))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">rain (rain (wet))</span>, derive <span class="egl">wet</span>.</p>`,
            goal: 'wet',
            hint: `<p>The <code>rain</code> inside the scroll is a copy of the one on the sheet. Once it is gone, what is left around <code>wet</code>?</p>`,
            solution: ['Deiterate: select the rain inside the outer cut and press Deiterate.',
              'Remove double cut: the two cuts around wet now have an empty ring. Select one and press Remove double cut.',
              'Erase: select the rain on the sheet and press Erase.'] } },

        { title: 'Modus tollens',
          html: `<p>Premises: “if P then Q”, and “not Q”. Conclusion: “not P”.</p>
<p>Remember that deiteration works on any graph, not only on letters. A cut with its contents can be a copy too.</p>`,
          graph: '(P (Q)) (Q)', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(P (Q)) (Q)</span>, derive <span class="egl">(P)</span>.</p>`,
            goal: '(P)',
            hint: `<p>The inner cut of the scroll, <span class="egl">(Q)</span>, is identical to the <span class="egl">(Q)</span> standing on the sheet.</p>`,
            solution: ['Deiterate: select the cut around Q that lies inside the scroll and press Deiterate.',
              'Erase: select the cut around Q on the sheet and press Erase.'] } },

        { title: 'Chaining conditionals',
          html: `<p>Premises: “if P then Q” and “if Q then R”. Conclusion: “if P then R”. This is the hypothetical syllogism.</p>
<p>The idea is to carry the second scroll to the place where Q is available, inside the first scroll, and let it fire there as in modus ponens.</p>`,
          graph: '(P (Q)) (Q (R))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(P (Q)) (Q (R))</span>, derive <span class="egl">(P (R))</span>.</p>`,
            goal: '(P (R))',
            hint: `<p>Iterate the whole scroll <span class="egl">(Q (R))</span> into the innermost area of the first scroll, next to Q. Then tidy up with the other rules.</p>`,
            solution: ['Iterate: select the scroll (Q (R)) on the sheet, press Iterate, and click inside the inner cut of the first scroll, next to Q.',
              'Erase: select the original scroll (Q (R)) on the sheet and press Erase.',
              'Deiterate: in the copied scroll, select its Q (depth 3) and press Deiterate. Its copy is the Q one level out.',
              'Remove double cut: select one of the two cuts around R and press Remove double cut.',
              'Erase: select the Q next to R (depth 2, even) and press Erase.'] } },

        { title: 'A theorem from the blank sheet',
          html: `<p>A graph that can be derived from the blank sheet, with no premises at all, is a <strong>theorem</strong>: it is true in every case. The simplest one is “if P then P”.</p>
<p>The recipe is worth remembering, because most theorems start this way. Draw a double cut on the blank sheet. Insert the assumption in the ring, which is an odd area. Then iterate it into the inner cut.</p>`,
          graph: '', mode: 'prove',
          task: {
            prompt: `<p>Starting from the blank sheet, derive <span class="egl">(P (P))</span>.</p>`,
            goal: '(P (P))',
            hint: `<p>Press <strong>Double cut</strong> with nothing selected and click on the sheet. The ring between the two new cuts is shaded: it is odd, so the <strong>Letter</strong> tool works there.</p>`,
            solution: ['Double cut: with nothing selected, press Double cut and click on the blank sheet.',
              'Insert: with the Letter tool, place P in the ring between the two cuts (depth 1, odd).',
              'Iterate: select P, press Iterate, and click inside the inner cut.'] } },

        { title: 'Contraposition',
          html: `<p>“If P then Q” says the same as “if not Q then not P”. With graphs the proof is a single step, and it can be undone by the same rule, so the two graphs are equivalent.</p>
<p>The target is a scroll whose condition is <span class="egl">(Q)</span> and whose consequence is <span class="egl">(P)</span>. Its literal reading is <code>¬(¬Q ∧ ¬¬P)</code>. The idiomatic style cancels the double cut and shows <code>P → Q</code> again, which is a fair summary: nothing has changed but the drawing.</p>`,
          graph: '(P (Q))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(P (Q))</span>, derive <span class="egl">((Q) ((P)))</span>.</p>`,
            goal: '((Q) ((P)))',
            hint: `<p>Only P needs to change. Select it and press <strong>Double cut</strong>.</p>`,
            solution: ['Double cut: select P and press Double cut.'] } },

        { title: 'Optional challenge: proof by cases',
          html: `<p>This one is optional and longer, about a dozen steps. Premises: “P or Q”, “if P then R”, “if Q then R”. Conclusion: R.</p>
<p>Nothing new is needed. Bring each conditional to the case where it applies, fire it as in modus ponens, and then look closely at what is left of the “or”.</p>`,
          graph: '((P) (Q)) (P (R)) (Q (R))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">((P) (Q)) (P (R)) (Q (R))</span>, derive <span class="egl">R</span>.</p>`,
            goal: 'R',
            hint: `<p>Iterate <span class="egl">(P (R))</span> into the cut that holds P, inside the “or”. Do the same with <span class="egl">(Q (R))</span> and the cut that holds Q. Aim for <span class="egl">((R) (R))</span>.</p>`,
            solution: ['Iterate: select the scroll (P (R)) on the sheet, press Iterate, and click inside the small cut around P in the “or” graph.',
              'Deiterate: in the copied scroll, select its P (depth 3) and press Deiterate.',
              'Remove double cut: select one of the two cuts around that R and press Remove double cut. The small cut now holds P and R.',
              'Iterate: select the scroll (Q (R)) on the sheet, press Iterate, and click inside the small cut around Q.',
              'Deiterate: in the copied scroll, select its Q (depth 3) and press Deiterate.',
              'Remove double cut: select one of the two cuts around that R and press Remove double cut. The small cut now holds Q and R.',
              'Erase: select the P next to R (depth 2, even) and press Erase.',
              'Erase: select the Q next to R (depth 2, even) and press Erase. The “or” graph is now ((R) (R)).',
              'Deiterate: select one of the two cuts around R and press Deiterate. The other one, in the same area, is its copy.',
              'Remove double cut: what is left is ((R)). Select one of its cuts and press Remove double cut.',
              'Erase: select the scroll (P (R)) on the sheet and press Erase.',
              'Erase: select the scroll (Q (R)) on the sheet and press Erase.'] } }
      ] },

    /* ================================ BETA ================================ */

    { id: 'beta-line', title: 'Beta 1: the line of identity', system: 'beta',
      steps: [
        { title: 'From sentences to things',
          html: `<p>Alpha treats “it rains” as an unbroken block. It cannot look inside a sentence such as “some man is mortal” and see that it is about a <em>thing</em>. <strong>Beta</strong> adds one new sign for that: the <strong>line of identity</strong>, a heavy line that stands for an individual.</p>
<p>A line on the sheet, attached to nothing, says “something exists”. The Reading strip writes <code>∃x ⊤</code>: there is an x, and nothing more is said about it. In this app every line carries a <strong>dot</strong>. You will see in the next chapter what the dot is for.</p>`,
          graph: '*x' },

        { title: 'Predicates and hooks',
          html: `<p>To say something about an individual, attach its line to a <strong>predicate</strong>. A predicate is a name with one or more <strong>hooks</strong>, the places where a line can attach. “is a man” has one hook.</p>
<p>This graph says “something is a man”: <code>∃x man(x)</code>. The graph itself has no variable in it. The letter x is supplied by the Reading strip, which needs names to write a formula. On the sheet, the line does that work.</p>`,
          graph: 'man:x' },

        { title: 'Draw a predicate',
          html: `<p>The <strong>Predicate</strong> tool asks for a name and a number of hooks. Each hook comes with its own fresh line.</p>`,
          graph: '',
          task: {
            prompt: `<p>Draw “something is good”. Use the <strong>Predicate</strong> tool with the name <code>good</code> and 1 hook. Type the name exactly like that, in lowercase: the check compares names letter by letter.</p>`,
            goal: 'good:x',
            hint: `<p>The result should look like <span class="egl">good:x</span>, and the Reading strip should say <code>∃x good(x)</code>.</p>` } },

        { title: 'One line, one individual',
          html: `<p>Every point of a line of identity stands for the same individual. So when one line reaches two predicates, both are said of the same thing. This graph says “something is a man and is mortal”, or “some man is mortal”: <code>∃x (man(x) ∧ mortal(x))</code>.</p>
<p>With two separate lines, <span class="egl">man:x mortal:y</span>, you get two existence claims that may be about different things: <code>∃x∃y (man(x) ∧ mortal(y))</code>. Connection is what carries the meaning.</p>`,
          graph: 'man:x mortal:x' },

        { title: 'Join two lines',
          html: `<p>The sheet says “something is a man, and something is mortal”. Make it about one and the same individual.</p>`,
          graph: 'man:x mortal:y',
          task: {
            prompt: `<p>Join the two lines so that the graph says “some man is mortal”.</p>`,
            goal: 'man:x mortal:x',
            hint: `<p>With <strong>Select</strong>, drag the dot of one line onto the dot of the other. The two lines become one: <span class="egl">man:x mortal:x</span>.</p>` } }
      ] },

    { id: 'beta-scope', title: 'Beta 2: lines and cuts', system: 'beta',
      steps: [
        { title: 'A line may cross a cut',
          html: `<p>Cuts mean what they meant in Alpha. The new fact is that a line of identity may cross a cut. Here the line starts on the sheet and runs into the cut to reach <code>good</code>.</p>
<p>Read from the outside in, as always. On the sheet you meet the line first: “there is something”. Then you enter the cut: “it is not good”. Together: “something is not good”, <code>∃x¬good(x)</code>.</p>`,
          graph: '*x (good:x)' },

        { title: 'The outermost point decides',
          html: `<p>The rule for reading lines: find the <strong>outermost point</strong> of the line, the part of it that lies inside the fewest cuts. The app marks it with the dot. The “there is something” of that line is said in the area where the dot lies, and it covers that area and everything inside it. That region is the <strong>scope</strong> of the line.</p>
<p>So the same predicate in the same cut can mean two different things. With the dot outside, as now: “something is not good”. With the whole line inside the cut: “it is false that something is good”, that is, “nothing is good”.</p>`,
          graph: '*x (good:x)',
          task: {
            prompt: `<p>Change the graph so that it says “nothing is good”.</p>`,
            goal: '(good:x)',
            hint: `<p>With <strong>Select</strong>, drag the dot into the cut. The graph becomes <span class="egl">(good:x)</span> and the Reading strip says <code>¬∃x good(x)</code>.</p>` } },

        { title: 'Everything',
          html: `<p>There is no separate sign for “every”. It is built from what you have. “Everything is good” means “it is false that something is not good”. Draw exactly that: the graph for “something is not good”, with a cut around all of it, line included.</p>
<p>The literal reading is <code>¬∃x¬good(x)</code>. The idiomatic reading is <code>∀x good(x)</code>. The useful rule of thumb: a line whose dot lies in an <em>even</em> area reads “something”, and a line whose dot lies in an <em>odd</em> area reads “everything” or “anything”.</p>`,
          graph: '(*x (good:x))' },

        { title: 'Draw “everything is good”',
          html: `<p>Build the graph from the last step yourself. Three things have to be right: <code>good</code> lies inside two cuts, its line reaches out of the inner cut, and the dot of the line stays inside the outer cut.</p>`,
          graph: '',
          task: {
            prompt: `<p>Draw “everything is good”. The predicate name is <code>good</code>, with 1 hook.</p>`,
            goal: '(*x (good:x))',
            hint: `<p>Place <code>good</code>, select it and press <strong>Cut</strong>, then select that cut and press <strong>Cut</strong> again. Now look at the dot. It must lie in the shaded ring between the two cuts. If it is elsewhere, drag it there. Target: <span class="egl">(*x (good:x))</span>.</p>` } },

        { title: 'Passing through is not starting',
          html: `<p>A common mistake is to read “every” whenever a line touches an odd area. Only the dot counts. In this graph the line passes through the shaded ring, but its dot is on the sheet, which is even. So the line reads “something”.</p>
<p>What does the graph say? Decide, then check the Reading strip. The answer: “something is good”, <code>∃x good(x)</code>. The two cuts form a double cut, with only the line passing through the ring, and they cancel.</p>`,
          graph: '*x ((good:x))' }
      ] },

    { id: 'beta-forms', title: 'Beta 3: the four classic sentence forms', system: 'beta',
      steps: [
        { title: 'Some man is mortal',
          html: `<p>Traditional logic studied four forms of sentence, named by the letters A, E, I and O. You can now draw all four. They are worth learning as shapes.</p>
<p>Form <strong>I</strong>, “some A is B”, needs no cut: one line on the sheet with both predicates on it. <code>∃x (man(x) ∧ mortal(x))</code>.</p>`,
          graph: 'man:x mortal:x' },

        { title: 'Some man is not mortal',
          html: `<p>Form <strong>O</strong>, “some A is not B”, keeps the line on the sheet and denies only the second predicate.</p>`,
          graph: 'man:x mortal:x',
          task: {
            prompt: `<p>Change the graph so that it says “some man is not mortal”.</p>`,
            goal: 'man:x (mortal:x)',
            hint: `<p>Select <code>mortal</code> alone and press <strong>Cut</strong>. The line must still start on the sheet, at <code>man</code>, and cross into the cut: <span class="egl">man:x (mortal:x)</span>. The Reading strip should say <code>∃x (man(x) ∧ ¬mortal(x))</code>.</p>` } },

        { title: 'Every man is mortal',
          html: `<p>Form <strong>A</strong>, “every A is B”, denies form O: “it is false that some man is not mortal”. Literal reading: <code>¬∃x (man(x) ∧ ¬mortal(x))</code>. Idiomatic reading: <code>∀x (man(x) → mortal(x))</code>.</p>
<p>Look at the shape. It is the scroll from Alpha, <span class="egl">(P (Q))</span>, with a line running from the condition to the consequence. The dot is in the outer cut, an odd area, so the line reads “anything”: “take anything, if it is a man, then it is mortal”.</p>`,
          graph: '(man:x (mortal:x))' },

        { title: 'No man is mortal',
          html: `<p>Form <strong>E</strong>, “no A is B”, denies form I: “it is false that some man is mortal”.</p>`,
          graph: 'man:x mortal:x',
          task: {
            prompt: `<p>Change the graph so that it says “no man is mortal”.</p>`,
            goal: '(man:x mortal:x)',
            hint: `<p>Select both predicates and press <strong>Cut</strong>. The whole line must be inside the cut, so if the dot was left outside, drag it in. Target: <span class="egl">(man:x mortal:x)</span>, read <code>¬∃x (man(x) ∧ mortal(x))</code>.</p>` } },

        { title: 'Four forms, one extra cut',
          html: `<p>Put the four side by side. I is <span class="egl">man:x mortal:x</span> and E is <span class="egl">(man:x mortal:x)</span>. O is <span class="egl">man:x (mortal:x)</span> and A is <span class="egl">(man:x (mortal:x))</span>. Each pair differs by one enclosing cut, so in each pair exactly one sentence is true. Logicians call such pairs contradictories.</p>
<p>One more thing can be read off the drawings. Forms A and E have no line on the sheet, so they do not claim that anything exists. “Every unicorn is white” is true if there are no unicorns. Forms I and O do have a line on the sheet, and they do claim existence. That is why “every A is B” does not by itself give you “some A is B”.</p>`,
          graph: '(man:x (mortal:x))' }
      ] },

    { id: 'beta-relations', title: 'Beta 4: relations and the order of quantifiers', system: 'beta',
      steps: [
        { title: 'Predicates with two hooks',
          html: `<p>A predicate may have more than one hook. “loves” has two: one for the lover and one for the loved. The order of the hooks matters, and the app fixes it by position: hook 1 leaves the name on the left, hook 2 on the right.</p>
<p>This graph has two separate lines, so it says “something loves something”: <code>∃x∃y loves(x, y)</code>. A predicate that relates two or more things is called a <strong>relation</strong>.</p>`,
          graph: 'loves:x,y' },

        { title: 'Everyone loves someone',
          html: `<p>Now combine relations with cuts. Look at where each dot is. The left line, the lover, has its dot in the outer cut, an odd area: “everything”. The right line, the loved, lies wholly inside the inner cut, an even area: “something”.</p>
<p>Reading from the outside in, you meet the “everything” first: “for everything there is something that it loves”. <code>∀x∃y loves(x, y)</code>. Since the loved one is picked inside the scope of the lover, it may be a different one for each lover.</p>`,
          graph: '(*x (loves:x,y))' },

        { title: 'Someone is loved by everyone',
          html: `<p>Swapping the order of “every” and “some” changes the meaning. In a formula you swap two symbols. In a graph you move one dot. The predicate and the cuts stay where they are.</p>`,
          graph: '(*x (loves:x,y))',
          task: {
            prompt: `<p>Change the graph so that it says “there is something that everything loves”.</p>`,
            goal: '*y (*x (loves:x,y))',
            hint: `<p>Drag the dot of the right-hand line, the one on hook 2, out to the sheet. The line now starts outside both cuts: <span class="egl">*y (*x (loves:x,y))</span>. The Reading strip names lines in the order it meets them, so it shows <code>∃x∀y loves(y, x)</code>: the one loved is now called x.</p>` } },

        { title: 'Restricting to persons',
          html: `<p>To talk about people only, hang <code>person</code> on each line. This graph says “every person loves some person”: <code>∀x (person(x) → ∃y (person(y) ∧ loves(x, y)))</code>.</p>
<p>Compare with <span class="egl">person:y (person:x (loves:x,y))</span>, where the loved person's line starts on the sheet: “some person is loved by every person”, <code>∃x (person(x) ∧ ∀y (person(y) → loves(y, x)))</code>. In both graphs <code>loves</code> sits at depth 2. The only difference is how far out one line reaches.</p>`,
          graph: '(person:x (person:y loves:x,y))' },

        { title: 'One line on both hooks',
          html: `<p>Nothing stops one line from filling both hooks of the same predicate. Then the lover and the loved are the same individual. <span class="egl">loves:x,x</span> says “something loves itself”.</p>`,
          graph: 'loves:x,y',
          task: {
            prompt: `<p>Change the graph so that it says “nothing loves itself”.</p>`,
            goal: '(loves:x,x)',
            hint: `<p>First drag one dot onto the other, so that a single line fills both hooks. Then select <code>loves</code> and press <strong>Cut</strong>, and make sure the dot ends up inside the cut. Target: <span class="egl">(loves:x,x)</span>, read <code>¬∃x loves(x, x)</code>.</p>` } }
      ] },

    { id: 'beta-identity', title: 'Beta 5: identity and counting', system: 'beta',
      steps: [
        { title: 'Two lines are not yet two things',
          html: `<p>This graph has two lines, each with a man on it: <code>∃x∃y (man(x) ∧ man(y))</code>. Does it say there are two men? No. Two separate lines <em>may</em> stand for two things, but nothing says they must. If there is only one man, the graph is still true, with both lines standing for him.</p>
<p>To count, you need a way to say that two lines stand for <em>different</em> individuals.</p>`,
          graph: 'man:x man:y' },

        { title: 'Not the same',
          html: `<p>Joining two lines says “these are the same”. Denying that takes a cut. Peirce drew a line that runs into an otherwise empty cut and out again: its two outside parts are said <em>not</em> to be one.</p>
<p>In this app the meeting point is made explicit. Inside the cut sits an <strong>identity junction</strong>, a small node that says the two lines attached to it are the same individual. The cut denies it. So this graph says “there are two things that are not the same”, in other words “there are at least two things”: <code>∃x∃y (x ≠ y)</code>, or literally <code>∃x∃y¬(x = y)</code>.</p>`,
          graph: '*x *y (x=y)' },

        { title: 'At least two men',
          html: `<p>A junction is added with the <strong>Predicate</strong> tool, using the name <code>=</code> and 2 hooks. Like any predicate it arrives with a fresh line on each hook, and you join those to the lines you want to compare.</p>`,
          graph: 'man:x man:y',
          task: {
            prompt: `<p>Add to the graph so that it says “there are at least two men”: the two men are not the same.</p>`,
            goal: 'man:x man:y (x=y)',
            hint: `<p>Click an empty spot with the <strong>Cut</strong> tool. Inside the new cut, place a predicate named <code>=</code> with 2 hooks. Then drag the dot of one junction line onto the dot of the first man's line, and the other onto the second. Target: <span class="egl">man:x man:y (x=y)</span>, read <code>∃x∃y (man(x) ∧ man(y) ∧ x ≠ y)</code>.</p>` } },

        { title: 'Exactly one',
          html: `<p>“There is exactly one king” has two parts: there is a king, and any king is that one. The second part is a scroll, as in “every man is mortal”, whose consequence is an identity junction.</p>
<p>Follow the lines. One starts on the sheet at the outer <code>king</code> and runs through both cuts to the junction. The other has its dot in the outer cut, so it reads “any”. Together: <code>∃x (king(x) ∧ ∀y (king(y) → x = y))</code>. Add one more predicate on the outer line, <span class="egl">king:x bald:x (king:y (x=y))</span>, and you have “the king is bald”.</p>`,
          graph: 'king:x (king:y (x=y))' },

        { title: 'Branching lines',
          html: `<p>A line of identity may branch. Here one line reaches three predicates, and all three are said of the same individual: “there is a male human African”, an example of Peirce's own. <code>∃x (male(x) ∧ human(x) ∧ african(x))</code>.</p>
<p>Peirce called a point where three branches meet a point of <em>teridentity</em>. In this app a line simply has as many hooks as you join to it. To add a branch, drag the dot of another line onto this one.</p>`,
          graph: 'male:x human:x african:x' }
      ] },

    { id: 'beta-rules', title: 'Beta 6: rules and proofs', system: 'beta',
      steps: [
        { title: 'The same rules, plus two for lines',
          html: `<p>All five Alpha rules carry over to Beta. Lines add a few conditions:</p>
<ul><li><strong>Iterate</strong>: the copy stays attached to the same outer lines as the original.</li><li><strong>Deiterate</strong>: the two copies must be attached to the same lines.</li><li><strong>Double cut</strong>: lines may pass through the ring, as long as nothing else is in it.</li></ul>
<p>And lines get an erasure and an insertion of their own. <strong>Sever</strong> detaches a line from a hook, and counts as an erasure: it needs an even area. <strong>Join</strong> connects two lines, and counts as an insertion: it needs an odd area.</p>`,
          graph: 'man:x mortal:x', mode: 'prove' },

        { title: 'Sever: forgetting that two things are one',
          html: `<p>“Some man is mortal” says that one individual is both. If you sever the line, you are left with “something is a man, and something is mortal”. That says less, so the step is sound.</p>
<p>Precisely: a hook may be severed when there is an even area between the hook and the outermost point of its line. Here everything is on the sheet, which is even.</p>`,
          graph: 'man:x mortal:x', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">man:x mortal:x</span>, derive <span class="egl">man:x mortal:y</span>.</p>`,
            goal: 'man:x mortal:y',
            hint: `<p>Pick the <strong>Sever</strong> tool and click the hook where the line meets <code>mortal</code>.</p>`,
            solution: ['Sever: with the Sever tool, click the hook of mortal. It gets a line of its own.'] } },

        { title: 'Erase a predicate',
          html: `<p>Erasure works as in Alpha: a predicate in an even area may be erased, and its hooks let go of their lines. A line left with nothing on it would only say “something exists”, and the app removes it together with the predicate.</p>`,
          graph: 'man:x mortal:y', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">man:x mortal:y</span>, derive <span class="egl">man:x</span>. With the previous step, this shows that “some man is mortal” implies “something is a man”.</p>`,
            goal: 'man:x',
            hint: `<p>Select <code>mortal</code> and press <strong>Erase</strong>.</p>`,
            solution: ['Erase: select mortal and press Erase.'] } },

        { title: 'Insert and join in an odd area',
          html: `<p>In an odd area you may insert any predicate, and you may join lines. Both make the denied claim more specific, which makes the denial weaker. From “no man is immortal” it follows that “no Greek man is immortal”.</p>
<p>A join is allowed when the outermost point of the inner of the two lines lies in an odd area. On the sheet it would not be sound: from <span class="egl">man:x mortal:y</span> you cannot conclude that the man is the mortal one.</p>`,
          graph: '(man:x immortal:x)', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(man:x immortal:x)</span>, derive <span class="egl">(man:x greek:x immortal:x)</span>. The new predicate is named <code>greek</code>, with 1 hook.</p>`,
            goal: '(man:x greek:x immortal:x)',
            hint: `<p>With the <strong>Predicate</strong> tool, place <code>greek</code> inside the cut. It arrives with its own line. Drag that line's dot onto the dot of the other line to join them.</p>`,
            solution: ['Insert: with the Predicate tool, place greek (1 hook) inside the cut (depth 1, odd).',
              'Join: drag the dot of the new line onto the dot of the line that holds man and immortal. Both dots are in the odd area.'] } },

        { title: 'A double cut with a line through it',
          html: `<p>A double cut may be removed even when a line passes through its ring, as long as the line only passes through. Here the line starts on the sheet and ends at <code>mortal</code>, so the ring holds nothing of its own.</p>
<p>Compare with “everything is good”, <span class="egl">(*x (good:x))</span>. There the dot of the line lies in the ring. The ring is not empty, and the two cuts are not a double cut. Removing them would turn “everything is good” into “something is good”.</p>`,
          graph: 'man:x ((mortal:x))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">man:x ((mortal:x))</span>, derive <span class="egl">man:x mortal:x</span>.</p>`,
            goal: 'man:x mortal:x',
            hint: `<p>Select one of the two cuts and press <strong>Remove double cut</strong>.</p>`,
            solution: ['Remove double cut: select one of the two cuts around mortal and press Remove double cut.'] } },

        { title: 'Socrates is mortal',
          html: `<p>The most famous argument in logic. Premises: “Socrates is a man”, drawn as one line with <code>socrates</code> and <code>man</code> on it, and “every man is mortal”. Conclusion: “Socrates is mortal”.</p>
<p>The key step is a join. The “any man” line has its dot in the outer cut, an odd area, so it may be joined to the Socrates line, which reaches into every cut from the sheet. That is how graphs apply a general statement to a particular case. After the join, the rest is modus ponens.</p>`,
          graph: 'socrates:x man:x (man:y (mortal:y))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">socrates:x man:x (man:y (mortal:y))</span>, derive <span class="egl">socrates:x mortal:x</span>.</p>`,
            goal: 'socrates:x mortal:x',
            hint: `<p>Drag the dot inside the outer cut onto the dot of the Socrates line. Now the <code>man</code> inside the cut is attached to the same line as the <code>man</code> on the sheet, so it is a copy.</p>`,
            solution: ['Join: drag the dot of the line inside the scroll onto the dot of the Socrates line on the sheet. The inner dot is in an odd area.',
              'Deiterate: select the man inside the outer cut and press Deiterate. Its copy on the sheet is attached to the same line.',
              'Remove double cut: select one of the two cuts around mortal and press Remove double cut. The line passes through the ring.',
              'Erase: select the man on the sheet and press Erase.'] } },

        { title: 'The syllogism Barbara',
          html: `<p>Premises: “every man is mortal” and “every Greek is a man”. Conclusion: “every Greek is mortal”. Medieval logicians named this pattern Barbara. Peirce proved it with graphs in six steps, and you can follow the same route.</p>
<p>It is the hypothetical syllogism from Alpha with one extra step, a join. Note that the two <code>man</code> predicates cannot be deiterated until they are on the same line.</p>`,
          graph: '(man:x (mortal:x)) (greek:y (man:y))', mode: 'prove',
          task: {
            prompt: `<p>From <span class="egl">(man:x (mortal:x)) (greek:y (man:y))</span>, derive <span class="egl">(greek:x (mortal:x))</span>.</p>`,
            goal: '(greek:x (mortal:x))',
            hint: `<p>Iterate the whole first scroll into the innermost area of the second, next to its <code>man</code>. The copy brings its own line. Join that line to the Greek line.</p>`,
            solution: ['Iterate: select the scroll for “every man is mortal”, press Iterate, and click inside the inner cut of the other scroll, next to its man.',
              'Erase: select the original scroll for “every man is mortal” on the sheet and press Erase.',
              'Join: drag the dot of the copied scroll\'s line (depth 3, odd) onto the dot of the Greek line.',
              'Deiterate: select the man inside the copied scroll (depth 3) and press Deiterate. The man one level out is on the same line.',
              'Erase: select the remaining man (depth 2, even) and press Erase.',
              'Remove double cut: select one of the two cuts around mortal and press Remove double cut.'] } }
      ] },

    { id: 'wrap-up', title: 'Where to go next', system: 'beta',
      steps: [
        { title: 'What the graphs are for',
          html: `<p>You now know all of Alpha and Beta: two signs, the cut and the line, plus placing things together. Alpha has the strength of propositional logic and Beta that of first-order logic with identity. There are no variables, so there is nothing to rename or substitute. Applying a general statement to a case is done by joining two lines.</p>
<p>Peirce did not design the graphs for speed. He wanted the rules to break reasoning into the smallest possible steps, so that each step could be inspected. He described the graphs as “moving pictures of thought” and counted them as his masterpiece.</p>`,
          graph: '(man:x (mortal:x))' },

        { title: 'Keep exploring',
          html: `<p>The <strong>Examples</strong> tab has more graphs to read and more proofs to try. You can also switch to <strong>Edit</strong> mode, press <strong>Clear</strong>, and draw sentences of your own while watching the Reading strip.</p>
<p>Peirce also began a third part, <strong>Gamma</strong>, meant for reasoning about possibility and necessity. He never finished it, and it is not part of this app.</p>
<p>One last graph to read on your own. It uses everything from the Beta chapters. What does it say about <code>loves</code>? Decide, then check the Reading strip. It should show <code>∀x∀y (loves(x, y) → loves(y, x))</code>: love is always returned.</p>`,
          graph: '(loves:x,y (loves:y,x))' }
      ] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
