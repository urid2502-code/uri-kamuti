# Level-5 calibration: how hard are the HARDEST real NITE sentence completions?

_Generated 2026-12-10 from official, public NITE (nite.org.il) practice material. **Only statistics, word-frequency numbers, labels and isolated words are reproduced - no test sentence, option set or passage is quoted (copyright NITE).** Item IDs below are position codes only._

## 1. Bottom line

The hardest sentence completions on the real exams are **not obscure-word items**. Their answers are mid-frequency academic/literary words (median wordfreq Zipf **3.54** as printed, **3.69** at lemma level) and the wrong options are drawn from the **same frequency band** (median 3.53). Difficulty comes from (a) about 14% of items using a *familiar word (Zipf >= 4.3) in a specific sense or collocation*, (b) four same-POS, same-inflection options that all look like 'smart' vocabulary, and (c) about 18% of items whose options share a prefix/suffix. A level-5 bank that uses Zipf < 2.5 answers, or makes the answer the strangest-looking option, would be **rarer and more guessable than the real exam**; a bank whose answers are everyday-sense Zipf > 4.3 words with unrelated distractors would be **too easy**.

Headline numbers (hard = last 3 sentence completions of each chapter; n = 195 items, 54 psychometric chapters + 11 AMIR-sample chapters):

- Answer Zipf (as printed): min 1.79 / p25 3.25 / median 3.54 / p75 3.95 / max 6.08.
- Distractor Zipf (as printed, n = 585): min 1.52 / p25 3.12 / median 3.53 / p75 3.99 / max 5.93.
- Sentence length: median 17 words (p25-p75 14-20; range 7-29).
- Option format of hard items: **94% single words**, 6% phrases, 1% connector (the single connector item is from an old AMIR sample test; **0 of 162 psychometric hard items are connector items**).
- Distractors are almost never near-synonyms: 75% of hard items have only 'unrelated-meaning' distractors; 25% have one or two distractors that are partly plausible in topic/field. I found **no** hard item with a true near-synonym distractor.

## 2. What was sampled

- **Sources (re-used from `official-corpus.md`)**: the 27 three-domain/accommodated psychometric practice-test PDFs listed there (2019-2026 sittings; PS1H and the three 2019/2020 accommodated PDFs included; the 2-domain versions have no English chapters) and the 4 old AMIR sample tests (`amir_sample_test_1/3/4/5.pdf`). Every psychometric sitting has 2 English chapters with 8 sentence completions each (54 chapters, 432 items); the 4 AMIR samples have 11 chapters with 8-12 sentence completions each (11 chapters here contribute 33 hard / 22 easy items).
- **Hard** = last 3 sentence completions of each chapter (psychometric Q6-Q8; AMIR samples last 3 of 8-12). **Easy** = first 2 (Q1-Q2). Total: **195 hard + 130 easy = 325 items from 65 chapters (31 tests)**. Items were parsed from PDF text; answer keys were read from each document's official answer-key page (verified: all 325 sampled items parsed with 4 options and a key; every keyed option was checked against the sentence while labelling and was semantically correct).
- **Not sampled**: the AMIRNET online practice system (`amirnet-practice.nite.org.il`) returned an HTTP 'Request Rejected' page (web-application firewall) to a plain request, so I did not use it and did not try to work around it. The four old pre-2020 AMIR sample tests (same item type, paper format) stand in for 'AMIRNET proper'; their hard items come out marginally *more common* in vocabulary (median answer 3.75) with more partly-plausible distractors (see §3.2). Mid-chapter items (Q3-Q5) were not recorded.
- **Method**: `wordfreq` 3.x, `zipf_frequency(word, 'en')`; multi-word option = min Zipf over its words (so one rare word, e.g. 'eke', dominates a phrasal item). Zipf is computed on the form **as printed in the option** (inflected forms such as -ed/-s/-ing score ~0.2-0.6 lower than their lemma, so I also report lemma-level Zipf = max over the surface form and its `lemminflect` lemma for single-word items). POS, clue type, option type and distractor closeness are **my qualitative labels**; look-alike is a heuristic (>=3 of 4 single-word options share the same first 3 or last 3 letters).

## 3. Distributions (min / p25 / median / p75 / max)

### 3.1 Zipf of answers and distractors

| Set | min | p25 | median | p75 | max | n |
|---|---|---|---|---|---|---|
| HARD answers (as printed) | 1.79 | 3.25 | 3.54 | 3.95 | 6.08 | 195 |
| HARD distractors (as printed) | 1.52 | 3.12 | 3.53 | 3.99 | 5.93 | 585 |
| HARD answers - psychometric only | 2.13 | 3.21 | 3.51 | 3.92 | 6.08 | 162 |
| HARD distractors - psychometric only | 1.52 | 3.1 | 3.48 | 3.96 | 5.7 | 486 |
| HARD answers (lemma, single-word items) | 2.41 | 3.34 | 3.69 | 4.12 | 5.41 | 182 |
| HARD distractors (lemma, single-word items) | 2.29 | 3.26 | 3.62 | 4.14 | 5.7 | 546 |
| HARD per-item rarest distractor | 1.52 | 2.75 | 3.11 | 3.54 | 5.14 | 195 |
| HARD abs. gap between answer and each distractor | 0.0 | 0.2 | 0.44 | 0.75 | 1.92 | 585 |
| EASY answers (as printed) | 2.44 | 3.72 | 4.26 | 4.86 | 6.13 | 130 |
| EASY distractors (as printed) | 1.47 | 3.58 | 4.09 | 4.63 | 7.01 | 390 |
| EASY answers (lemma) | 2.73 | 3.79 | 4.25 | 4.71 | 5.68 | 113 |
| EASY distractors (lemma) | 1.47 | 3.69 | 4.2 | 4.64 | 6.43 | 339 |

Band histogram (as-printed Zipf), share of options:

| Zipf band | HARD answers | HARD distractors | EASY answers | EASY distractors |
|---|---|---|---|---|
| <2.5 | 2% | 6% | 1% | 2% |
| 2.5-3.0 | 11% | 15% | 4% | 4% |
| 3.0-3.5 | 31% | 29% | 9% | 17% |
| 3.5-4.0 | 34% | 27% | 22% | 23% |
| 4.0-4.5 | 12% | 15% | 24% | 24% |
| >=4.5 | 10% | 10% | 40% | 31% |

Other facts about the hard-item frequency profile:

- **Answer is the rarest option in only 18% of hard items** (36/195). The median answer sits 0.09 Zipf *above* the mean of its distractors, and 39% of items have an answer rarer than the mean distractor. Rarity is therefore *not* a usable cue on the real exam.
- 29/195 hard items (15%) contain at least one option with Zipf < 2.5; 107/195 (55%) have all four options >= 3.0.
- 27/195 hard answers (14%) have Zipf >= 4.3: familiar words tested in a less frequent sense or fixed collocation (examples, words only: accounts, assumed, bear, causes, commercial, consists, contract, degree, empty, foster, internal, merely, minute, mode, office, reduced, relatively, remote, single, treaty, uniform, veterans, within).
- Hard vs easy differ by roughly **0.7 Zipf at the median** (answers 3.54 vs 4.26; distractors 3.53 vs 4.09); the real difficulty step is modest.
- Easy items (Q1-Q2) are not trivial: 36% of easy answers have printed Zipf < 4.0 (Zipf 3.0-3.9 words are normal at Q1-Q2); the main differences from hard items are a higher floor and a lower share of look-alike/collocation items.

### 3.2 Position and trend within the hard set (psychometric only)

