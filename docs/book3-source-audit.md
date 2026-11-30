# Book III: propositions 1-37

All 37 propositions are installed, for 99 playable stages across Books I-III. The course includes all Book III definitions, named circles, reusable circle constructions, and private hypothetical proof cases. Existing progress and reference identities remain compatible.

## Comparison with Euclid

| Proposition | Source route retained | Explicit details / label changes |
| --- | --- | --- |
| [E3.1](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII1.html) | Bisect a chord; raise its perpendicular; bisect the circle crossings. A proposed off-bisector center gives equal radii, SSS, equal adjacent angles, and an impossible equality of unequal angles. | The source's final midpoint F is H here. J is the proposed center. The corollary that the center lies on the bisector is a required proof line. The last line spells out why that center must be the diameter midpoint. |
| [E3.2](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII2.html) | Assume an exterior chord point; find the center; use equal radii and base angles, the exterior-angle comparison, and angle-to-side order. This contradicts radius equality and whole/part order. | The source's brief circumference case is expanded into its own conditional argument. Both alternatives must fail before the open chord is declared inside. The impossible incidence is schematic and exists only in its conditional context. |
| [E3.3](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII3.html) | Equal chord halves and radii give SSS and a perpendicular. Conversely, radii give equal base angles; right angles and common EF give equal halves by E1.26. | Each direction has a separate condition. The bisection premise from the first direction is unavailable in the converse. |
| [E3.4](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII4.html) | Suppose both noncentral chords are bisected; join the intersection to the center; E3.3 makes two unequal nested angles right, a contradiction. | Noncentral chords and the intersection are formal given lines. P4 and CN5 are explicit intermediate justifications. |
| [E3.5](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII5.html) | Suppose a common center; join a shared circle point and take an arbitrary transversal. The two circles' radii force a proper part to equal its whole. | The common points are A and C. F and G are recorded transversal crossings; proposed center E is hypothetical. |
| [E3.6](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII6.html) | The same common-center contradiction for touching circles. | Internal contact is drawn. Proposed center F and crossing names G/H replace the source's F and E/B labeling. The touching hypothesis is recorded separately from cutting. |
| [E3.7](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII7.html) | Triangle inequalities give the longest/shortest bounds; ordered central angles and E1.24 compare the other distances; copy an angle, then use SAS to obtain a second equal distance; strict ordering excludes a third. | The copied ray first creates H; its recorded circle crossing I is the source's H. K is the third candidate. Ordered central rays are explicit rather than relying on the ambiguous phrase “nearer to the diameter.” Both extreme claims and the uniqueness conclusion are goals. |

These are expanded Euclidean teaching routes, not literal transcriptions or foundational machine formalizations. The universal endpoint arguments and E3.1's reflected off-bisector case are trusted domain lemmas with explicit premises, earlier dependencies, and right-click outlines. They use neither lesson goals nor hint recipes as inference rules.

## Circle knowledge and assumptions

Given circles have stable identities C1/C2, recorded membership, and optional given diameters. Their plotting center/radius is separate from mathematical center knowledge. The renderer and intersection tools use plotting parameters; the proof checker uses records. A point located at the plotted center is not automatically a known center. E3.1 constructs a center from three recorded circle points and creates a theorem-bound operation record.

`If <condition> then <statement>` is an implication. The checker makes a private context for that condition, accepts compatible earlier clauses in the same context, and checks its conclusion using the usual earlier propositions and circle rules. No hypothetical equality, radius, center, or incidence is accepted into the ordinary context. `If ... then contradiction` requires independently established incompatible equalities/strict inequalities. Dashed auxiliaries and the given text identify schematic hypothetical geometry.

Circle membership requires an authored given or a selected `given:C1` intersection record. A point merely drawn near the circumference is insufficient. Reversed segment names/equality direction work within conditions. All givens are supplied in every mode. Automatic statements and justifications use the same checked route and references as manual play.

## Verification

- `deno run tests/book3-rule-tests.js`: all 37 proofs, moved drawing coordinates, unknown-center negatives, wrong references, missing contradictions/center records/membership, conditional leakage, E3.3's independent converse, and E3.7's universal-bound and uniqueness prerequisites.
- `python tests/run-firefox-entry-checks.py --suite book3 --width 390 --height 844`: all 592 practice/learning combinations through the real form, proof-line handlers, and Learning-mode actions; source proof validation, saved-state round trips, and geometry independence. Repeat at 900 by 800 for desktop.
- `python tests/run-firefox-entry-checks.py --suite book3manual --lesson 1 --width 900 --height 800`: native pointer/menu construction of the unknown center, including both circle intersections.
- The same native driver with `--lesson 7 --width 390 --height 844` checks the copied angle on the opposite side, its nearby circle crossing, all construction records, and the full proof against that manual geometry.
- Native pointer checks also cover the E3.10 bisector intersection, E3.11 internal-contact diagram, both E3.13 cases, and both E3.15 auxiliary chord crossings.
- The ranked replay suite now covers all 99 source routes and their batched validation. Existing Book I, entry, tutorial, and Book II checks remain release regressions.

