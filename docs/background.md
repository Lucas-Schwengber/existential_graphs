---
title: "Background: Peirce's existential graphs (Alpha and Beta)"
created: 2026-12-26
updated: 2026-12-26
authors: CLAUDE (C)
---

Reference for writing the tutorial. Claims marked "(unverified)" come from memory and were not checked against a source in this session.

## Notation used in this file (C)

- **Alpha, linear form.** `( ... )` is a cut, juxtaposition is conjunction, order is irrelevant. `(P (Q))` is a cut holding `P` and a cut holding `Q`. "Blank" is the empty sheet.
- **Beta, linear form.** `Px`, `Lxy` are predicates whose hooks are attached to the lines named `x`, `y`. `[x]` marks the area holding the **outermost part** of line `x` (where its quantifier sits). `x=y` inside an area means lines `x` and `y` are joined there. Names are only labels for this file; the graphs have no variables.
- **Depth** of an area is the number of cuts around it. The sheet has depth 0. Even depth is a **positive** area, odd depth a **negative** area. (Wikipedia's article counts depth differently in places; the convention here is the one used by Roberts, Shin, Dau and Sowa.)

## 1. History and motivation (C)

- **1882.** Peirce sketches a graphical logic of relatives (date per Wikipedia; a letter to O. H. Mitchell, unverified).
- **1896.** He invents the *entitative graphs* (juxtaposition is disjunction), published in "The Logic of Relatives" (*The Monist*, 1897). Within about a month he switches to the dual system, the *existential graphs* (EG), where juxtaposition is conjunction and a bare line asserts existence (Bellucci and Pietarinen 2016).
- **1903.** The Lowell Lectures give the division into **Alpha** (propositional logic), **Beta** (first-order logic with identity) and **Gamma** (modal and higher-order, never finished) (unverified that the division first appears here; SEP cites the 1903 texts CP 4.414-415, 4.442, 4.458 for the rules and the line of identity).
- **1906.** "Prolegomena to an Apology for Pragmaticism" (*The Monist*, CP 4.530-572) adds the tinctured graphs.
- **1909.** MS 514, his clearest tutorial (dated by Sowa). It draws negative areas as **shaded** instead of only ovals, and states the rules as three symmetric pairs. He kept working on EG until about 1911; he died in 1914.
- **Reception.** Little read until the theses of Don Roberts (1963, book 1973) and J. Jay Zeman (1964). Zeman showed Alpha is equivalent to propositional logic and Beta to first-order logic with equality.

Motivation. Peirce had already built the algebraic notation for quantifiers (1880-1885), so EG was a deliberate second notation. He called it his "chef d'oeuvre" (SEP) and said the graphs put before us "moving pictures of thought" (c. 1906; location CP 4.8 unverified). His reasons:

- **Iconicity.** The diagram should resemble the logical structure it stands for: one individual is one continuous line, negation is a boundary separating what is denied, conjunction is simply being on the same sheet.
- **Analysis.** The rules should "dissect the reasoning into the greatest possible number of distinct steps" (MS 514). The aim is to study inference, not to compute quickly.
- **Economy.** Two signs (line, cut) plus juxtaposition give all of first-order logic. No variables, so no rules for substitution or renaming.

## 2. Alpha (C)

### Syntax and meaning

| Element | Meaning |
| --- | --- |
| Sheet of assertion (blank) | Truth. Whatever is written on it is asserted. |
| Letter `P` | The proposition P. |
| Juxtaposition `P Q` | P and Q. Position and order mean nothing. |
| Cut `(P)`, a closed curve | Not P. Cuts may nest and sit side by side; they never intersect. Shape and size mean nothing. |
| Empty cut `()` | Falsity (the negation of the blank). |

The space directly inside a cut is its **area**. The sheet is the outermost area.

### Reading (endoporeutic)

Peirce's term "endoporeutic" means the graph is interpreted **from the outside in**: start at the sheet, conjoin what lies there, and treat each cut as "it is false that" applied to its contents. `(P (Q))` reads "not (P and not Q)".

Shin (2002) stresses that one graph has several equally correct readings. `((R) (S))` is at once ¬(¬R ∧ ¬S), R ∨ S and ¬R → S (SEP).

### Derived connectives

| Formula | Graph | Remark |
| --- | --- | --- |
| P → Q | `(P (Q))` | The **scroll**: outer area holds the antecedent, inner cut the consequent. Peirce often drew it as one self-crossing curve; it is two nested cuts. |
| P ∨ Q | `((P) (Q))` | A cut holding one cut per disjunct. |
| P ↔ Q | `(P (Q)) (Q (P))` | Two scrolls side by side. |
| ¬P ∧ ¬Q | `(P) (Q)` | |
| P → (Q ∨ R) | `(P (Q) (R))` | One cut, the antecedent bare, each alternative in its own cut. |

### The five rules

A rule may be applied to any subgraph, at any depth, subject to its condition.

1. **Erasure.** Any graph in a **positive (even)** area may be erased.
2. **Insertion.** Any graph whatever may be written in a **negative (odd)** area.
3. **Iteration.** A graph occurring in area *a* may be copied into *a* itself or into any area nested inside *a*, at any depth, positive or negative. The copy may not be placed inside the instance being copied.
4. **Deiteration.** A graph may be erased if another instance of it lies in the same area or in an area enclosing it (that is, if it could have been produced by iteration). Parity is irrelevant.
5. **Double cut.** Two cuts, one directly inside the other with **nothing in the ring between them**, may be drawn around any graph (including the blank) in any area, or removed.

Rules 1 and 2 are one-way (they weaken). Rules 3, 4 and 5 are equivalences. The only axiom is the blank sheet: a graph derivable from blank is a theorem. Peirce in MS 514 pairs them as three "permissions": erase/insert, iterate/deiterate, add/remove double cut.

### Worked proofs

Each line is the whole sheet after the named step.

**(a) Modus ponens.** `P (P (Q))` ⊢ `Q`

1. `P (P (Q))` premises
2. `P ((Q))` deiteration: the inner `P` (depth 1) has a copy on the sheet
3. `P Q` double cut removed
4. `Q` erasure of `P` (depth 0)

**(b) Modus tollens.** `(P (Q)) (Q)` ⊢ `(P)`

1. `(P (Q)) (Q)` premises
2. `(P) (Q)` deiteration: the inner `(Q)` (in the depth-1 area) has a copy on the sheet
3. `(P)` erasure of `(Q)` (depth 0)

**(c) Hypothetical syllogism.** `(P (Q)) (Q (R))` ⊢ `(P (R))`

1. `(P (Q)) (Q (R))` premises
2. `(P (Q (Q (R)))) (Q (R))` iteration of `(Q (R))` from the sheet into the depth-2 area
3. `(P (Q (Q (R))))` erasure of `(Q (R))` on the sheet
4. `(P (Q ((R))))` deiteration: the `Q` at depth 3 has a copy at depth 2
5. `(P (Q R))` double cut removed
6. `(P (R))` erasure of `Q` (depth 2)

**(d) Identity, P → P, from blank.**

1. blank
2. `(())` double cut
3. `(P ())` insertion of `P` (depth 1)
4. `(P (P))` iteration of `P` into the inner cut

This is the standard pattern for theorems: double cut, insert the hypothesis in the negative area, then iterate into the positive area.

**(e) Contraposition.** `(P (Q))` ⊢ `((Q) ((P)))`, that is ¬Q → ¬P

1. `(P (Q))` premise
2. `(((P)) (Q))` double cut around `P`

One step, and reversible. The result is the scroll with antecedent `(Q)` and consequent `(P)`.

**(f) De Morgan.**

- `(P Q)` ⊢ `(((P)) ((Q)))`: two double-cut insertions. The result reads ¬P ∨ ¬Q. Reversible.
- `(((P) (Q)))` ⊢ `(P) (Q)`: one double-cut removal turns ¬(P ∨ Q) into ¬P ∧ ¬Q. Reversible.

**(g) Peirce's law, ((P → Q) → P) → P, from blank.** Target: `(((P (Q)) (P)) (P))`

1. blank
2. `(())` double cut
3. `(P ())` insertion of `P` (depth 1)
4. `(P (P))` iteration of `P` into the inner cut
5. `(((P)) (P))` double cut around the depth-1 `P`
6. `(((P) (P)) (P))` iteration of `(P)` within its own area (depth 2)
7. `(((P (Q)) (P)) (P))` insertion of `(Q)` in one copy (depth 3, odd)

**(h) Leibniz's praeclarum theorema, ((P→R) ∧ (Q→S)) → ((P∧Q) → (R∧S)), from blank.** Seven steps (Sowa; 43 in *Principia*). The linear forms are mine, following the steps Sowa describes.

1. `(())` double cut
2. `((P (R)) (Q (S)) ())` insertion of both hypotheses (depth 1)
3. `((P (R)) (Q (S)) ((P (R))))` iteration of `(P (R))` into the depth-2 area
4. `((P (R)) (Q (S)) ((P Q (R))))` insertion of `Q` (depth 3)
5. `((P (R)) (Q (S)) ((P Q (R (Q (S))))))` iteration of `(Q (S))` into the depth-4 area
6. `((P (R)) (Q (S)) ((P Q (R ((S))))))` deiteration of `Q` (depth 5; copy at depth 3)
7. `((P (R)) (Q (S)) ((P Q (R S))))` double cut removed

## 3. Beta (C)

### Syntax

- **Line of identity.** A heavy line. On its own it asserts "something exists". Every point of it denotes the same individual, so it asserts both existence and identity.
- **Spots (predicates) and hooks.** A predicate name with one hook (peg) per argument place, in a fixed order. A hook is filled by an end of a line. `—man` is "there is a man". Peirce's terms: medad (0 hooks, a proposition), monad, dyad, triad.
- **Loose end.** A line end attached to nothing is allowed.
- **Branching.** A line may fork. A three-way fork is a point of **teridentity**: the three branches denote one individual. `male—<human, African` is "something is male, human and African".
- **Ligature.** A connected network of lines, in particular a line that crosses cuts. Peirce treats the part in each area as a separate line abutting the next at the cut; the whole is the ligature.
- **Cuts** as in Alpha. A spot lies wholly in one area. Lines may cross cuts.

### Quantifier scope

Find the **outermost (least enclosed) part** of the line.

- Outermost part in a positive area: "something" (∃ at that area).
- Outermost part in a negative area: "anything" (∃ under a negation, so effectively ∀).
- The less enclosed the outermost part, the wider the scope.

In first-order terms: put ∃x at the outermost area the line touches; cuts are ¬; everything in one area is conjoined.

### Identity and non-identity

- Joining two lines states identity.
- A line that runs from outside a cut, through an otherwise empty cut, and out again states **non-identity** of its two outer parts: `[x] [y] (x=y)` is ∃x∃y ¬(x = y). The two outer segments are separate lines that meet inside the cut.

### Standard readings

| English | Formula | Graph |
| --- | --- | --- |
| Something is P | ∃x Px | `[x] Px` |
| Something is not P | ∃x ¬Px | `[x] (Px)`: line starts on the sheet, crosses into the cut |
| Nothing is P | ¬∃x Px | `([x] Px)`: line wholly inside the cut |
| Everything is P | ∀x Px | `([x] (Px))`: line starts at depth 1, crosses into the inner cut |
| **A** Every A is B | ∀x(Ax → Bx) | `([x] Ax (Bx))` |
| **E** No A is B | ¬∃x(Ax ∧ Bx) | `([x] Ax Bx)` |
| **I** Some A is B | ∃x(Ax ∧ Bx) | `[x] Ax Bx` |
| **O** Some A is not B | ∃x(Ax ∧ ¬Bx) | `[x] Ax (Bx)` |
| At least two things | ∃x∃y x≠y | `[x] [y] (x=y)` |
| Exactly one P | ∃x(Px ∧ ¬∃y(Py ∧ y≠x)) | `[x] Px ([y] Py (x=y))` |
| Everyone loves someone | ∀x∃y Lxy | `([x] ([y] Lxy))` |
| Someone is loved by everyone | ∃y∀x Lxy | `[y] ([x] (Lxy))` |

A is O inside a cut, and E is I inside a cut: the contradictory pairs of the square of opposition differ by one enclosing cut. A and E have no line on the sheet, so they carry no existential import.

In the last two rows the spot `L` sits at depth 2 both times. Only the outermost point of the `y` line differs (depth 2 versus the sheet).

### Rules

The five Alpha rules apply to whole subgraphs, with these additions for lines (Peirce MS 514, Sowa's commentary, Roberts 1973; the lettered clauses follow Roberts from memory, wording unverified).

1. **Erasure (positive areas).** Any graph may be erased, and any portion of a line lying in a positive area may be erased, i.e. the line may be **cut** there. Erasing a spot leaves its lines with loose ends. Cutting a line is existential generalization: "some boy is industrious" becomes "there is a boy and there is something industrious" (MS 514, figs. 7-8).
2. **Insertion (negative areas).** Any graph may be inserted, attached or not to lines present there, and two lines (or two parts of lines) lying in the same negative area may be **joined** there. Joining is universal instantiation.
3. **Iteration.** A graph may be copied into its own area or any area nested in it, provided each hook of the copy is connected to the **same** line as the original (the line is extended inward to reach it). Lines wholly inside the copied graph are duplicated with it. Consequently: (a) a branch with a loose end may be added to any line, without crossing a cut; (b) a loose end may be extended **inward** through cuts; (c) an extended line may be joined to the corresponding line of an iterated copy.
4. **Deiteration.** Any graph that could have resulted from iteration may be erased: a copy in the same or an enclosing area exists **with identical connections**. Consequently a loose-ended branch may be retracted, and a loose end may be retracted **outward** through cuts.
5. **Double cut.** As in Alpha. The ring still counts as empty if lines pass straight through it from outside the outer cut to inside the inner cut, with no branching or attachment in the ring.

A line may never be extended outward, and never cut in a negative area or joined in a positive area (except as part of iteration/deiteration).

Roberts also takes the unattached line on the sheet as given (the universe is non-empty) (unverified).

### Worked derivations

**(a) ∃x(Px ∧ Qx) ⊢ ∃x Px.**

1. `[x] Px Qx`: one line on the sheet joining `P` and `Q`.
2. Erasure: cut the line between the spots (positive area). Now `[x] Px [y] Qy`.
3. Erasure: erase `Q` with its line. Result `[x] Px`.

**(b) Barbara: Any M is P, any S is M ⊢ any S is P.** Peirce's own six steps (MS 514, figs. 11-16).

0. `([x] Mx (Px)) ([y] Sy (My))`
1. Iteration: copy the major premise into the innermost area of the minor (depth 2): `([x] Mx (Px)) ([y] Sy (My ([z] Mz (Pz))))`
2. Erasure: erase the major premise on the sheet.
3. Insertion (join): in the depth-3 area, which is negative, join line `z` to line `y` (extended inward from depth 1): `([y] Sy (My (My (Py))))`
4. Deiteration: the `My` at depth 3 now has the same connection as the `My` at depth 2; erase it: `([y] Sy (My ((Py))))`
5. Erasure: erase `My` at depth 2 (positive): `([y] Sy (((Py))))`
6. Double cut removed (the line passes through the ring): `([y] Sy (Py))`

Step 4 is impossible before step 3: the two `M`s were on different lines.

**(c) All men are mortal; Socrates is a man ⊢ Socrates is mortal.** Socrates is the monadic predicate `S` ("is Socrates").

0. `[y] Sy My` and `([x] Mx (Dx))`
1. Iteration: extend line `y` inward into the depth-1 area (loose end).
2. Insertion (join): join that end to line `x` at depth 1: `[y] Sy My (My (Dy))`
3. Deiteration: inner `My` has a copy on the sheet on the same line: `[y] Sy My ((Dy))`
4. Double cut removed: `[y] Sy My Dy`
5. Erasure of `My`: `[y] Sy Dy`

This is modus ponens (Alpha proof (a)) plus one join. There is no substitution of terms for variables: instantiation is joining lines.

## 4. Illustrative examples (C)

"MS 514" marks Peirce's own examples from that manuscript.

| # | English | Formula | Graph and structure |
| --- | --- | --- | --- |
| 1 | Some man eats a man (MS 514) | ∃x∃y(Mx ∧ My ∧ Exy) | `[x] [y] Mx My Exy`. No cuts. Two separate lines, each from a `man` to one hook of `eats`. |
| 2 | It is false that there is a phoenix / Something is not a phoenix (MS 514, figs. 1-2) | ¬∃x Fx / ∃x ¬Fx | `([x] Fx)` versus `[x] (Fx)`. Same ink except the line pokes out of the cut in the second. |
| 3 | If it thunders, it lightens (MS 514, fig. 3) | ∀x(Tx → Lx), x a time | `([x] Tx (Lx))`. Line starts at depth 1. Remove the outer cut and you get fig. 4, "it thunders without lightning". |
| 4 | Every man will die / There is a man who will not die (MS 514, figs. 5-6) | ∀x(Mx → Dx) / ∃x(Mx ∧ ¬Dx) | `([x] Mx (Dx))` versus `[x] Mx (Dx)`. Each is the other inside a cut. |
| 5 | There is a male human African (MS 514) | ∃x(Mx ∧ Hx ∧ Ax) | One line branching at a teridentity point to three spots, on the sheet. |
| 6 | Every Catholic adores some woman (Roberts 1973, p. 52) | ∀x(Cx → ∃y(Wy ∧ Axy)) | `([x] Cx ([y] Wy Axy))`. Line `x` outermost at depth 1; line `y` wholly at depth 2. |
| 7 | Some woman is adored by every Catholic (Roberts) | ∃y(Wy ∧ ∀x(Cx → Axy)) | `[y] Wy ([x] Cx (Axy))`. Line `y` starts on the sheet at `W` and runs through both cuts to `A`. |
| 8 | No communication with anybody is known for certain; hence none with anybody deceased (MS 514, figs. 9-10) | ¬∃x∃y(Kx ∧ Cxy) ⊢ ¬∃x∃y(Kx ∧ Cxy ∧ Dy) | `([x] [y] Kx Cxy)`, then insert `D` on line `y` inside the cut. A one-step insertion in a negative area. |
| 9 | Any phoenix is a bird; any phoenix rises from its ashes; so some bird rises from its ashes? (Darapti, MS 514) | ∀x(Fx→Bx), ∀x(Fx→Rx) ⊬ ∃x(Bx ∧ Rx) | Both premises have every line inside a cut; the conclusion needs a line on the sheet. Peirce's counterexample to the traditional mood. |
| 10 | Exactly one thing is P | ∃x(Px ∧ ∀y(Py → y=x)) | `[x] Px ([y] Py (x=y))`. Line `x` goes from the sheet through both cuts and meets `y` at depth 2. |
| 11 | There are at least three things (MS 514 commentary) | ∃x∃y∃z(x≠y ∧ y≠z ∧ z≠x) | A triangle of line on the sheet with a small cut across each side. |
| 12 | There are exactly two Ps | ∃x∃y(Px ∧ Py ∧ x≠y ∧ ∀z(Pz → z=x ∨ z=y)) | `[x] [y] Px Py (x=y) ([z] Pz (z=x) (z=y))`. |
| 13 | The present king of France is bald (Russell) | ∃x(Kx ∧ ∀y(Ky → y=x) ∧ Bx) | `[x] Kx Bx ([y] Ky (x=y))`. Example 10 with one more spot on the outer line. |
| 14 | Nobody shaves himself / everybody does | ¬∃x Sxx / ∀x Sxx | `([x] Sxx)` / `([x] (Sxx))`. One line forks to **both** hooks of `S`. |
| 15 | Someone shaves exactly those who do not shave themselves (barber) | ∃x∀y(Sxy ↔ ¬Syy) | `[x] ([y] Sxy Syy) ([y] (Sxy) (Syy))`. Unsatisfiable. |
| 16 | R is transitive | ∀x∀y∀z(Rxy ∧ Ryz → Rxz) | `([x] [y] [z] Rxy Ryz (Rxz))`. Three lines at depth 1; `x` and `z` continue into the inner cut. |
| 17 | R is functional | ∀x∀y∀z(Rxy ∧ Rxz → y=z) | `([x] [y] [z] Rxy Rxz (y=z))`. Lines `y` and `z` enter the inner cut and join there. |
| 18 | There is someone such that, if he drinks, everyone drinks (drinker paradox) | ∃x(Dx → ∀y Dy) | `[x] (Dx [y] (Dy))`, i.e. ∃x¬(Dx ∧ ∃y¬Dy). Valid on any non-empty domain. No derivation is given here. |
| 19 | Square of opposition | A, E, I, O | The four graphs of section 3. A = cut around O; E = cut around I. |
| 20 | P → (Q → P) (Frege's first axiom; Sowa) | propositional | `(P ((Q (P))))` in five steps from blank: double cut, double cut, insert `P`, iterate `P`, insert `Q`. |

## 5. Common pitfalls (C)

- **Reading inside-out.** `(P (Q))` is not "not-Q, and P, negated" assembled from the middle. Start at the sheet.
- **Where the line starts.** `[x] (Px)` and `([x] Px)` differ only in whether the line reaches outside the cut. The quantifier sits at the outermost point of the line, not where the spot is.
- **Odd depth means universal** only for the outermost part of the line. A line that merely passes through a negative area keeps the quantifier of its outermost part.
- **Geometry is not syntax.** Size and shape of cuts, left-right order, length and curvature of lines carry no meaning. Only containment and connection do.
- **Cuts never cross each other.** Lines may cross cuts; cuts may not overlap.
- **Wrong parity.** Erasing in a negative area or inserting in a positive one is the most common illegal move. Count cuts.
- **Iteration goes inward only.** A graph cannot be copied to a sibling area or outward, nor into itself.
- **Double cut needs an empty ring.** `(P (Q))` is not a double cut around `Q`. In Beta, a line passing straight through is fine; a branch or spot in the ring is not.
- **Deiteration in Beta needs identical connections.** Two `M` spots on different lines are not copies (Barbara, step 3).
- **The line through a cut.** `[x] [y] (x=y)` says "not identical". It is not one individual that "passes through" a negation.
- **Empty cut versus blank.** `()` is falsity, blank is truth, `(())` is truth.
- **Hook order matters.** `Lxy` and `Lyx` are different; the drawing must fix which hook is which.
- **Disjunction is not a primitive.** `((P) (Q))` has three cuts; forgetting the outer one gives ¬P ∧ ¬Q.
- **No existential import.** "Every A is B" is true when there are no As.

## 6. Sources (C)

Used directly:

- John F. Sowa, "Peirce's tutorial on existential graphs" (commented MS 514), <https://www.jfsowa.com/pubs/egtut.pdf>, HTML version <https://www.jfsowa.com/peirce/ms514.htm>. Main source: Peirce's text of the three permissions, his figures 1-16, the Barbara proof, modus ponens, universal instantiation, Frege's axiom, the praeclarum theorema, "exactly one" and "at least/at most three". The linear proof of the praeclarum theorema as printed there has bracket slips; section 2(h) is rewritten.
- Stanford Encyclopedia of Philosophy, "Peirce's Deductive Logic", <https://plato.stanford.edu/entries/peirce-logic/>. Alpha syntax and semantics, endoporeutic versus Shin's multiple readings, "something"/"anything" reading of lines, Roberts's Catholic/woman scope pair, "chef d'oeuvre".
- Wikipedia, "Existential graph", <https://en.wikipedia.org/wiki/Existential_graph>. Chronology, Alpha rules, Zeman's equivalence results.
- Stanford Encyclopedia of Philosophy, "Diagrams", <https://plato.stanford.edu/entries/diagrams/>. Context only (equivalence to predicate logic, Roberts and Zeman).
- F. Bellucci and A.-V. Pietarinen, "Existential graphs as an instrument of logical analysis: Part I. Alpha", *Review of Symbolic Logic* 2016 (search snippet only), <https://cris.unibo.it/bitstream/11585/589887/3/Bellucci-Pietarinen_RSL_2016_postprint.pdf>. Dating of entitative and existential graphs to 1896.

Not consulted directly (known through the above or from memory): D. D. Roberts, *The Existential Graphs of Charles S. Peirce* (Mouton, 1973); J. J. Zeman, *The Graphical Logic of C. S. Peirce* (thesis, Chicago, 1964); S.-J. Shin, *The Iconic Logic of Peirce's Graphs* (MIT Press, 2002); F. Dau, *Mathematical Logic with Diagrams* (2005).

Unverified items in this file: the CP 4.8 location and date of "moving pictures of thought"; 1903 as the first appearance of the Alpha/Beta/Gamma division; the lettered sub-clauses of the Beta iteration and deiteration rules (Roberts's wording); the unattached line as an axiom. The Alpha proofs (a)-(h), Beta derivations (a) and (c), and examples 12-18 are my own constructions, checked by hand against the rules, not copied from a source.