| Subset | n | answer median | distractor median | rarest-distractor median | share with a partly-plausible distractor | look-alike share (heuristic) |
|---|---|---|---|---|---|---|
| Q6 | 54 | 3.69 | 3.56 | 3.12 | 17% | 15% |
| Q7 | 54 | 3.56 | 3.51 | 2.99 | 20% | 24% |
| Q8 | 54 | 3.46 | 3.44 | 3.10 | 24% | 15% |
| sittings 2019-2021 | 42 | 3.55 | 3.61 | 3.11 | 24% | 12% |
| sittings 2022-2023 | 48 | 3.51 | 3.57 | 3.18 | 25% | 10% |
| sittings 2024-2026 | 66 | 3.50 | 3.34 | 2.99 | 12% | 27% |
| old AMIR samples (last 3) | 33 | 3.75 | 3.70 | 3.27 | 45% | 21% |

Reading: Q8 is no rarer than Q6 (3.46 vs 3.69 median) - the 'hardest 3' are a plateau, not a ramp. Recent sittings (2024-2026) are slightly *rarer* (distractor median 3.34, rarest-distractor median 2.99) and use more look-alike option sets, but have fewer partly-plausible distractors; i.e. the modern exam is more 'vocabulary-recognition' and less 'fine meaning discrimination'. The old AMIR samples are a little more common-word (median answer 3.75) but have many more partly-plausible distractors (45%, n = 33, my judgement), i.e. the older paper form leans on meaning discrimination.

### 3.3 Sentence length (words in the stem, blank excluded)

| Set | min | p25 | median | p75 | max | n |
|---|---|---|---|---|---|---|
| HARD | 7 | 14 | 17 | 20 | 29 | 195 |
| EASY | 6 | 13 | 16 | 18 | 26 | 130 |

Hard p10 / p90 = 11 / 23 words.

### 3.4 Option format, part of speech, clue type, distractor closeness

| Feature | HARD (n=195) | EASY (n=130) |
|---|---|---|
| single-word options | 183 (94%) | 114 (88%) |
| phrase options (phrasal verb, V+prep, noun+prep, 'is set in'-style grammar phrases, adjective compounds) | 11 (6%) | 8 (6%) |
| connector / linking-word options | 1 (1%) | 8 (6%) |
| phrasal verbs only | 5 | 0 |

Part of speech of the answer:

| POS | HARD | EASY |
|---|---|---|
| verb | 69 (35%) | 44 (34%) |
| noun | 56 (29%) | 50 (38%) |
| adjective / participial adjective | 51 (26%) | 12 (9%) |
| adverb | 6 (3%) | 9 (7%) |
| phrase (non-phrasal-verb) | 6 (3%) | 8 (6%) |
| phrasal / prepositional verb | 5 (3%) | 0 (0%) |
| connector / correlative | 1 (1%) | 6 (5%) |
| preposition | 1 (1%) | 1 (1%) |

Primary clue type (one label per item; my judgement):

| Clue | HARD | EASY |
|---|---|---|
| CTX - context / meaning-fit (no explicit logical cue; world knowledge + sentence topic) | 66 (34%) | 66 (51%) |
| COL - collocation / fixed phrase / required preposition | 39 (20%) | 21 (16%) |
| CAU - cause / consequence cue (because, so...that, given, as a result) | 29 (15%) | 6 (5%) |
| CON - contrast / concession cue (but, though, despite, while, once..now) | 26 (13%) | 10 (8%) |
| ELA - elaboration / co-ordinated list or restatement (and, or, such as, appositive) | 20 (10%) | 7 (5%) |
| DEF - definition / gloss of the missing word elsewhere in the sentence | 9 (5%) | 8 (6%) |
| GRM - grammar-form (tense, structure, correlative) | 4 (2%) | 11 (8%) |
| NEG - negation (neither...nor, yet to be proven) | 1 (1%) | 0 (0%) |
| CONN - connector logic | 1 (1%) | 1 (1%) |

Distractor closeness (qualitative):

| Label | Meaning | HARD | EASY |
|---|---|---|---|
| U | all three distractors clearly unrelated in meaning to the answer/context; only POS/form match | 147 (75%) | 101 (78%) |
| M | same POS/form and at least one distractor semantically in the same field or partly plausible (a 'near miss' that the clue then rules out) | 48 (25%) | 29 (22%) |
| N | a true near-synonym of the answer | 0 | 0 |

Look-alike option sets (3+ options share first or last 3 letters, e.g. all -ate, -tion, de-, con-, re-): HARD 36/195 (18%), EASY 14/130 (11%). In 2024-2026 hard items: 27%.

Qualitative notes on the hard items:

- All four options always share the same POS and the same inflection (-ed / -s / -ing / article+adjective). The only POS mixing is in the rare phrase/grammar items.
- The clue is nearly always inside the sentence: a contrast/cause/elaboration word, a definition, or a collocational frame (required preposition, fixed noun phrase). Roughly 1 in 3 hard items has no explicit logical word and relies on context plausibility alone ('CTX').
- Topics are encyclopedic facts (history, geography, science, arts, nature, institutions); one blank per item; no dialogue, no two-blank items among the hard set.
- Phrase items in hard positions are overwhelmingly phrasal/prepositional verbs (make up, fend off, wipe out, go out, account for, eke out) and 'ascension to'-type noun+preposition, plus grammar-form options (is set in, is arguably). Their min-over-words Zipf is dominated by the rare word, so for such items it is not a good difficulty measure.
- A recurring hard type is the **familiar word with a less common sense** (e.g. a very common noun/verb used as 'accounts', 'degree', 'empty', 'bear', 'office', 'single'); Zipf wrongly suggests these are easy.

## 4. Recommended spec for an original 'level 5' item

Target = match the real hard items, not exceed them.

| Parameter | Recommended spec | Evidence |
|---|---|---|
| Answer lemma Zipf | **3.2 - 4.2** for ~70% of items (real IQR 3.34-4.12 lemma, 3.25-3.95 as printed); median ~3.7. ~10-15% of items may be familiar words (Zipf 4.3-5.5) tested in a less common sense/collocation; ~5% may go down to 2.6-3.0; **never below 2.4** | hard answers: min 1.79, p25 3.25, median 3.54, p75 3.95, max 6.08 (as printed); only 4/195 < 2.5 |
| Distractor lemma Zipf | **same band as the answer: 2.9 - 4.3** (real IQR 3.26-4.14 lemma). Per option, keep the answer-to-distractor Zipf gap <= 0.8 (real median gap 0.44, p75 0.75). At most one distractor < 2.6 in ~25% of items; none < 2.0 | hard distractors: min 1.52, p25 3.12, median 3.53, p75 3.99, max 5.93; per-item rarest distractor median 3.11 |
| Answer vs distractor rarity | **Do not** make the answer systematically the rarest/most unusual word. About 40% of answers should be at or above the mean distractor Zipf, and ~15-20% should be the single rarest option | answer rarest in 18% of hard items |
| Zipf measurement | Compute on the form printed in the option; inflected forms (-ed, -s, -ing) read 0.2-0.6 lower than the lemma, so when filtering by lemma use the bands above | lemma vs printed medians: 3.69 vs 3.54 |
| Sentence length | **12-22 words** (median 17; hard p10-p90 = 11-23; real range 7-29) | hard: p25 14, median 17, p75 20 |
| Option format | One blank; **~93-94% single-word options** (identical POS and inflection in all four), **~5-6% phrase items** (mostly phrasal/prepositional verbs, noun+preposition, or a grammar-form set), **~0-1% connector items**. Keep connectors for levels 1-3 | hard: 94% S / 6% P / 1% C |
| POS of answer | verb ~35%, noun ~29%, adjective ~26%, adverb ~3%, phrase/other ~6% | hard: V 35%, N 29%, Adj 26%, Adv 3% |
| Clue type mix | context/meaning-fit ~34%, collocation ~20%, cause ~15%, contrast ~13%, elaboration/list ~10%, definition ~5%, grammar/negation/other ~3% | see §3.4 |
| Distractor closeness | ~75% 'U' (all three wrong on meaning but same POS/form and same formal register); ~25% 'M' (one or two distractors in the same field or half-plausible, ruled out by a stated clue); **no true near-synonyms**; ~15-25% of sets share a prefix/suffix (look-alike: -ate, -tion, con-, re-, de-) | hard: U 75% / M 25%; look-alike 18% |
| Uniqueness | Exactly one option fits; the deciding clue must be *in the sentence* (contrast/cause word, definition, or collocational frame). Avoid 'two defensible answers' and avoid answers that need outside knowledge | all sampled items |
| Content | Short encyclopedic fact sentences (history, geography, science, arts, nature, institutions); no names needed to solve; no dialogue | all sampled items |