All browser artifacts and detailed logs are kept in the ignored `.browser-check-release` directory. Book III expands the rule/course fingerprint; deploy the matching server verifier before publishing the updated client.

For the November 15 prefix release, the prior published Book I/II verifier version was `c3e34a3317fa7c6ecc4a`; the final release is `425a0109a59cda8e4cdd` (via staging verifier `c6a0e080afa595bb5c6f`). Old accepted Book I/II inferences remain accepted (the isosceles-angle rule additionally recognizes equivalent ray names). The compatibility migration moves only their already verified best-time rows to the new version, preserving times, players, achievement timestamps, and underlying attempt records. This prevents adding Book III from clearing the existing leaderboard view.

The point tool also registers an existing point on a named given circle. Merely copying a length to an endpoint that visually coincides with the circumference does not supply membership; explicitly marking that endpoint does. This parity has both a positive replay test and an unmarked-endpoint negative.

## November 28 continuation

| Proposition | Source argument and implementation |
| --- | --- |
| [E3.8](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII8.html) | Triangle inequalities bound the diameter distances; E1.24 orders the far distances and E1.21 orders the near distances. Copy a central angle and use SAS for the second equal distance. A third candidate contradicts strict order. B is the center and J the copied endpoint here. |
| [E3.9](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII9.html) | Bisect AB and BC, join the midpoints to D, and continue both lines. SSS gives perpendicular bisectors. The corollary of E3.1 places the center on both, hence at their unique intersection D. ED and FD name the extended lines without extra circle-crossing labels. |
| [E3.10](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII10.html) | Assume a third common point C. Bisect two chords and construct their perpendiculars, extending the second toward intersection H. E3.1 places both centers at H, contradicting E3.5. Membership of C in the second circle exists only in that case. |
| [E3.11](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII11.html) | Find both centers and draw their line. An assumed off-line internal contact J gives a triangle inequality. Substituting radii and subtracting the center distance makes a proper part greater than its axial whole. Opposing strict comparisons discharge the case. |
| [E3.12](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII12.html) | An assumed off-line external contact gives equal radii. The center distance exceeds its two end pieces, but the triangle inequality makes it smaller than their equal sum. The contradiction forces the contact onto the centers line. |
| [E3.13](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII13.html) | Both cases are required. Two internal contacts lie on the centers line by E3.11; equal radii then contradict whole/part order. For external contacts the common open chord is inside both circles by E3.2 yet outside one by the definition of external touching. |
| [E3.14](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII14.html) | Draw center perpendiculars and radii. E3.3 bisects the chords. Equal chords give equal halves; E1.47 and subtraction give equal perpendicular squares and lengths, then D3.4. Independently reverse the square argument to recover equal halves and whole chords. Squaring the equal radii and adding both pairs of equal halves are explicit. |
| [E3.15](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII15.html) | Cut the shorter center perpendicular from the longer and raise a perpendicular there. Extend it both ways and mark L/M. E3.14 equates this auxiliary chord with the nearer chord. Triangle inequality gives the diameter bound, and E1.24 compares the auxiliary and farther chords. |

In E3.11-E3.13, dashed points are supplied hypothetical witnesses. Their circle memberships exist only in the checked private case. Joined radii and the centers line must be constructed normally. The schematic axial crossings need not coincide with the true visible contact: proving that they must coincide discharges the assumed impossible configuration. No hypothetical radius or chord is an ordinary construction fact.

The extended calculus adds the perpendicular-bisector corollary, uniqueness of intersecting center lines, explicit contact cases, nonnegative square-root inference, and chord-distance definitions. These rules use records and accepted premises, never lesson goals or proof recipes. Universal bounds remain Euclidean domain lemmas with explicit dependencies and inspectable outlines.

Reviewed November 28 and published November 30, the expanded verifier is `39d381862e34a1b8177b`. The compatibility migration retains verified best times from `425a0109a59cda8e4cdd`, including E3.1-E3.7. New attempts accept all 77 stages. Special-format intermediate and concluding statements use automatic wording and normal justification settings.

## Completion: propositions 16-37

The following comparison uses the proposition text and its cited references, rather than the modern Guide commentary. Auxiliary point letters sometimes differ because construction operations allocate labels in order.