**What would be too easy**: answers with Zipf >= 4.5 used in their commonest sense, distractors with different POS/inflection, distractors clearly absurd (Zipf < 2.5 oddities or non-words), 8-12 word sentences, connector or preposition items. **What would be too obscure**: answers/distractors with Zipf < 2.4 (e.g. literary/technical rarities), three or more rare options per item, answers that are the strangest option, sentences > 25 words, near-synonym distractors differing only by connotation.

## 5. Sixty example words in the right difficulty band

Isolated words (lemmas) that occur as correct answers in the official material (59 from hard items, 1 adverb from an easy item because only two adverbs in the band occur as hard answers), with lemma-level Zipf 3.0-4.0 - the core of the real answer range (lemma IQR 3.3-4.1). Selected evenly across the band; V/N/Adj/Adv mix approximates the exam. Zipf in brackets is for the lemma.

**Verbs (22)**: apprehend (3.02), toil (3.03), dispense (3.11), refute (3.14), demolish (3.18), attest (3.25), revoke (3.26), allocate (3.31), escalate (3.35), designate (3.37), depict (3.41), revise (3.48), commemorate (3.49), erect (3.52), blur (3.55), salvage (3.65), thrive (3.73), merge (3.75), endure (3.82), dismiss (3.85), plague (3.89), halt (3.93)

**Nouns (18)**: pastime (3.10), prodigy (3.25), embodiment (3.31), vowel (3.33), attire (3.49), hiatus (3.49), spectator (3.51), zoning (3.52), enclosure (3.61), tutor (3.67), flock (3.69), milestone (3.71), herd (3.77), token (3.82), correspondence (3.85), correspondent (3.86), debris (3.92), prey (3.98)

**Adjectives (17)**: tenacious (3.04), repressive (3.08), unorthodox (3.16), abrasive (3.22), concise (3.46), elusive (3.47), mediocre (3.52), swollen (3.57), scarce (3.61), tangible (3.66), disastrous (3.68), finite (3.75), prolonged (3.81), notorious (3.83), absorbed (3.92), thorough (3.97), compelling (3.98)

**Adverbs (3)**: faithfully (3.27), chiefly (3.42), extensively (3.87)

Familiar words with a specific sense/collocation that the real hard items test (Zipf of the word is high, difficulty is in the sense) - words only: accounts, bear, degree, empty, foster, mode, office, reduced, single, assumed, uniform, consist (of), commercial, internal, remote, contract, minute.

Rarer words that occurred as hard *answers* (lemma/surface Zipf < 3.0; 14 of 182 single-word hard answers = 8%; use sparingly, <= ~10% of items; words only): cackle (2.41), profusion (2.52), oration (2.60), feign (2.65), affluence (2.74), smolder (2.75), untamed (2.75), inconspicuous (2.76), lavishly (2.80), orator (2.90), plummet (2.91), embroil (2.97), scathing (2.97), amicable (2.97).

## 6. Caveats

- One qualitative rater (me) assigned POS/clue/closeness; these labels are coarse, and 'U' vs 'M' is a judgement call. Zipf values are exact for the printed forms.
- The sample covers positions Q1-Q2 and Q6-Q8 (psychometric) only. The ramp across Q3-Q5 was not measured. 'Hard' by position is an assumption supported by the data (hard answers ~0.7 Zipf rarer than easy ones) but the position effect is small.
- Within the sampled items no stem was found twice (checked on normalized stem prefixes), so there is no duplicate inflation; the AMIR samples and the psychometric forms are distinct item sets.
- wordfreq is a blended web/subtitle/news/book frequency list; Zipf does not capture first-language (Hebrew) effects such as Latinate cognates being easier, or false friends being harder, than their frequency suggests.
- AMIRNET online practice items were not available (site refused a direct request); old AMIR paper samples were used as a proxy.

## Appendix A - per-item statistics (no item text)

ID = `<sitting>-<chapter>-<question>`: au = autumn, sp = spring, su = summer, wi = winter, `sp_2019` = spring-2019 accommodated, `AMIRn` = old AMIR sample test n, `ps1h` = PS1H practice test. **Za** = Zipf of the correct option; **Zd** = Zipf of the three distractors (ascending); **type** S/P/C = single words / phrases / connectors; **w** = sentence length in words; **clue** and **close** per §3.4; **L** = look-alike option set.

### HARD items (last 3 sentence completions per chapter)

| ID | Za | Zd (asc) | POS | type | w | clue | close | L |
|---|---|---|---|---|---|---|---|---|
| AMIR1-1-9 | 3.81 | 3.95 / 4.26 / 4.67 | Adj | S | 14 | CTX | U |  |
| AMIR1-1-10 | 3.61 | 3.24 / 3.78 / 4.09 | N | S | 17 | CAU | U |  |
| AMIR1-1-11 | 3.41 | 3.27 / 3.38 / 4.15 | V | S | 11 | CTX | U |  |
| AMIR1-2-9 | 3.76 | 3.77 / 4.15 / 4.23 | V | S | 18 | COL | U |  |
| AMIR1-2-10 | 4.41 | 3.36 / 3.84 / 4.23 | Adj | S | 15 | CAU | M |  |
| AMIR1-2-11 | 3.97 | 3.33 / 3.82 / 4.58 | Adj | S | 18 | CAU | M |  |
| AMIR1-3-9 | 4.37 | 3.99 / 4.62 / 4.69 | Adv | S | 20 | CTX | M | L |
| AMIR1-3-10 | 3.83 | 3.61 / 3.73 / 4.13 | N | S | 18 | CTX | U |  |
| AMIR1-3-11 | 3.48 | 2.97 / 3.39 / 3.83 | V | S | 24 | CAU | M |  |
| AMIR3-1-9 | 4.66 | 2.92 / 4.08 / 4.52 | Adv | S | 11 | CTX | M |  |
| AMIR3-1-10 | 2.50 | 2.81 / 3.10 / 3.39 | V | S | 21 | CAU | M | L |
| AMIR3-1-11 | 3.46 | 2.44 / 2.81 / 3.95 | Adj | S | 20 | CON | U |  |
| AMIR3-2-9 | 3.67 | 2.94 / 3.35 / 3.66 | V | S | 18 | CTX | M |  |
| AMIR3-2-10 | 3.68 | 4.09 / 4.18 / 4.20 | Adj | S | 17 | CON | U | L |
| AMIR3-2-11 | 3.08 | 2.74 / 3.21 / 3.26 | N | S | 18 | CTX | U | L |
| AMIR3-3-9 | 3.69 | 2.01 / 3.59 / 3.62 | V | S | 14 | CTX | M | L |
| AMIR3-3-10 | 3.85 | 3.56 / 3.70 / 3.93 | V | S | 13 | CTX | U |  |
| AMIR3-3-11 | 3.29 | 3.59 / 3.72 / 4.22 | N | S | 16 | CON | U |  |
| AMIR4-1-9 | 4.16 | 4.25 / 4.87 / 5.58 | Conn | C | 18 | CONN | M |  |
| AMIR4-1-10 | 1.79 | 1.90 / 2.85 / 3.09 | V | S | 18 | CTX | U |  |
| AMIR4-1-11 | 3.97 | 2.98 / 3.14 / 5.10 | Adj | S | 26 | CTX | M |  |
| AMIR4-2-10 | 3.67 | 2.61 / 3.20 / 3.34 | N | S | 21 | CTX | M |  |
| AMIR4-2-11 | 4.34 | 3.69 / 3.74 / 3.83 | N | S | 22 | CTX | U |  |
| AMIR4-2-12 | 3.79 | 3.46 / 3.53 / 3.92 | Phr | P | 18 | COL | M |  |
| AMIR4-3-10 | 4.98 | 3.36 / 3.45 / 3.90 | Adj | S | 19 | CAU | U |  |
| AMIR4-3-11 | 5.44 | 4.99 / 5.73 / 5.93 | Prep | S | 12 | GRM | M |  |
| AMIR4-3-12 | 4.94 | 4.24 / 4.31 / 5.53 | V | S | 16 | CON | U |  |
| AMIR5-1-6 | 3.40 | 3.21 / 3.70 / 3.95 | N | S | 15 | CTX | M |  |
| AMIR5-1-7 | 3.75 | 4.08 / 4.33 / 4.38 | Adj | S | 18 | CAU | U |  |
| AMIR5-1-8 | 4.25 | 3.08 / 3.44 / 3.50 | V | S | 19 | COL | U | L |
| AMIR5-2-6 | 3.54 | 1.99 / 3.21 / 3.57 | N | S | 24 | CAU | U |  |
| AMIR5-2-7 | 3.42 | 2.34 / 3.58 / 4.08 | Adv | S | 18 | CON | U |  |
| AMIR5-2-8 | 3.03 | 2.87 / 3.71 / 3.99 | V | S | 22 | CTX | M | L |
| au_2020-1-6 | 3.58 | 3.26 / 3.89 / 4.43 | V | S | 19 | CTX | M |  |
| au_2020-1-7 | 4.20 | 2.97 / 4.49 / 4.65 | V | S | 19 | CON | U |  |
| au_2020-1-8 | 6.08 | 5.14 / 5.27 / 5.66 | PhrV | P | 7 | DEF | M |  |
| au_2020-2-6 | 3.40 | 2.49 / 2.56 / 3.30 | V | S | 12 | CTX | U |  |
| au_2020-2-7 | 2.13 | 2.83 / 2.91 / 3.45 | N | S | 16 | ELA | U |  |
| au_2020-2-8 | 3.45 | 3.47 / 3.62 / 4.20 | V | S | 18 | CAU | M |  |
| au_2022-1-6 | 3.06 | 3.14 / 3.59 / 4.51 | V | S | 14 | CTX | U |  |
| au_2022-1-7 | 4.63 | 3.92 / 4.08 / 4.72 | N | S | 9 | COL | U |  |
| au_2022-1-8 | 4.33 | 2.74 / 3.49 / 3.56 | V | S | 8 | CTX | U |  |
| au_2022-2-6 | 3.91 | 4.14 / 4.15 / 5.13 | N | S | 10 | COL | U |  |
| au_2022-2-7 | 3.85 | 4.22 / 4.26 / 4.94 | Adj | S | 15 | CAU | U |  |
| au_2022-2-8 | 3.25 | 3.24 / 4.07 / 4.67 | V | S | 22 | COL | M |  |
| au_2023-1-6 | 3.31 | 3.11 / 3.38 / 3.56 | V | S | 25 | ELA | U |  |
| au_2023-1-7 | 3.21 | 2.93 / 3.63 / 3.75 | PhrV | P | 14 | COL | M |  |
| au_2023-1-8 | 4.73 | 3.73 / 3.76 / 4.33 | N | S | 23 | COL | M |  |
| au_2023-2-6 | 3.25 | 3.35 / 4.27 / 4.45 | N | S | 14 | COL | U |  |
| au_2023-2-7 | 3.98 | 3.04 / 3.19 / 3.34 | Adj | S | 14 | CAU | U |  |
| au_2023-2-8 | 3.48 | 2.95 / 3.11 / 3.46 | N | S | 24 | DEF | U |  |
| au_2024-1-6 | 2.13 | 2.03 / 2.70 / 3.69 | N | S | 21 | CTX | U | L |
| au_2024-1-7 | 3.52 | 3.56 / 3.68 / 4.23 | N | S | 10 | CTX | U | L |
| au_2024-1-8 | 3.40 | 3.09 / 3.33 / 3.63 | V | S | 16 | CAU | U |  |
| au_2024-2-6 | 3.86 | 2.83 / 3.00 / 3.13 | V | S | 18 | CAU | U | L |
| au_2024-2-7 | 2.75 | 2.21 / 2.91 / 3.06 | V | S | 20 | CTX | U | L |
| au_2024-2-8 | 3.04 | 3.03 / 3.22 / 4.27 | Adj | S | 11 | ELA | U | L |
| au_2025-1-6 | 3.60 | 3.33 / 3.39 / 3.41 | Adj | S | 14 | ELA | U |  |
| au_2025-1-7 | 3.24 | 2.98 / 3.03 / 3.62 | N | S | 15 | COL | U |  |
| au_2025-1-8 | 3.54 | 2.29 / 2.34 / 3.06 | V | S | 13 | CTX | U |  |
| au_2025-2-6 | 4.59 | 3.91 / 4.00 / 5.05 | V | S | 11 | COL | U |  |
| au_2025-2-7 | 3.69 | 3.49 / 3.64 / 3.84 | N | S | 26 | COL | U |  |
| au_2025-2-8 | 3.22 | 3.09 / 3.31 / 3.67 | Adj | S | 15 | CON | U |  |
| au_2026-1-6 | 2.91 | 2.27 / 2.87 / 3.10 | V | S | 24 | CON | U |  |
| au_2026-1-7 | 2.52 | 3.55 / 3.72 / 3.85 | N | S | 16 | CTX | U | L |
| au_2026-1-8 | 3.16 | 2.48 / 3.31 / 3.45 | Adj | S | 17 | CON | U | L |
| au_2026-2-6 | 3.21 | 3.12 / 3.83 / 5.04 | N | S | 24 | COL | U |  |
| au_2026-2-7 | 3.86 | 3.25 / 3.56 / 4.32 | N | S | 13 | CTX | U |  |
| au_2026-2-8 | 2.28 | 2.22 / 2.77 / 3.35 | V | S | 7 | COL | U | L |
| ps1h-1-6 | 4.39 | 2.73 / 3.76 / 3.83 | V | S | 18 | GRM | U | L |
| ps1h-1-7 | 3.98 | 3.84 / 3.91 / 4.29 | N | S | 17 | CTX | U |  |
| ps1h-1-8 | 4.33 | 3.56 / 4.02 / 4.67 | Adj | S | 21 | ELA | U |  |
| ps1h-2-6 | 4.92 | 3.72 / 3.73 / 4.08 | Adj | S | 20 | CON | M |  |
| ps1h-2-7 | 3.32 | 2.76 / 2.78 / 3.15 | V | S | 18 | CTX | M |  |
| ps1h-2-8 | 4.73 | 2.81 / 3.12 / 4.53 | Phr | P | 7 | COL | M |  |
| sp_2019-1-6 | 3.82 | 3.88 / 4.01 / 4.08 | N | S | 15 | DEF | U |  |
| sp_2019-1-7 | 3.34 | 2.94 / 3.19 / 3.35 | Phr | P | 12 | COL | M |  |
| sp_2019-1-8 | 3.53 | 3.54 / 3.64 / 3.79 | V | S | 23 | CTX | U |  |
| sp_2019-2-6 | 4.20 | 3.68 / 3.85 / 3.99 | V | S | 15 | CAU | M | L |
| sp_2019-2-7 | 4.31 | 3.21 / 3.48 / 4.13 | N | S | 11 | DEF | U |  |
| sp_2019-2-8 | 2.80 | 2.87 / 3.13 / 3.19 | Adv | S | 23 | ELA | U |  |
| sp_2020-1-6 | 4.66 | 3.98 / 5.07 / 5.07 | Adj | S | 18 | CON | U |  |
| sp_2020-1-7 | 3.21 | 3.00 / 3.13 / 3.35 | Adj | S | 9 | CON | U | L |
| sp_2020-1-8 | 3.74 | 3.12 / 3.66 / 3.71 | Adj | S | 19 | CAU | U |  |
| sp_2020-2-6 | 2.62 | 2.34 / 2.55 / 2.79 | V | S | 11 | CTX | U |  |
| sp_2020-2-7 | 3.25 | 2.73 / 3.31 / 3.42 | V | S | 12 | CTX | U |  |
| sp_2020-2-8 | 3.18 | 3.52 / 3.83 / 4.17 | Phr | P | 17 | CTX | M |  |
| sp_2022-1-6 | 3.83 | 2.99 / 3.14 / 3.70 | Adj | S | 20 | CAU | U |  |
| sp_2022-1-7 | 3.61 | 2.78 / 3.38 / 4.38 | Adj | S | 21 | CAU | U |  |
| sp_2022-1-8 | 2.75 | 1.55 / 2.11 / 2.71 | V | S | 14 | CTX | U | L |
| sp_2022-2-6 | 4.14 | 3.03 / 4.08 / 4.36 | N | S | 17 | COL | U |  |
| sp_2022-2-7 | 4.24 | 3.33 / 3.86 / 4.41 | Adj | S | 19 | ELA | U |  |
| sp_2022-2-8 | 3.50 | 2.68 / 2.76 / 3.35 | Adj | S | 10 | CON | U | L |
| sp_2023-1-6 | 3.98 | 3.43 / 3.94 / 4.33 | Adj | S | 25 | CON | U |  |
| sp_2023-1-7 | 3.47 | 2.98 / 3.83 / 4.06 | V | S | 20 | CTX | M |  |
| sp_2023-1-8 | 3.49 | 3.12 / 3.20 / 3.35 | N | S | 21 | CON | U |  |
| sp_2023-2-6 | 5.22 | 4.01 / 5.18 / 5.36 | PhrV | P | 10 | CTX | M |  |
| sp_2023-2-7 | 2.76 | 2.71 / 2.87 / 3.77 | Adj | S | 14 | CON | U |  |
| sp_2023-2-8 | 3.10 | 3.61 / 4.22 / 4.70 | N | S | 10 | CTX | U |  |
| sp_2024-1-6 | 2.87 | 1.78 / 2.12 / 3.33 | V | S | 14 | DEF | U | L |
| sp_2024-1-7 | 3.27 | 3.54 / 3.63 / 3.92 | Adv | S | 14 | CTX | U |  |
| sp_2024-1-8 | 3.51 | 4.13 / 4.38 / 4.50 | N | S | 24 | CTX | U |  |
| sp_2024-2-6 | 3.19 | 2.90 / 3.17 / 4.20 | V | S | 20 | CTX | U |  |
| sp_2024-2-7 | 3.52 | 2.63 / 2.71 / 3.85 | Adj | S | 20 | CTX | U |  |
| sp_2024-2-8 | 4.20 | 3.16 / 4.16 / 4.49 | V | S | 23 | ELA | M |  |
| sp_2025-1-6 | 3.67 | 3.11 / 3.80 / 3.97 | Adj | S | 19 | CTX | M | L |
| sp_2025-1-7 | 2.97 | 2.77 / 3.44 / 3.63 | Adj | S | 12 | COL | U | L |
| sp_2025-1-8 | 5.59 | 4.69 / 5.18 / 5.33 | Phr | P | 16 | GRM | M |  |
| sp_2025-2-6 | 4.08 | 3.60 / 3.97 / 4.14 | N | S | 19 | COL | U |  |
| sp_2025-2-7 | 3.28 | 1.52 / 2.57 / 3.62 | V | S | 19 | ELA | U |  |
| sp_2025-2-8 | 3.14 | 2.51 / 3.10 / 3.32 | V | S | 17 | CTX | U |  |
| sp_2026-1-6 | 3.31 | 2.90 / 3.46 / 3.92 | N | S | 11 | COL | U |  |
| sp_2026-1-7 | 3.31 | 2.56 / 3.26 / 3.80 | V | S | 23 | ELA | U | L |
| sp_2026-1-8 | 2.97 | 2.32 / 2.88 / 3.71 | Adj | S | 13 | CTX | U | L |
| sp_2026-2-6 | 3.36 | 2.41 / 2.49 / 2.59 | N | S | 17 | CON | U |  |
| sp_2026-2-7 | 3.92 | 3.39 / 3.42 / 3.55 | N | S | 19 | ELA | U |  |
| sp_2026-2-8 | 2.63 | 2.72 / 3.21 / 4.30 | PhrV | P | 20 | COL | M |  |
| su_2020-1-6 | 3.71 | 3.77 / 4.43 / 4.56 | N | S | 19 | COL | M |  |
| su_2020-1-7 | 3.71 | 2.80 / 3.33 / 3.68 | V | S | 17 | COL | U |  |
| su_2020-1-8 | 3.77 | 3.51 / 3.94 / 4.06 | Adj | S | 23 | CON | U |  |
| su_2020-2-6 | 3.02 | 2.08 / 2.67 / 4.08 | V | S | 19 | CTX | U |  |
| su_2020-2-7 | 2.75 | 2.30 / 3.14 / 3.32 | Adj | S | 15 | ELA | U |  |
| su_2020-2-8 | 4.05 | 2.56 / 3.94 / 4.46 | V | S | 16 | CAU | U |  |
| su_2022-1-6 | 3.21 | 3.76 / 3.84 / 3.98 | N | S | 8 | COL | U |  |
| su_2022-1-7 | 3.71 | 3.09 / 3.21 / 3.35 | N | S | 17 | CTX | U |  |
| su_2022-1-8 | 2.65 | 2.57 / 3.07 / 3.34 | V | S | 22 | CTX | U |  |
| su_2022-2-6 | 3.45 | 3.22 / 3.48 / 3.65 | V | S | 12 | CAU | U |  |
| su_2022-2-7 | 3.52 | 3.18 / 3.39 / 3.75 | V | S | 20 | CTX | U |  |
| su_2022-2-8 | 3.57 | 3.41 / 3.51 / 4.35 | Adj | S | 16 | CAU | U |  |
| su_2023-1-6 | 3.86 | 3.57 / 4.15 / 4.26 | PhrV | P | 23 | CTX | M |  |
| su_2023-1-7 | 3.47 | 2.84 / 2.86 / 3.45 | Adj | S | 13 | ELA | U |  |
| su_2023-1-8 | 3.31 | 3.23 / 3.35 / 3.41 | V | S | 14 | COL | M | L |
| su_2023-2-6 | 4.71 | 2.96 / 3.33 / 3.40 | V | S | 11 | COL | U |  |
| su_2023-2-7 | 3.93 | 2.90 / 3.61 / 3.94 | N | S | 19 | CTX | U |  |
| su_2023-2-8 | 2.91 | 2.13 / 2.74 / 3.18 | V | S | 16 | CTX | U |  |
| su_2024-1-6 | 3.40 | 3.31 / 3.75 / 3.85 | V | S | 16 | CON | U |  |
| su_2024-1-7 | 3.50 | 3.78 / 4.15 / 4.34 | N | S | 26 | CTX | U |  |
| su_2024-1-8 | 3.08 | 2.46 / 3.37 / 4.39 | Adj | S | 20 | CAU | U |  |
| su_2024-2-6 | 4.14 | 3.00 / 3.13 / 3.47 | Adj | S | 16 | CAU | U |  |
| su_2024-2-7 | 3.41 | 3.34 / 3.84 / 4.49 | V | S | 10 | COL | M |  |
| su_2024-2-8 | 4.20 | 3.22 / 3.33 / 3.89 | Adj | S | 19 | CTX | U |  |
| su_2025-1-6 | 3.61 | 3.62 / 4.00 / 4.11 | Adj | S | 12 | CON | U |  |
| su_2025-1-7 | 3.92 | 3.11 / 3.95 / 4.40 | Adj | S | 16 | COL | M |  |
| su_2025-1-8 | 3.07 | 3.14 / 3.51 / 3.81 | V | S | 10 | NEG | U |  |
| su_2025-2-6 | 3.54 | 2.36 / 3.33 / 4.53 | Adj | S | 26 | CTX | U |  |
| su_2025-2-7 | 3.66 | 2.51 / 3.26 / 3.90 | N | S | 12 | DEF | U | L |
| su_2025-2-8 | 2.90 | 2.61 / 3.14 / 3.35 | V | S | 12 | ELA | U | L |
| su_2026-1-6 | 3.83 | 3.17 / 3.19 / 3.25 | V | S | 17 | ELA | U |  |
| su_2026-1-7 | 4.63 | 3.89 / 4.68 / 4.84 | N | S | 19 | ELA | M |  |
| su_2026-1-8 | 3.14 | 2.46 / 2.94 / 3.45 | Adj | S | 19 | CON | U |  |
| su_2026-2-6 | 3.67 | 2.67 / 3.12 / 3.34 | N | S | 11 | DEF | U | L |
| su_2026-2-7 | 3.82 | 2.61 / 3.21 / 3.46 | N | S | 26 | COL | U |  |
| su_2026-2-8 | 3.50 | 3.52 / 3.78 / 3.99 | V | S | 19 | CAU | U |  |
| wi_2019-1-6 | 3.73 | 3.56 / 3.60 / 3.82 | V | S | 14 | CAU | U |  |
| wi_2019-1-7 | 3.06 | 1.98 / 3.12 / 3.81 | V | S | 13 | CTX | U |  |
| wi_2019-1-8 | 3.96 | 3.34 / 3.96 / 4.12 | Adj | S | 23 | CON | M |  |
| wi_2019-2-6 | 4.94 | 4.73 / 4.85 / 5.02 | N | S | 18 | COL | M |  |
| wi_2019-2-7 | 3.89 | 2.83 / 3.87 / 4.60 | V | S | 17 | CTX | U | L |
| wi_2019-2-8 | 3.38 | 2.93 / 4.03 / 4.49 | V | S | 15 | CTX | U |  |
| wi_2020-1-6 | 3.93 | 2.78 / 2.88 / 3.32 | Adj | S | 16 | COL | U |  |
| wi_2020-1-7 | 3.44 | 2.04 / 3.15 / 3.35 | V | S | 14 | COL | U | L |
| wi_2020-1-8 | 2.74 | 3.40 / 3.83 / 3.91 | N | S | 29 | ELA | U |  |
| wi_2020-2-6 | 3.83 | 3.10 / 3.75 / 4.24 | V | S | 17 | ELA | U |  |
| wi_2020-2-7 | 4.20 | 3.62 / 3.76 / 4.64 | N | S | 12 | COL | U |  |
| wi_2020-2-8 | 3.49 | 3.48 / 3.96 / 4.14 | N | S | 20 | DEF | U |  |
| wi_2021-1-6 | 3.14 | 2.97 / 3.26 / 3.36 | Adj | S | 22 | CON | U |  |
| wi_2021-1-7 | 5.40 | 4.65 / 4.91 / 5.01 | N | S | 16 | COL | M |  |
| wi_2021-1-8 | 2.51 | 2.00 / 2.33 / 2.83 | V | S | 18 | CON | U |  |
| wi_2021-2-6 | 3.36 | 2.90 / 2.97 / 3.49 | Adj | S | 19 | COL | U | L |
| wi_2021-2-7 | 2.97 | 3.65 / 3.83 / 4.11 | Adj | S | 21 | CAU | U |  |
| wi_2021-2-8 | 4.64 | 4.11 / 4.40 / 4.64 | V | S | 21 | COL | U |  |
| wi_2022-1-6 | 4.29 | 3.58 / 4.01 / 4.11 | Adj | S | 19 | CTX | U |  |
| wi_2022-1-7 | 2.90 | 3.67 / 3.92 / 3.93 | N | S | 13 | ELA | M | L |
| wi_2022-1-8 | 3.38 | 3.18 / 3.83 / 4.32 | Adj | S | 19 | CTX | U |  |
| wi_2022-2-6 | 4.13 | 4.78 / 5.16 / 5.70 | Adv | S | 12 | COL | M |  |
| wi_2022-2-7 | 4.17 | 3.48 / 3.76 / 3.90 | N | S | 9 | CTX | U | L |
| wi_2022-2-8 | 5.41 | 3.76 / 4.56 / 5.21 | Adj | S | 18 | CAU | M |  |
| wi_2023-1-6 | 3.83 | 4.17 / 4.23 / 4.64 | N | S | 15 | CTX | U |  |
| wi_2023-1-7 | 3.90 | 2.89 / 4.04 / 4.64 | Phr | P | 15 | GRM | M |  |
| wi_2023-1-8 | 3.49 | 3.28 / 3.57 / 3.97 | N | S | 11 | CTX | U |  |
| wi_2023-2-6 | 3.16 | 3.03 / 3.37 / 4.50 | Adj | S | 22 | CAU | U |  |
| wi_2023-2-7 | 3.43 | 3.21 / 3.32 / 3.73 | N | S | 20 | COL | M |  |
| wi_2023-2-8 | 3.07 | 2.96 / 3.17 / 3.44 | V | S | 15 | CTX | U |  |
| wi_2024-1-6 | 3.85 | 3.31 / 3.76 / 3.88 | V | S | 14 | CTX | U |  |
| wi_2024-1-7 | 3.77 | 2.68 / 2.69 / 2.95 | N | S | 17 | ELA | U | L |
| wi_2024-1-8 | 3.49 | 2.78 / 3.02 / 3.18 | V | S | 23 | CON | M |  |
| wi_2024-2-6 | 3.09 | 2.29 / 2.90 / 3.50 | V | S | 16 | CAU | U |  |
| wi_2024-2-7 | 3.69 | 3.53 / 4.39 / 4.44 | N | S | 16 | CAU | U |  |
| wi_2024-2-8 | 3.51 | 3.05 / 3.26 / 3.75 | N | S | 13 | CON | U |  |
| wi_2025-1-6 | 3.85 | 2.74 / 3.43 / 4.54 | N | S | 17 | CTX | U |  |
| wi_2025-1-7 | 3.66 | 2.94 / 3.07 / 3.67 | Adj | S | 9 | DEF | U | L |
| wi_2025-1-8 | 4.39 | 3.12 / 3.44 / 4.19 | Adj | S | 11 | COL | U |  |
| wi_2025-2-6 | 3.31 | 2.72 / 3.11 / 3.32 | V | S | 22 | CTX | U |  |
| wi_2025-2-7 | 3.99 | 3.60 / 3.64 / 3.68 | N | S | 19 | CTX | U |  |
| wi_2025-2-8 | 2.61 | 2.65 / 2.82 / 3.43 | V | S | 19 | CTX | U |  |