| Proposition | Source argument retained |
| --- | --- |
| [E3.16](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII16.html) | A second crossing contradicts the right-angle/exterior-angle bounds. A proposed ray between the circle and perpendicular gives the same contradiction after dropping a perpendicular. Retain the outside-line result, both curvilinear angle bounds, and tangent corollary. |
| [E3.17](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII17.html) | Construct the concentric auxiliary circle, draw a perpendicular at the smaller circle, and transfer its triangle by SAS. Include a separate on-circle construction. |
| [E3.18](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII18.html) | Assume the center-to-contact line is not normal. Its perpendicular foot gives a shorter side, while radius equality and whole/part order give the opposite bound. |
| [E3.19](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII19.html) | A proposed center off the contact normal produces a second right angle. Equal right angles cannot be unequal nested angles. |
| [E3.20](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII20.html) | Extend radii and use isosceles base angles and exterior angles. Require both the addition and subtraction configurations. |
| [E3.21](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII21.html) | Both inscribed angles are halves of the same central angle. The vertices must lie in the same segment. |
| [E3.22](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII22.html) | Use equal angles in the same segment and the triangle angle sum to obtain both opposite-angle sums. |
| [E3.23](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII23.html) | Under unequal nested similar segments, similarity equates an exterior angle to its opposite interior angle, contradicting E1.16. |
| [E3.24](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII24.html) | Align the equal bases. E3.23 excludes unequal nesting and E3.10 excludes crossing through a third common circle point. Coincident segments are equal. |
| [E3.25](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII25.html) | Bisect the base and copy the required angle to find an equidistant point. E3.9 supplies the center. Retain minor-segment, semicircle, and major-segment constructions. |
| [E3.26](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII26.html) | Treat equal central angles and equal inscribed angles independently. SAS gives equal chords; similar segments on equal bases are equal. Subtract equal segments to obtain the complementary arcs. |
| [E3.27](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII27.html) | Assume unequal central angles and copy the smaller inside the larger. E3.26 then equates a proper arc part to its whole. Exchange roles to exclude the other strict order. E3.20 supplies the inscribed result. |
| [E3.28](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII28.html) | SSS equates central angles; E3.26 gives equal minor arcs, then subtraction gives the major arcs. |
| [E3.29](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII29.html) | E3.27 equates central angles standing on the given equal arcs. SAS equates the chords. |
| [E3.30](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII30.html) | Bisect the chord, erect a perpendicular, and join the arc crossing. SAS and equal right angles give equal chords, hence equal arcs by E3.28. The crossing must belong to the selected arc. |
| [E3.31](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII31.html) | Isosceles base angles and the exterior-angle sum prove the semicircle angle right. Angle sums and opposite angles give the acute and obtuse cases. Keep both curvilinear segment-angle corollaries. |
| [E3.32](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII32.html) | Draw the contact diameter and triangle. E3.19 and E3.31 give right angles; triangle sums and subtraction give both alternate-segment equalities. |
| [E3.33](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII33.html) | Construct a segment on a given base admitting a given angle. Include the acute, right, and obtuse constructions; prove the contact normal, tangency, and alternate-segment angle in each applicable case. |
| [E3.34](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII34.html) | Construct a tangent, copy the given angle at contact into the circle, and draw the chord. E3.32 establishes the angle admitted by the cut segment. |
| [E3.35](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII35.html) | Retain the centered-diameter case and the general intersecting-chord case. E2.5 and right-triangle square identities yield equal products. |
| [E3.36](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII36.html) | Treat secants through and off the center separately. E2.6, equal radii, and E1.47 equate the secant product with the tangent square. Substitution into square sums is explicit before transitivity. |
| [E3.37](https://mathcs.clarku.edu/~djoyce/elements/bookIII/propIII37.html) | Construct a known tangent. E3.36 and the given product equate tangent squares and lengths; SSS transfers the right angle to the proposed tangent. Include both secant configurations. |

The new reusable operations are tangent construction (E3.17), completing a circle from a segment (E3.25), arc bisection (E3.30), constructing a segment admitting an angle (E3.33), and cutting such a segment from a circle (E3.34). Their contracts require recorded inputs, incidence, and center evidence where applicable. Removing their records removes the corresponding proof facts.

Case diagrams in E3.25, E3.33, and E3.35-E3.37 have focus buttons; switching views preserves selected tool inputs. Hypothetical crossings and the copied ray order in E3.27 are private to their assumptions. E3.16/E3.31 curved angles have separate colored regions and syntax; they are never treated as measured straight-sided angles. Arc aliases preserve the selected minor/major part, and hovering arcs or circular segments uses the same 10% emphasis as other geometry.

The complete-course verifier is `deef9301a05fd1239ca3`. Final regression checks cover all 99 source routes, all Book III practice settings, selected native-pointer constructions, conditional ray aliases, and manual use of the displayed Book III reference for checked compound arguments. The release compatibility migration retains the 18 existing verified best times from `39d381862e34a1b8177b`.