### EASY items (first 2 sentence completions per chapter)

| ID | Za | Zd (asc) | POS | type | w | clue | close | L |
|---|---|---|---|---|---|---|---|---|
| AMIR1-1-1 | 4.64 | 3.95 / 4.59 / 4.68 | V | S | 18 | COL | M |  |
| AMIR1-1-2 | 5.01 | 3.80 / 3.82 / 4.46 | V | S | 20 | CTX | M |  |
| AMIR1-2-1 | 3.79 | 4.02 / 4.27 / 4.30 | N | S | 17 | COL | U | L |
| AMIR1-2-2 | 3.04 | 4.44 / 4.92 / 5.11 | N | S | 15 | CTX | U |  |
| AMIR1-3-1 | 4.05 | 4.27 / 4.54 / 4.64 | V | S | 14 | CTX | U |  |
| AMIR1-3-2 | 4.42 | 4.53 / 4.64 / 4.66 | Adj | S | 20 | CON | U |  |
| AMIR3-1-1 | 5.19 | 4.65 / 4.65 / 5.48 | N | S | 14 | COL | U |  |
| AMIR3-1-2 | 4.49 | 4.75 / 5.34 / 5.76 | V | S | 25 | CTX | M |  |
| AMIR3-2-1 | 5.01 | 3.45 / 4.86 / 5.03 | N | S | 16 | CTX | M |  |
| AMIR3-2-2 | 5.30 | 5.75 / 5.93 / 6.37 | Conn | C | 14 | CONN | M |  |
| AMIR3-3-1 | 4.94 | 3.89 / 4.71 / 4.92 | V | S | 24 | CTX | U | L |
| AMIR3-3-2 | 4.63 | 3.66 / 4.29 / 4.77 | N | S | 21 | COL | U |  |
| AMIR4-1-1 | 5.79 | 5.49 / 5.54 / 6.12 | Conn | C | 17 | GRM | M |  |
| AMIR4-1-2 | 4.30 | 3.85 / 4.39 / 4.64 | N | S | 15 | DEF | U |  |
| AMIR4-2-1 | 5.28 | 4.59 / 4.97 / 6.12 | Adj | S | 10 | CON | U |  |
| AMIR4-2-2 | 4.19 | 4.06 / 4.27 / 4.94 | N | S | 16 | CON | U |  |
| AMIR4-3-1 | 6.13 | 5.75 / 6.63 / 7.01 | Conn | C | 6 | GRM | M |  |
| AMIR4-3-2 | 4.33 | 3.79 / 4.64 / 5.01 | N | S | 14 | CTX | U |  |
| AMIR5-1-1 | 4.53 | 3.14 / 4.00 / 4.32 | N | S | 15 | CTX | U |  |
| AMIR5-1-2 | 3.78 | 3.02 / 3.57 / 3.85 | N | S | 12 | CTX | U |  |
| AMIR5-2-1 | 4.70 | 2.69 / 3.79 / 4.33 | V | S | 21 | CTX | U |  |
| AMIR5-2-2 | 2.94 | 3.12 / 3.42 / 3.60 | V | S | 18 | CTX | U |  |
| au_2020-1-1 | 4.23 | 4.20 / 4.59 / 4.97 | N | S | 12 | CTX | U |  |
| au_2020-1-2 | 4.11 | 4.27 / 4.57 / 5.08 | Adj | S | 14 | CTX | U |  |
| au_2020-2-1 | 4.87 | 4.14 / 4.70 / 5.48 | N | S | 18 | CTX | U |  |
| au_2020-2-2 | 4.18 | 3.77 / 4.20 / 4.37 | V | S | 19 | CTX | U |  |
| au_2022-1-1 | 4.02 | 3.39 / 4.03 / 4.06 | N | S | 12 | CTX | U |  |
| au_2022-1-2 | 4.71 | 4.75 / 5.36 / 5.43 | Adj | S | 21 | CAU | M |  |
| au_2022-2-1 | 5.53 | 5.33 / 5.70 / 6.43 | Adv | S | 16 | CON | M |  |
| au_2022-2-2 | 4.61 | 5.03 / 5.22 / 5.46 | Phr | P | 12 | DEF | M |  |
| au_2023-1-1 | 5.62 | 5.68 / 5.77 / 6.11 | Adv | S | 10 | COL | M |  |
| au_2023-1-2 | 3.57 | 2.68 / 4.14 / 4.18 | V | S | 14 | ELA | U |  |
| au_2023-2-1 | 4.92 | 3.82 / 4.25 / 4.66 | N | S | 22 | COL | M |  |
| au_2023-2-2 | 4.50 | 3.91 / 4.09 / 4.39 | V | S | 23 | CTX | U | L |
| au_2024-1-1 | 5.00 | 4.98 / 5.09 / 5.46 | Conn | C | 14 | CON | M |  |
| au_2024-1-2 | 5.15 | 3.73 / 4.20 / 4.74 | Phr | P | 18 | GRM | M |  |
| au_2024-2-1 | 3.39 | 2.82 / 4.18 / 4.26 | Phr | P | 16 | GRM | M |  |
| au_2024-2-2 | 4.59 | 4.31 / 4.42 / 4.61 | N | S | 13 | CTX | M |  |
| au_2025-1-1 | 4.70 | 3.68 / 3.88 / 3.89 | V | S | 24 | CTX | U |  |
| au_2025-1-2 | 4.44 | 3.48 / 3.91 / 3.98 | V | S | 14 | COL | U |  |
| au_2025-2-1 | 4.53 | 4.27 / 4.56 / 4.76 | N | S | 20 | CTX | U |  |
| au_2025-2-2 | 5.66 | 3.30 / 4.46 / 5.59 | Phr | P | 23 | COL | M |  |
| au_2026-1-1 | 3.49 | 3.42 / 3.43 / 3.44 | Adj | S | 12 | CON | U |  |
| au_2026-1-2 | 3.44 | 3.17 / 3.58 / 3.69 | V | S | 20 | CTX | M | L |
| au_2026-2-1 | 4.58 | 3.32 / 3.82 / 4.51 | V | S | 16 | COL | U |  |
| au_2026-2-2 | 3.55 | 3.19 / 3.90 / 4.15 | N | S | 20 | CTX | U |  |
| ps1h-1-1 | 5.31 | 3.92 / 4.48 / 4.58 | N | S | 13 | COL | U |  |
| ps1h-1-2 | 4.55 | 3.87 / 4.35 / 4.47 | N | S | 14 | COL | U |  |
| ps1h-2-1 | 4.15 | 3.15 / 3.32 / 4.32 | N | S | 17 | CTX | U |  |
| ps1h-2-2 | 4.96 | 3.11 / 3.25 / 3.44 | Adv | S | 18 | CTX | U |  |
| sp_2019-1-1 | 4.96 | 3.25 / 3.98 / 4.39 | Adv | S | 14 | CTX | U |  |
| sp_2019-1-2 | 4.36 | 4.61 / 4.69 / 4.82 | N | S | 11 | COL | U |  |
| sp_2019-2-1 | 4.22 | 3.82 / 4.35 / 4.46 | N | S | 15 | COL | U |  |
| sp_2019-2-2 | 3.12 | 2.24 / 2.44 / 3.10 | N | S | 19 | ELA | U | L |
| sp_2020-1-1 | 4.90 | 3.24 / 4.70 / 4.85 | N | S | 12 | CTX | U |  |
| sp_2020-1-2 | 4.73 | 3.73 / 3.74 / 4.31 | V | S | 22 | CAU | U |  |
| sp_2020-2-1 | 4.26 | 3.77 / 3.88 / 3.89 | V | S | 13 | CTX | U |  |
| sp_2020-2-2 | 3.74 | 3.57 / 3.80 / 4.40 | N | S | 17 | CTX | U |  |
| sp_2022-1-1 | 4.40 | 3.69 / 3.85 / 3.91 | V | S | 20 | CTX | U |  |
| sp_2022-1-2 | 4.64 | 3.02 / 3.28 / 3.44 | V | S | 15 | CTX | U |  |
| sp_2022-2-1 | 5.33 | 5.39 / 5.97 / 5.99 | Conn | C | 6 | GRM | M |  |
| sp_2022-2-2 | 3.53 | 4.07 / 4.18 / 4.62 | V | S | 18 | CTX | U |  |
| sp_2023-1-1 | 5.22 | 3.08 / 3.99 / 4.51 | N | S | 18 | CTX | U |  |
| sp_2023-1-2 | 3.64 | 4.18 / 4.29 / 4.35 | V | S | 20 | CTX | U |  |
| sp_2023-2-1 | 5.05 | 3.94 / 3.97 / 4.45 | N | S | 16 | COL | U |  |
| sp_2023-2-2 | 3.56 | 4.02 / 4.02 / 4.29 | N | S | 14 | CTX | U |  |
| sp_2024-1-1 | 4.83 | 3.47 / 4.57 / 4.63 | N | S | 18 | CTX | U |  |
| sp_2024-1-2 | 3.75 | 3.43 / 3.97 / 4.04 | V | S | 15 | CTX | U | L |
| sp_2024-2-1 | 5.04 | 4.05 / 5.24 / 5.42 | Phr | P | 11 | GRM | M |  |
| sp_2024-2-2 | 3.95 | 4.41 / 4.97 / 5.14 | N | S | 19 | COL | U |  |
| sp_2025-1-1 | 4.13 | 3.33 / 3.82 / 3.96 | N | S | 19 | DEF | M |  |
| sp_2025-1-2 | 3.26 | 3.94 / 3.97 / 4.80 | Adv | C | 16 | CON | M |  |
| sp_2025-2-1 | 3.67 | 3.37 / 3.55 / 4.36 | N | S | 13 | CAU | U | L |
| sp_2025-2-2 | 2.91 | 2.37 / 3.34 / 3.81 | Adj | S | 13 | CTX | U |  |
| sp_2026-1-1 | 3.79 | 1.47 / 2.51 / 3.32 | Adv | S | 14 | CTX | U |  |
| sp_2026-1-2 | 5.05 | 4.80 / 5.03 / 5.44 | N | S | 12 | CTX | U |  |
| sp_2026-2-1 | 4.27 | 4.20 / 4.24 / 4.64 | V | S | 21 | CTX | U |  |
| sp_2026-2-2 | 4.41 | 3.78 / 4.09 / 4.50 | N | S | 9 | DEF | U | L |
| su_2020-1-1 | 4.18 | 3.61 / 3.62 / 3.95 | Adj | S | 26 | CTX | U |  |
| su_2020-1-2 | 4.87 | 4.13 / 4.57 / 4.76 | V | S | 9 | CTX | U |  |
| su_2020-2-1 | 3.78 | 3.28 / 4.19 / 4.20 | V | S | 17 | CTX | U |  |
| su_2020-2-2 | 4.60 | 4.49 / 4.73 / 5.23 | N | S | 13 | DEF | M |  |
| su_2022-1-1 | 5.33 | 4.88 / 4.98 / 5.39 | Conn | C | 13 | GRM | M |  |
| su_2022-1-2 | 4.13 | 3.57 / 4.14 / 4.41 | N | S | 15 | COL | U | L |
| su_2022-2-1 | 3.65 | 2.62 / 4.14 / 4.16 | V | S | 16 | CTX | U | L |
| su_2022-2-2 | 4.34 | 3.21 / 3.30 / 3.79 | N | S | 21 | COL | U | L |
| su_2023-1-1 | 5.23 | 4.62 / 4.65 / 5.00 | N | S | 15 | DEF | U |  |
| su_2023-1-2 | 4.42 | 3.18 / 3.90 / 3.94 | V | S | 17 | COL | U |  |
| su_2023-2-1 | 3.86 | 2.98 / 3.27 / 3.66 | V | S | 19 | CAU | U |  |
| su_2023-2-2 | 5.00 | 3.72 / 3.97 / 4.54 | N | S | 18 | CTX | U |  |
| su_2024-1-1 | 4.05 | 3.66 / 4.31 / 4.40 | V | S | 12 | CTX | U |  |
| su_2024-1-2 | 3.84 | 2.43 / 4.25 / 4.62 | N | S | 20 | CTX | U |  |
| su_2024-2-1 | 2.44 | 2.89 / 3.11 / 3.40 | N | S | 10 | DEF | U |  |
| su_2024-2-2 | 4.41 | 3.02 / 3.53 / 4.07 | V | S | 14 | CTX | U |  |
| su_2025-1-1 | 3.18 | 4.02 / 4.11 / 4.63 | N | S | 13 | CTX | U |  |
| su_2025-1-2 | 2.85 | 3.32 / 3.45 / 3.78 | Adj | S | 11 | CTX | U |  |
| su_2025-2-1 | 4.25 | 3.11 / 3.20 / 3.92 | V | S | 17 | CTX | U |  |
| su_2025-2-2 | 3.18 | 3.57 / 3.67 / 3.95 | Adj | S | 21 | ELA | U |  |
| su_2026-1-1 | 4.05 | 2.98 / 4.29 / 4.82 | V | S | 14 | CAU | U |  |
| su_2026-1-2 | 3.37 | 3.52 / 3.56 / 3.80 | V | S | 12 | CTX | U | L |
| su_2026-2-1 | 3.63 | 3.74 / 3.97 / 4.03 | Adv | S | 18 | CTX | U |  |
| su_2026-2-2 | 3.49 | 3.68 / 4.16 / 4.65 | V | S | 17 | CON | U |  |
| wi_2019-1-1 | 5.17 | 3.26 / 4.20 / 4.79 | V | S | 17 | CTX | U |  |
| wi_2019-1-2 | 3.74 | 3.36 / 3.40 / 3.66 | N | S | 12 | CTX | U |  |
| wi_2019-2-1 | 4.99 | 4.98 / 5.20 / 5.44 | Prep | S | 12 | COL | M |  |
| wi_2019-2-2 | 2.73 | 3.05 / 3.37 / 3.85 | V | S | 15 | CTX | U | L |
| wi_2020-1-1 | 3.52 | 2.66 / 2.98 / 3.18 | V | S | 16 | CTX | U |  |
| wi_2020-1-2 | 3.57 | 3.49 / 3.86 / 3.90 | N | S | 13 | CAU | U |  |
| wi_2020-2-1 | 3.53 | 3.40 / 3.52 / 3.55 | Adj | S | 16 | ELA | U |  |
| wi_2020-2-2 | 2.88 | 3.54 / 3.64 / 4.44 | V | S | 13 | CTX | U |  |
| wi_2021-1-1 | 3.10 | 2.70 / 2.99 / 3.25 | V | S | 12 | DEF | U |  |
| wi_2021-1-2 | 4.88 | 4.04 / 4.23 / 4.48 | Adv | C | 18 | GRM | M |  |
| wi_2021-2-1 | 4.17 | 3.72 / 4.38 / 4.81 | N | S | 14 | ELA | U |  |
| wi_2021-2-2 | 4.22 | 3.92 / 4.52 / 5.59 | V | S | 11 | CTX | U |  |
| wi_2022-1-1 | 3.73 | 3.02 / 3.49 / 4.20 | V | S | 15 | CTX | U |  |
| wi_2022-1-2 | 3.57 | 2.98 / 3.81 / 4.01 | Adj | S | 22 | CON | U |  |
| wi_2022-2-1 | 3.91 | 3.24 / 3.49 / 4.03 | V | S | 15 | CTX | U |  |
| wi_2022-2-2 | 3.72 | 3.44 / 4.06 / 4.19 | N | S | 20 | CTX | U |  |
| wi_2023-1-1 | 3.56 | 3.71 / 3.80 / 4.45 | N | S | 14 | CON | U |  |
| wi_2023-1-2 | 4.18 | 3.02 / 4.27 / 4.51 | V | S | 22 | COL | U |  |
| wi_2023-2-1 | 4.71 | 4.71 / 5.16 / 5.16 | Phr | P | 10 | GRM | M |  |
| wi_2023-2-2 | 4.66 | 3.61 / 4.15 / 4.84 | N | S | 14 | CTX | U |  |
| wi_2024-1-1 | 6.07 | 5.69 / 6.00 / 6.52 | Phr | P | 18 | GRM | M |  |
| wi_2024-1-2 | 3.01 | 3.18 / 3.52 / 4.08 | V | S | 18 | CTX | U | L |
| wi_2024-2-1 | 4.51 | 3.08 / 3.68 / 3.77 | V | S | 20 | CTX | U |  |
| wi_2024-2-2 | 5.39 | 4.70 / 4.98 / 5.20 | Phr | P | 9 | GRM | M |  |
| wi_2025-1-1 | 4.36 | 4.46 / 4.55 / 4.61 | N | S | 12 | COL | U |  |
| wi_2025-1-2 | 3.72 | 3.42 / 3.46 / 3.59 | N | S | 8 | CTX | U |  |
| wi_2025-2-1 | 3.66 | 3.37 / 3.42 / 3.96 | Adj | S | 16 | ELA | U |  |
| wi_2025-2-2 | 3.87 | 1.90 / 2.88 / 4.23 | Adv | S | 20 | ELA | U |  |
