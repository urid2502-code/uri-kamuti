# High-level English vocabulary for AMIRNET / psychometric-English

Compiled 2026-12-10. Headwords only (no definitions, no example sentences, no copied lists).
Level scale used here: **4** = upper-intermediate / common academic (CEFR ~B2-C1); **5** = advanced / low-frequency (CEFR ~C1-C2).
Levels, categories and part-of-speech tags are my own judgement.
Totals (verified by script after de-duplication): 1,843 single headwords + 120 phrasal verbs / fixed expressions; 1,137 tagged level 4 and 826 tagged level 5. Roughly 570 of the single headwords already exist in tools/amirnet/words/*.txt.

## 1. Sources

Official (NITE / מאל"ו)
- https://www.nite.org.il/wp-content/uploads/2020/07/English-HE_acc.pdf — OFFICIAL. 12-page Hebrew/English guide to the psychometric English section (sentence completion, restatement, reading comprehension) with worked sample items. Retrieved and parsed; ~260 distinct English tokens of 6+ letters were checked (e.g. abundance, astounded, compassion, designated, endure, enrich, genuine, hazard, longevity, magnitude, nonetheless, pioneered, regardless, remarkably, soared, thereby, wilderness). Reliable but a very small sample.
- https://www.nite.org.il/other-tests/amirnet/practice-test/ — OFFICIAL page. Retrieved. It links only to three answer-key PDFs (amirnet-answer-key-test-1/2/3.pdf, numbers only, no vocabulary) and to an interactive practice-test login (https://amirnet-practice.nite.org.il/amirnet.html). I did not drive the interactive test, so its item vocabulary is NOT included. No `EN-*_acc.pdf` links were present on the page, so those samples were not obtained (unverified / gap).

Israeli prep sites (commercial; claims are the sites' own)
- https://olimrama.co.il/milim-lamivchan/ — PREP-SITE CLAIM. Says its lists come from counting 60 past tests (about 1,500-1,900 tested words; "157 words that recur in 20+ tests"). NITE does not publish past tests, so the counts are UNVERIFIED. The downloadable PDFs (157/100/200/400 words) are not text-extractable (image/outlined fonts) and contain mostly basic words (describe, purpose, longest...), so they added little. The site's app bundle (https://olimrama.co.il/assets/index-r0de9cgI.js) contains an ordered ~139-word "impact" priority list that I used as evidence (influence, refute, distort, exploit, endure, contemplate, friction, rigid, lethal, thaw, etc.).
- https://amirnetwords.com/words (+ /amirnet/vocabulary, /articles/academic-words, /learn) — PREP-SITE (independent, says it is not affiliated with NITE; all questions "original"). Word-practice page embeds ~700 words tagged "hard", 112 phrasal verbs and 58 linking words (headwords read from the page's JS chunk). Also contributed the confusable-pair list and AWL-based framing (Coxhead sublist 1 examples). Reliability: reasonable editorial selection, no evidence of frequency in real tests.
- https://amirnneto.com — PREP-SITE (independent; "questions are original, not official"). Page embeds 25 simulations and a ~1,750-word glossary; I read the glossary and the answer options of its level 4-6 items. Reliability: practice material written by the site, useful as a cross-check of what Israeli prep considers "hard", not as proof of real-exam frequency.
- https://www.machon-noam.co.il/לימוד-אוצר-מילים-אמיר-אמירם and https://www.machon-noam.co.il/מילות-קישור-באנגלית-לפסיכומטרי — PREP-SITE (Machon Noam). Contributed word-type categories (connectors, double-meaning words, idioms, phrasal verbs, confusable words), ~50 sample words, 200 connectors/prefixes, and examples such as argue, findings, irreversible, fatigued, thorough/throughout/though/thought. Its 3,400-word interactive bank (https://www.machon-noam.co.il/אוצר-מילים-באנגלית) is behind a paywall — not accessible.
- https://www.kidum.com, https://www.geva.co.il (amirnet pages), https://www.safotsheli.co.il — checked; marketing pages only, no accessible word lists (safotsheli is a general language school, not an AMIRNET list). https://www.znk.co.il — unreachable (TLS/DNS failure). No contribution.
- Quizlet / Memrise public sets — not reached in this session (not attempted; require JS/login). UNVERIFIED gap.

General academic lists (cross-check only)
- Coxhead Academic Word List (AWL), sublists 5-10 — cross-check for "core academic" words. The Victoria University page returned 403, so the list was NOT re-read in this session; AWL-type words were added from my own knowledge of the list and of GRE-lite vocabulary. Treat the AWL tagging as unverified from the source, but the words themselves are standard academic vocabulary. amirnetwords.com (above) confirms the AWL is used by Israeli prep as the starting point.

How "Most cited" was computed: I extracted headwords from five evidence sets (amirnetwords "hard" list; amirnneto glossary + level 4-6 answer options; olimrama priority list; NITE English guide tokens; Machon Noam page words), lower-cased them, stripped "to", and kept high-level words found in 2 or more sets. Note that amirnetwords and amirnneto are independent sites but both are original practice material, so "2+ sources" means "independent prep authors agree", not "confirmed in the real exam".

Notes on structure: section 2 is a cross-reference only (every word in it also appears, with part of speech and level, in the category sections below, where each headword appears exactly once). Counts are reported for the category sections.

## 2. Most cited (appear in 2+ Israeli prep sources or NITE samples)

abandon, abrupt, absence, absorb, abundant, accumulate, accurate, accuse, adapt, admire, advocate, aftermath, allocate, alter, ambiguous, ancient, announce, apparent, appeal, appropriate, arbitrary, archetype, argue, arrogant, attribute, barely, benevolent, bleak, boast, bolster, bribe, brittle, burden, candid, cautious, cease, chronic, clarity, coerce, coherent, coincide, collide, commence, competent, compile, complex, comply, comprehensive, compromise, conceal, concede, concession, condemn, confidential, confiscate, consensus, consequently, constant, contemplate, contemporary, cultivate, cynical, decade, declare, decline, demolish, descend, despite, deviate, dilemma, diminish, diplomatic, disguise, dispute, disrupt, distinct, distort, document, drought, eager, endorse, endure, enhance, erosion, erupt, escalate, ethical, exacerbate, excessive, expand, expire, exploit, extend, extensive, extraordinary, fatal, findings, flourish, fluctuate, forfeit, foster, friction, genuine, habitat, hamper, harness, hazard, imitate, imminent, impartial, impose, indicate, inevitable, infer, infrastructure, inhibit, insight, intact, linger, manuscript, margin, merge, mitigate, negotiation, nevertheless, nonetheless, obsolete, obstruct, occur, parliament, persist, persuade, phenomenon, plausible, portray, pragmatic, predict, prevalent, prohibit, prominent, punctual, redundant, refute, regardless, regulation, reinforce, reluctant, remarkably, resilient, restore, restrain, resume, revoke, rhyme, rigid, ruins, scarce, shrink, soar, stagnant, strategy, strict, substance, substantiate, subtle, suppress, tangible, testimony, theory, thorough, thrive, throughout, tolerate, transparent, undermine, vaccine, vindicate, virtually, whereas, widely, withstand, yield, zealous

## 3. Increase / decrease / growth

```text
abate | v | 5
accelerate | v | 4
amplify | v | 5
augment | v | 5
boost | v | 4
burgeon | v | 5
compound | v | 5
curtail | v | 5
decline | v | 4
decrease | v | 4
deplete | v | 5
diminish | v | 4
dip | v | 4
dilute | v | 5
dwindle | v | 5
enhance | v | 4
erode | v | 5
escalate | v | 4
exacerbate | v | 5
expand | v | 4
fluctuate | v | 4
heighten | v | 4
intensify | v | 4
lessen | v | 4
magnify | v | 5
mount | v | 4
multiply | v | 4
mushroom | v | 5
plateau | n | 5
plummet | v | 5
plunge | v | 4
proliferate | v | 5
rebound | v | 4
rocket | v | 4
shrink | v | 4
skyrocket | v | 5
slump | n | 5
soar | v | 4
spike | n | 5
stabilize | v | 4
stagnate | v | 5
subside | v | 5
surge | n | 5
swell | v | 4
taper | v | 5
thrive | v | 4
flourish | v | 4
upsurge | n | 5
downturn | n | 5
upturn | n | 5
wane | v | 5
wither | v | 5
aggravate | v | 4
alleviate | v | 4
reinforce | v | 4
strengthen | v | 4
weaken | v | 4
```

## 4. Support / oppose / agreement

```text
acquiesce | v | 5
advocate | v | 4
allegiance | n | 5
ally | n | 4
adversary | n | 5
applaud | v | 4
ardent | adj | 5
bolster | v | 5
boycott | v | 4
challenge | v | 4
champion | v | 5
commend | v | 5
concur | v | 5
condemn | v | 4
condone | v | 5
consent | n | 4
contest | v | 4
corroborate | v | 5
counter | v | 4
defy | v | 4
denounce | v | 5
detractor | n | 5
disapprove | v | 4
dissent | n | 5
endorse | v | 4
espouse | v | 5
foil | v | 5
impede | v | 5
loyal | adj | 4
object | v | 4
oppose | v | 4
opponent | n | 4
proponent | n | 5
protest | v | 4
rally | v | 5
ratify | v | 5
rebuff | v | 5
rebut | v | 5
refute | v | 5
reject | v | 4
relent | v | 5
resist | v | 4
sabotage | v | 5
sanction | v | 5
staunch | adj | 5
substantiate | v | 5
thwart | v | 5
unanimous | adj | 4
uphold | v | 4
vehement | adj | 5
vindicate | v | 5
zealous | adj | 5
hinder | v | 4
hamper | v | 4
obstruct | v | 4
undermine | v | 4
contradict | v | 4
comply | v | 4
conform | v | 4
submit | v | 4
concede | v | 4
```

## 5. Certainty / doubt / likelihood

```text
apparent | adj | 4
absence | n | 4
excessive | adj | 4
margin | n | 4
allegedly | adv | 5
ambiguous | adj | 4
arguably | adv | 5
assumption | n | 4
assure | v | 4
categorical | adj | 5
certify | v | 5
conceivably | adv | 5
conclusive | adj | 4
conjecture | n | 5
credible | adj | 4
definite | adj | 4
doubtful | adj | 4
dubious | adj | 4
equivocal | adj | 5
evident | adj | 4
explicit | adj | 4
guarantee | v | 4
hunch | n | 5
hypothetical | adj | 4
implicit | adj | 4
imminent | adj | 4
implausible | adj | 5
inconclusive | adj | 5
incontrovertible | adj | 5
indisputable | adj | 5
inevitable | adj | 4
irrefutable | adj | 5
liable | adj | 4
manifest | adj | 5
misgiving | n | 5
ostensibly | adv | 5
plausible | adj | 4
precarious | adj | 5
premise | n | 5
presume | v | 4
presumably | adv | 4
probable | adj | 4
prone | adj | 4
provisional | adj | 5
purportedly | adv | 5
questionable | adj | 4
reportedly | adv | 4
reservation | n | 4
seemingly | adv | 4
skeptical | adj | 4
skepticism | n | 4
speculate | v | 4
speculative | adj | 5
supposedly | adv | 4
surmise | v | 5
susceptible | adj | 5
suspicion | n | 4
tentative | adj | 4
unavoidable | adj | 4
unequivocal | adj | 5
undeniable | adj | 4
undoubtedly | adv | 4
uncertain | adj | 4
validate | v | 5
vague | adj | 4
verifiable | adj | 5
verify | v | 4
```

## 6. Quantity / scarcity / size

```text
abundance | n | 4
abundant | adj | 4
adequate | adj | 4
ample | adj | 4
barely | adv | 4
bulk | n | 5
bulky | adj | 5
colossal | adj | 5
compact | adj | 4
copious | adj | 5
countless | adj | 4
cramped | adj | 5
dearth | n | 5
dense | adj | 4
excess | n | 4
exorbitant | adj | 5
fraction | n | 4
glut | n | 5
hefty | adj | 5
immense | adj | 4
influx | n | 5
inadequate | adj | 4
deficient | adj | 5
insignificant | adj | 4
lavish | adj | 5
majority | n | 4
manifold | adj | 5
marginal | adj | 4
marginally | adv | 5
meager | adj | 5
minority | n | 4
minuscule | adj | 5
minute | adj | 5
myriad | adj | 5
negligible | adj | 5
numerous | adj | 4
overall | adj | 4
paltry | adj | 5
plentiful | adj | 4
plethora | n | 5
remainder | n | 5
residue | n | 5
roughly | adv | 4
scant | adj | 5
scarce | adj | 4
scarcely | adv | 5
scarcity | n | 5
shortage | n | 4
sizable | adj | 5
spacious | adj | 4
sparse | adj | 5
substantial | adj | 4
sufficient | adj | 4
surplus | n | 4
trivial | adj | 4
vast | adj | 4
approximately | adv | 4
merely | adv | 4
predominantly | adv | 5
chiefly | adv | 5
entire | adj | 4
sporadic | adj | 5
intermittent | adj | 5
```

## 7. Time / change / sequence

```text
abrupt | adj | 4
aftermath | n | 4
alter | v | 4
arise | v | 4
belated | adj | 5
cease | v | 4
commence | v | 4
concurrent | adj | 5
conclude | v | 4
convert | v | 4
culminate | v | 5
dawn | n | 4
decade | n | 4
defer | v | 5
duration | n | 4
elapse | v | 5
emerge | v | 4
endure | v | 4
enduring | adj | 5
ensue | v | 5
ephemeral | adj | 5
epoch | n | 5
era | n | 4
evolve | v | 4
expedite | v | 5
fleeting | adj | 5
forthcoming | adj | 5
former | adj | 4
formerly | adv | 4
generation | n | 4
gradual | adj | 4
halt | v | 4
hasten | v | 5
henceforth | adv | 5
hitherto | adv | 5
impending | adj | 5
incessant | adj | 5
initiate | v | 4
interval | n | 4
legacy | n | 4
linger | v | 4
metamorphosis | n | 5
millennium | n | 5
modify | v | 4
occasionally | adv | 4
onset | n | 5
outlast | v | 5
outset | n | 5
overdue | adj | 4
overhaul | n | 5
periodic | adj | 4
perpetual | adj | 5
persist | v | 4
persistent | adj | 4
postpone | v | 4
precede | v | 4
preceding | adj | 4
premature | adj | 4
previously | adv | 4
prolong | v | 4
prolonged | adj | 4
protracted | adj | 5
prompt | adj | 4
punctual | adj | 4
recurrent | adj | 5
relentless | adj | 5
revise | v | 4
revolutionize | v | 5
seldom | adv | 4
shift | n | 4
simultaneous | adj | 4
sluggish | adj | 5
span | n | 4
subsequent | adj | 4
subsequently | adv | 4
swift | adj | 4
terminate | v | 4
thereafter | adv | 5
transient | adj | 5
transform | v | 4
transition | n | 4
ultimately | adv | 4
undergo | v | 4
lasting | adj | 4
permanent | adj | 4
eventually | adv | 4
```

## 8. Character & behaviour

```text
affable | adj | 5
aloof | adj | 5
ambitious | adj | 4
amiable | adj | 5
apathetic | adj | 5
arrogance | n | 4
arrogant | adj | 4
assertive | adj | 5
audacious | adj | 5
benevolent | adj | 4
blunt | adj | 4
bold | adj | 4
brazen | adj | 5
candid | adj | 4
cautious | adj | 4
charitable | adj | 4
complacent | adj | 5
compassionate | adj | 4
conceited | adj | 5
conscientious | adj | 5
courteous | adj | 4
cowardly | adj | 4
cunning | adj | 5
cynical | adj | 4
deceitful | adj | 5
demeanor | n | 5
devious | adj | 5
diligence | n | 4
diligent | adj | 4
discreet | adj | 5
disposition | n | 5
docile | adj | 5
dogmatic | adj | 5
earnest | adj | 5
eccentric | adj | 4
eloquent | adj | 4
empathetic | adj | 5
etiquette | n | 5
fastidious | adj | 5
fearless | adj | 4
fickle | adj | 5
flamboyant | adj | 5
frank | adj | 4
frivolous | adj | 5
frugal | adj | 4
gracious | adj | 5
gregarious | adj | 5
gullible | adj | 5
haughty | adj | 5
hasty | adj | 4
hospitable | adj | 4
humane | adj | 4
humble | adj | 4
humility | n | 4
hypocritical | adj | 5
impulsive | adj | 4
indolent | adj | 5
insolent | adj | 5
integrity | n | 4
irritable | adj | 4
jovial | adj | 5
lenient | adj | 4
meek | adj | 5
merciful | adj | 4
meticulous | adj | 5
mischievous | adj | 5
naive | adj | 4
noble | adj | 4
obedient | adj | 4
obstinate | adj | 4
opinionated | adj | 5
ostentatious | adj | 5
outspoken | adj | 4
diplomatic | adj | 4
thorough | adj | 4
pompous | adj | 5
pragmatic | adj | 4
prudent | adj | 4
reckless | adj | 4
reserved | adj | 4
resourceful | adj | 4
reticent | adj | 5
ruthless | adj | 4
selfless | adj | 4
shrewd | adj | 5
sincere | adj | 4
sly | adj | 5
sociable | adj | 4
sober | adj | 4
spiteful | adj | 5
stoic | adj | 5
stubborn | adj | 4
subservient | adj | 5
taciturn | adj | 5
tactful | adj | 4
tactless | adj | 4
temperament | n | 5
tenacious | adj | 5
thrifty | adj | 4
timid | adj | 4
trustworthy | adj | 4
unscrupulous | adj | 5
vain | adj | 4
vengeful | adj | 5
versatile | adj | 4
vigilant | adj | 5
vindictive | adj | 5
virtuous | adj | 5
whimsical | adj | 5
witty | adj | 4
malicious | adj | 5
lethargic | adj | 5
```

## 9. Emotion & attitude

```text
abhor | v | 5
admire | v | 4
adore | v | 4
affection | n | 4
ambivalent | adj | 5
amused | adj | 4
anguish | n | 5
animosity | n | 5
anxiety | n | 4
apathy | n | 5
appalled | adj | 5
apprehensive | adj | 5
ashamed | adj | 4
astonished | adj | 4
astounded | adj | 5
bewildered | adj | 5
bitter | adj | 4
bliss | n | 5
cherish | v | 4
contempt | n | 5
content | adj | 4
delighted | adj | 4
despair | n | 4
despise | v | 4
despondent | adj | 5
detest | v | 5
devastated | adj | 4
disconcerting | adj | 5
disdain | n | 5
disgruntled | adj | 5
dismay | n | 5
disillusioned | adj | 5
dread | v | 4
eager | adj | 4
ecstatic | adj | 5
elated | adj | 5
embarrassed | adj | 4
enraged | adj | 5
enthusiasm | n | 4
envious | adj | 4
envy | n | 4
esteem | n | 5
exasperated | adj | 5
exhilarated | adj | 5
fond | adj | 4
frantic | adj | 5
frustrated | adj | 4
furious | adj | 4
gloat | v | 5
gloomy | adj | 4
grief | n | 4
grudge | n | 5
grumpy | adj | 4
guilt | n | 4
hesitant | adj | 4
horrified | adj | 4
hostility | n | 4
humiliation | n | 4
indifferent | adj | 4
indignant | adj | 5
infuriate | v | 5
irate | adj | 5
jealous | adj | 4
keen | adj | 4
lament | v | 5
loathe | v | 5
longing | n | 5
melancholy | n | 5
miserable | adj | 4
mourn | v | 5
mournful | adj | 5
nostalgic | adj | 5
outrage | n | 4
passionate | adj | 4
pensive | adj | 5
perplexed | adj | 5
perturbed | adj | 5
pity | n | 4
reluctant | adj | 4
relieved | adj | 4
rejoice | v | 5
remorse | n | 5
resent | v | 5
resentment | n | 5
resigned | adj | 5
revere | v | 5
sentimental | adj | 4
serene | adj | 5
solace | n | 5
sorrow | n | 4
startled | adj | 4
sulk | v | 5
sullen | adj | 5
sympathetic | adj | 4
terrified | adj | 4
thrilled | adj | 4
tranquil | adj | 5
unease | n | 5
wary | adj | 4
weary | adj | 4
wistful | adj | 5
yearn | v | 5
```

## 10. Science & research

```text
algorithm | n | 5
document | v | 4
friction | n | 5
indicate | v | 4
predict | v | 4
substance | n | 4
analogy | n | 4
analyze | v | 4
anomaly | n | 5
apparatus | n | 5
atom | n | 4
automation | n | 5
bacteria | n | 4
benchmark | n | 5
breakthrough | n | 4
calibrate | v | 5
catalyst | n | 5
classify | v | 4
cognitive | adj | 4
component | n | 4
constituent | n | 5
correlation | n | 5
criterion | n | 4
data | n | 4
deduce | v | 4
derive | v | 4
discrepancy | n | 5
discovery | n | 4
dissolve | v | 4
emit | v | 4
empirical | adj | 5
entity | n | 5
equation | n | 4
estimate | v | 4
evaporate | v | 4
evidence | n | 4
evolution | n | 4
experiment | n | 4
extrapolate | v | 5
findings | n | 4
formula | n | 4
fossil | n | 4
galaxy | n | 4
genetic | adj | 4
gravity | n | 4
hereditary | adj | 4
hypothesis | n | 4
incidence | n | 5
inference | n | 5
infer | v | 4
innovation | n | 4
instrument | n | 4
magnitude | n | 5
mechanism | n | 4
methodology | n | 5
molecule | n | 4
mutation | n | 5
neuron | n | 5
observation | n | 4
orbit | n | 4
organism | n | 4
paradigm | n | 5
parameter | n | 5
particle | n | 4
phenomenon | n | 4
phenomena | n | 5
preliminary | adj | 4
prevalence | n | 5
prototype | n | 5
qualitative | adj | 5
quantify | v | 5
quantitative | adj | 5
radiation | n | 4
replicate | v | 5
rigorous | adj | 4
sample | n | 4
simulate | v | 5
specimen | n | 5
spectrum | n | 5
synthesize | v | 5
synthetic | adj | 4
systematic | adj | 4
taxonomy | n | 5
theorem | n | 5
theory | n | 4
threshold | n | 5
tissue | n | 4
variable | n | 4
velocity | n | 5
virus | n | 4
cosmos | n | 5
hormone | n | 4
microorganism | n | 5
vertebrate | n | 5
```

## 11. Society / law / politics

```text
abolish | v | 4
appeal | n | 4
arbitrary | adj | 4
bribe | v | 4
compromise | n | 4
concession | n | 4
confidential | adj | 4
consensus | n | 4
dispute | n | 4
ethical | adj | 4
forfeit | v | 5
prohibit | v | 4
acquit | v | 5
activist | n | 4
administration | n | 4
advocacy | n | 5
alliance | n | 4
amend | v | 4
amendment | n | 4
aristocracy | n | 5
arbitration | n | 5
assimilate | v | 5
asylum | n | 5
ballot | n | 5
bias | n | 4
bipartisan | adj | 5
breach | n | 4
bribery | n | 5
bureaucracy | n | 5
cabinet | n | 4
campaign | n | 4
candidate | n | 4
citizen | n | 4
citizenship | n | 4
civic | adj | 5
clause | n | 5
coalition | n | 5
colony | n | 4
colonial | adj | 4
conflict | n | 4
conquest | n | 5
conviction | n | 4
convict | v | 4
corruption | n | 4
coup | n | 5
custody | n | 5
decree | n | 5
defendant | n | 4
demographic | adj | 5
detain | v | 4
dictator | n | 4
diplomacy | n | 5
diplomat | n | 4
discriminate | v | 4
dynasty | n | 5
electorate | n | 5
elite | n | 4
embargo | n | 5
empire | n | 4
enact | v | 5
enforce | v | 4
equity | n | 5
ethnic | adj | 4
exile | n | 4
faction | n | 5
felony | n | 5
fraud | n | 4
heir | n | 4
heritage | n | 4
immigrant | n | 4
imprison | v | 4
indigenous | adj | 5
inequality | n | 4
invade | v | 4
invasion | n | 4
jurisdiction | n | 5
justice | n | 4
legislate | v | 5
legislation | n | 4
legislature | n | 5
litigation | n | 5
lobby | v | 5
mandate | n | 5
marginalize | v | 5
monarch | n | 4
monarchy | n | 5
negotiate | v | 4
negotiation | n | 4
nullify | v | 5
offender | n | 5
oppress | v | 5
ordinance | n | 5
parliament | n | 4
partisan | adj | 5
penalty | n | 4
persecute | v | 5
petition | n | 5
philanthropy | n | 5
plaintiff | n | 5
policy | n | 4
prejudice | n | 4
prosecute | v | 4
prosecutor | n | 4
referendum | n | 5
reform | n | 4
refugee | n | 4
regime | n | 5
regulate | v | 4
regulation | n | 4
reign | n | 5
repeal | v | 5
rescind | v | 5
revoke | v | 5
rebellion | n | 4
revolt | n | 4
segregate | v | 5
segregation | n | 5
senator | n | 4
sentence | n | 4
smuggle | v | 4
solidarity | n | 5
sovereign | adj | 5
sovereignty | n | 5
stakeholder | n | 5
statute | n | 5
stigma | n | 5
taboo | n | 5
testify | v | 4
testimony | n | 4
treaty | n | 4
tribe | n | 4
truce | n | 5
tyranny | n | 5
unrest | n | 5
uprising | n | 5
verdict | n | 4
welfare | n | 4
witness | n | 4
overthrow | v | 5
trespass | v | 5
```

## 12. Economy & work

```text
affluent | adj | 5
expire | v | 4
redundant | adj | 4
strategy | n | 4
afford | v | 4
allocate | v | 4
asset | n | 4
auction | n | 4
bankruptcy | n | 4
bankrupt | adj | 4
bargain | n | 4
barter | v | 5
boom | n | 4
budget | n | 4
capital | n | 4
collateral | n | 5
commerce | n | 4
commercial | adj | 4
commodity | n | 5
compensate | v | 4
compensation | n | 4
competitor | n | 4
consumer | n | 4
consumption | n | 4
corporation | n | 4
currency | n | 4
debt | n | 4
deficit | n | 5
deflation | n | 5
demand | n | 4
dividend | n | 5
enterprise | n | 4
entrepreneur | n | 5
expenditure | n | 5
extravagant | adj | 5
feasible | adj | 4
fiscal | adj | 5
franchise | n | 5
haggle | v | 5
hoard | v | 5
incentive | n | 4
inflation | n | 4
infrastructure | n | 4
insolvent | adj | 5
invest | v | 4
investment | n | 4
investor | n | 4
labor | n | 4
levy | n | 5
liability | n | 5
liquidate | v | 5
loan | n | 4
lucrative | adj | 5
manufacture | v | 4
merchandise | n | 5
merger | n | 5
monetary | adj | 5
monopoly | n | 4
mortgage | n | 5
output | n | 4
outsource | v | 5
overpriced | adj | 4
pension | n | 4
productivity | n | 4
profitable | adj | 4
prosperity | n | 4
prosperous | adj | 4
quota | n | 5
recession | n | 4
recruit | v | 4
refund | n | 4
reimburse | v | 5
remuneration | n | 5
revenue | n | 4
shareholder | n | 5
squander | v | 5
stimulus | n | 5
subsidiary | n | 5
subsidize | v | 5
subsidy | n | 5
supply | n | 4
sustainable | adj | 4
sustainability | n | 4
takeover | n | 5
tariff | n | 5
turnover | n | 5
unemployed | adj | 4
viable | adj | 4
wage | n | 4
wealth | n | 4
workforce | n | 4
yield | n | 4
venture | n | 4
underpin | v | 5
```

## 13. Health & body

```text
acute | adj | 5
addiction | n | 4
addictive | adj | 4
affliction | n | 5
ailment | n | 5
allergic | adj | 4
allergy | n | 4
ambulance | n | 4
antibiotic | n | 4
antibody | n | 5
artery | n | 5
benign | adj | 5
cardiac | adj | 5
chronic | adj | 4
clinical | adj | 4
contagious | adj | 4
contaminate | v | 4
cure | v | 4
dehydration | n | 5
diagnose | v | 4
diagnosis | n | 4
digest | v | 4
disability | n | 4
disorder | n | 4
dosage | n | 5
epidemic | n | 4
exhale | v | 5
fatal | adj | 4
fatigue | n | 4
feeble | adj | 5
fracture | n | 5
fragile | adj | 4
frail | adj | 5
handicap | n | 4
hygiene | n | 4
immune | adj | 4
immunity | n | 4
impair | v | 4
impairment | n | 5
infectious | adj | 4
inflammation | n | 5
inhale | v | 5
insomnia | n | 5
lethal | adj | 5
limb | n | 4
malignant | adj | 5
malnutrition | n | 5
metabolism | n | 5
nutrient | n | 4
nutrition | n | 4
obesity | n | 4
organ | n | 4
outbreak | n | 4
pandemic | n | 4
paralysis | n | 5
perspire | v | 5
placebo | n | 5
poison | n | 4
prescription | n | 4
pulse | n | 4
recuperate | v | 5
rehabilitate | v | 5
rehabilitation | n | 5
relapse | n | 5
remedy | n | 4
respiratory | adj | 5
robust | adj | 5
sanitation | n | 5
scar | n | 4
spine | n | 4
sterile | adj | 5
surgeon | n | 4
surgery | n | 4
symptom | n | 4
syndrome | n | 5
terminal | adj | 4
therapy | n | 4
toxic | adj | 4
trauma | n | 4
tumor | n | 4
vaccine | n | 4
vulnerable | adj | 4
withdrawal | n | 5
wound | n | 4
resilient | adj | 4
sturdy | adj | 4
deteriorate | v | 4
recover | v | 4
cripple | v | 5
```

## 14. Nature & environment

```text
amphibian | n | 5
hazard | n | 4
archipelago | n | 5
arid | adj | 5
atmosphere | n | 4
avalanche | n | 5
barren | adj | 5
basin | n | 5
biodiversity | n | 5
blizzard | n | 5
breed | v | 4
breeze | n | 4
canyon | n | 4
carnivore | n | 5
cliff | n | 4
climate | n | 4
coastline | n | 4
conservation | n | 4
conserve | v | 4
deforestation | n | 5
delta | n | 5
drizzle | n | 5
drought | n | 4
earthquake | n | 4
ecosystem | n | 4
emission | n | 4
endangered | adj | 4
erosion | n | 4
extinct | adj | 4
extinction | n | 4
famine | n | 4
fertile | adj | 4
fertilizer | n | 4
flock | n | 4
flood | n | 4
foliage | n | 5
frost | n | 4
gale | n | 5
glacier | n | 4
habitat | n | 4
hatch | v | 4
herbivore | n | 5
herd | n | 4
hibernate | v | 5
humidity | n | 4
hurricane | n | 4
iceberg | n | 4
irrigation | n | 4
landslide | n | 5
mammal | n | 4
marsh | n | 5
migrate | v | 4
migration | n | 4
moisture | n | 4
nocturnal | adj | 4
ozone | n | 5
peak | n | 4
peninsula | n | 4
petal | n | 4
picturesque | adj | 4
pollinate | v | 5
pollutant | n | 5
predator | n | 4
prey | n | 4
reef | n | 4
reptile | n | 4
reservoir | n | 4
ridge | n | 5
rodent | n | 5
scenic | adj | 4
sediment | n | 5
shore | n | 4
shrub | n | 5
slope | n | 4
species | n | 4
summit | n | 4
swamp | n | 4
swarm | n | 5
terrain | n | 5
thaw | v | 5
tide | n | 4
timber | n | 4
tremor | n | 5
tsunami | n | 4
turbulent | adj | 5
vegetation | n | 4
volcano | n | 4
erupt | v | 4
wilderness | n | 4
insect | n | 4
```

## 15. Thinking & argument

```text
abstract | adj | 4
clarity | n | 4
insight | n | 4
appraise | v | 5
argue | v | 4
assert | v | 4
assess | v | 4
assume | v | 4
cogent | adj | 5
compelling | adj | 4
comprehend | v | 4
conceive | v | 4
concept | n | 4
contend | v | 5
contemplate | v | 4
convincing | adj | 4
counterargument | n | 5
critique | n | 5
deliberate | v | 5
delusion | n | 5
differentiate | v | 4
discern | v | 5
dogma | n | 5
envisage | v | 5
envision | v | 5
evaluate | v | 4
fallacy | n | 5
fathom | v | 5
flaw | n | 4
grasp | v | 4
idealistic | adj | 5
illusion | n | 4
implication | n | 4
imply | v | 4
inconsistent | adj | 4
consistent | adj | 4
interpret | v | 4
interpretation | n | 4
intuition | n | 5
logical | adj | 4
maintain | v | 4
misconception | n | 4
mislead | v | 4
misleading | adj | 4
neutral | adj | 4
notion | n | 4
objection | n | 4
objective | adj | 4
oversimplify | v | 5
perceive | v | 4
perception | n | 4
perspective | n | 4
ponder | v | 5
presuppose | v | 5
profound | adj | 4
rational | adj | 4
irrational | adj | 4
rationale | n | 5
reflect | v | 4
scrutinize | v | 5
scrutiny | n | 5
shallow | adj | 4
simplistic | adj | 5
sound | adj | 4
stance | n | 5
subjective | adj | 4
superficial | adj | 4
theoretical | adj | 4
thesis | n | 4
underlie | v | 5
underlying | adj | 4
valid | adj | 4
viewpoint | n | 4
open-minded | adj | 4
narrow-minded | adj | 4
deceive | v | 4
deceptive | adj | 4
instinct | n | 4
unbiased | adj | 4
biased | adj | 4
impartial | adj | 4
dilemma | n | 4
paradox | n | 5
```

## 16. Difficulty / ease

```text
accessible | adj | 4
arduous | adj | 5
baffling | adj | 5
burden | n | 4
cope | v | 4
cryptic | adj | 5
cumbersome | adj | 5
daunting | adj | 5
deadlock | n | 5
demanding | adj | 4
drawback | n | 4
effortless | adj | 4
elaborate | adj | 4
elusive | adj | 5
endeavor | n | 4
enigmatic | adj | 5
facilitate | v | 4
formidable | adj | 5
grapple | v | 5
grueling | adj | 5
hardship | n | 4
hurdle | n | 4
impasse | n | 5
intricate | adj | 4
convoluted | adj | 5
laborious | adj | 5
manageable | adj | 4
mundane | adj | 4
nuisance | n | 4
obscure | adj | 4
onerous | adj | 5
ordeal | n | 5
overcome | v | 4
perplexing | adj | 5
persevere | v | 4
perseverance | n | 4
pitfall | n | 5
plight | n | 5
predicament | n | 5
quandary | n | 5
setback | n | 4
simplify | v | 4
stalemate | n | 5
straightforward | adj | 4
streamline | v | 5
strenuous | adj | 5
strive | v | 4
surmount | v | 5
tackle | v | 4
taxing | adj | 5
tedious | adj | 4
toil | v | 5
strain | n | 4
obstacle | n | 4
```

## 17. Importance & prominence

```text
acclaimed | adj | 4
cardinal | adj | 5
consequential | adj | 5
core | adj | 4
cornerstone | n | 5
crucial | adj | 4
crux | n | 5
distinguished | adj | 4
eminent | adj | 5
esteemed | adj | 5
essence | n | 4
foremost | adj | 5
fundamental | adj | 4
gist | n | 5
hallmark | n | 5
iconic | adj | 5
illustrious | adj | 5
imperative | adj | 4
indispensable | adj | 5
invaluable | adj | 4
landmark | n | 4
legendary | adj | 4
merit | n | 4
milestone | n | 4
momentous | adj | 5
notable | adj | 4
noteworthy | adj | 4
notorious | adj | 4
paramount | adj | 5
peripheral | adj | 5
pertinent | adj | 5
pivotal | adj | 5
predominant | adj | 5
prestige | n | 4
prestigious | adj | 4
primary | adj | 4
principal | adj | 4
priority | n | 4
prominent | adj | 4
relevant | adj | 4
remarkable | adj | 4
renowned | adj | 4
salient | adj | 5
secondary | adj | 4
significant | adj | 4
urgent | adj | 4
vital | adj | 4
worthy | adj | 4
precedence | n | 5
priceless | adj | 4
```

## 18. Similarity / difference

```text
akin | adj | 5
alike | adj | 4
analogous | adj | 5
anomalous | adj | 5
antithesis | n | 5
atypical | adj | 5
authentic | adj | 4
commonplace | adj | 5
comparable | adj | 4
conventional | adj | 4
conversely | adv | 5
converse | adj | 5
correspond | v | 4
corresponding | adj | 4
counterfeit | adj | 5
counterpart | n | 5
deviate | v | 4
deviation | n | 5
dichotomy | n | 5
disparate | adj | 5
disparity | n | 5
distinct | adj | 4
distinctive | adj | 4
distinguish | v | 4
divergent | adj | 5
diverge | v | 5
diverse | adj | 4
diversity | n | 4
duplicate | v | 4
equivalent | adj | 4
exceptional | adj | 4
genuine | adj | 4
heterogeneous | adj | 5
homogeneous | adj | 5
identical | adj | 4
idiosyncratic | adj | 5
inverse | adj | 5
likeness | n | 5
likewise | adv | 4
mirror | v | 4
parallel | adj | 4
peculiar | adj | 4
resemblance | n | 4
resemble | v | 4
similarly | adv | 4
unconventional | adj | 5
unique | adj | 4
unlike | prep | 4
unorthodox | adj | 5
uniform | adj | 4
variation | n | 4
vary | v | 4
imitate | v | 4
mimic | v | 5
contrast | n | 4
```

## 19. Communication & expression

```text
acclaim | n | 5
boast | v | 4
persuade | v | 4
acknowledge | v | 4
allegory | n | 5
allude | v | 5
applause | n | 4
articulate | v | 4
broadcast | v | 4
cajole | v | 5
censure | n | 5
circulate | v | 4
clarify | v | 4
coax | v | 5
commentary | n | 4
commentator | n | 4
compliment | n | 4
concise | adj | 4
confess | v | 4
connotation | n | 5
convey | v | 4
correspondence | n | 5
deride | v | 5
derision | n | 5
dialect | n | 4
disclose | v | 4
disseminate | v | 5
divulge | v | 5
entreat | v | 5
euphemism | n | 5
eulogy | n | 5
exhort | v | 5
flatter | v | 4
flattering | adj | 4
gossip | n | 4
heckle | v | 5
hint | n | 4
idiom | n | 4
implore | v | 5
insinuate | v | 5
irony | n | 4
jargon | n | 5
jeer | v | 5
libel | n | 5
metaphor | n | 4
mumble | v | 4
murmur | v | 4
narrate | v | 5
narrative | n | 4
nuance | n | 5
paraphrase | v | 4
parody | n | 5
plea | n | 5
proclaim | v | 5
propaganda | n | 4
publicity | n | 4
ramble | v | 5
recite | v | 4
recount | v | 5
reproach | n | 5
reprimand | v | 5
rebuke | v | 5
rhetoric | n | 5
rhetorical | adj | 5
ridicule | v | 5
sarcasm | n | 4
satire | n | 5
scold | v | 4
scorn | n | 5
slander | n | 5
slang | n | 4
specify | v | 4
stammer | v | 5
stipulate | v | 5
succinct | adj | 5
summarize | v | 4
taunt | v | 5
terminology | n | 5
terse | adj | 5
tribute | n | 5
urge | v | 4
utter | v | 5
verbose | adj | 5
withhold | v | 4
proverb | n | 4
syllable | n | 4
announce | v | 4
declare | v | 4
allege | v | 5
criticize | v | 4
```

## 20. Arts, history, culture & education

```text
academia | n | 5
archetype | n | 5
portray | v | 4
academic | adj | 4
ancestor | n | 4
ancient | adj | 4
antique | adj | 4
apprentice | n | 4
archaeology | n | 4
artifact | n | 4
autobiography | n | 4
biography | n | 4
canvas | n | 4
cathedral | n | 4
ceremony | n | 4
chronicle | n | 5
classical | adj | 4
composer | n | 4
compose | v | 4
curator | n | 5
curriculum | n | 4
descendant | n | 4
dissertation | n | 5
epic | adj | 4
erudite | adj | 5
excavate | v | 5
exhibit | v | 4
exhibition | n | 4
fable | n | 4
faculty | n | 4
folklore | n | 5
fresco | n | 5
gallery | n | 4
genre | n | 4
illiterate | adj | 5
intellect | n | 4
legend | n | 4
lineage | n | 5
literacy | n | 4
literary | adj | 4
lyrics | n | 4
manuscript | n | 4
masterpiece | n | 4
medieval | adj | 4
melody | n | 4
memoir | n | 5
mentor | n | 4
monastery | n | 4
monument | n | 4
mural | n | 5
myth | n | 4
novelist | n | 4
novice | n | 4
opera | n | 4
orchestra | n | 4
philosopher | n | 4
pilgrim | n | 4
pilgrimage | n | 5
pioneer | v | 4
playwright | n | 4
poetry | n | 4
poet | n | 4
portrait | n | 4
prehistoric | adj | 4
prodigy | n | 5
prose | n | 5
relic | n | 4
renaissance | n | 4
rhyme | n | 4
rhythm | n | 4
ritual | n | 4
ruins | n | 4
sacred | adj | 4
scholar | n | 4
scholarly | adj | 4
scholarship | n | 4
scripture | n | 4
sculpture | n | 4
seminar | n | 4
shrine | n | 5
stanza | n | 5
symphony | n | 4
syllabus | n | 5
tuition | n | 4
tutor | n | 4
undergraduate | n | 4
veteran | n | 4
verse | n | 4
virtuoso | n | 5
worship | v | 4
secular | adj | 4
clergy | n | 5
doctrine | n | 5
ideology | n | 5
creed | n | 5
orthodox | adj | 5
customs | n | 4
nomadic | adj | 5
peasant | n | 4
```

## 21. Actions & processes (general verbs)

```text
abandon | v | 4
abstain | v | 5
absorb | v | 4
accommodate | v | 4
accumulate | v | 4
acquire | v | 4
adapt | v | 4
adhere | v | 4
adjust | v | 4
adopt | v | 4
affirm | v | 4
ascend | v | 5
ascertain | v | 5
attain | v | 4
attribute | v | 4
bestow | v | 5
blur | v | 4
bypass | v | 4
cling | v | 4
coerce | v | 5
coincide | v | 4
collaborate | v | 4
collapse | v | 4
collide | v | 4
commemorate | v | 5
commission | v | 4
compile | v | 4
conceal | v | 4
confer | v | 5
confine | v | 4
confiscate | v | 5
confront | v | 4
consolidate | v | 5
constitute | v | 4
convene | v | 5
curb | v | 5
decipher | v | 5
deem | v | 5
delegate | v | 5
demolish | v | 4
demonstrate | v | 4
depict | v | 4
deprive | v | 4
descend | v | 4
designate | v | 5
detach | v | 5
deter | v | 5
devise | v | 4
devote | v | 4
dictate | v | 4
discard | v | 4
dismantle | v | 5
dismiss | v | 4
dispatch | v | 5
displace | v | 5
dispose | v | 4
disrupt | v | 4
distort | v | 4
divert | v | 4
dominate | v | 4
drain | v | 4
elicit | v | 5
eliminate | v | 4
embark | v | 5
embrace | v | 4
encompass | v | 5
endow | v | 5
engage | v | 4
engulf | v | 5
entail | v | 5
entice | v | 5
evade | v | 5
evoke | v | 5
exempt | v | 5
exert | v | 5
exhaust | v | 4
expel | v | 5
exploit | v | 4
expose | v | 4
extend | v | 4
extract | v | 4
fabricate | v | 5
flee | v | 4
forge | v | 5
forsake | v | 5
fulfill | v | 4
gauge | v | 5
generate | v | 4
harness | v | 5
hurl | v | 5
impart | v | 5
impose | v | 4
incorporate | v | 4
incur | v | 5
induce | v | 5
inflict | v | 5
inhabit | v | 4
inherit | v | 4
inhibit | v | 4
inject | v | 4
cultivate | v | 4
disguise | v | 4
foster | v | 5
instill | v | 5
integrate | v | 4
intercept | v | 5
interfere | v | 4
intervene | v | 4
intrude | v | 5
invoke | v | 5
isolate | v | 4
jeopardize | v | 5
lure | v | 5
manipulate | v | 4
merge | v | 4
mingle | v | 5
mitigate | v | 5
negate | v | 5
nurture | v | 5
oblige | v | 4
obtain | v | 4
occupy | v | 4
occur | v | 4
offset | v | 5
omit | v | 4
overlook | v | 4
override | v | 5
pervade | v | 5
plunder | v | 5
precipitate | v | 5
preclude | v | 5
prevail | v | 4
probe | v | 5
procure | v | 5
propagate | v | 5
propel | v | 5
provoke | v | 4
pursue | v | 4
quench | v | 5
rectify | v | 5
refrain | v | 4
regard | v | 4
relinquish | v | 5
relocate | v | 4
render | v | 5
renounce | v | 5
repel | v | 5
replenish | v | 5
replace | v | 4
require | v | 4
restore | v | 4
restrain | v | 4
restrict | v | 4
resume | v | 4
retaliate | v | 5
retrieve | v | 4
reverberate | v | 5
saturate | v | 5
scatter | v | 4
seize | v | 4
shed | v | 4
shun | v | 5
sift | v | 5
sprawl | v | 5
subdue | v | 5
succumb | v | 5
supplant | v | 5
supplement | v | 4
suppress | v | 4
surpass | v | 4
surrender | v | 4
sustain | v | 4
tamper | v | 5
tarnish | v | 5
tolerate | v | 4
trigger | v | 4
undertake | v | 4
unleash | v | 5
unveil | v | 5
usher | v | 5
vanish | v | 4
violate | v | 4
wield | v | 5
withdraw | v | 4
withstand | v | 4
accuse | v | 4
absent | adj | 4
```

## 22. Descriptive adjectives (general)

```text
accurate | adj | 4
stagnant | adj | 5
adjacent | adj | 4
antiquated | adj | 5
appealing | adj | 4
appropriate | adj | 4
archaic | adj | 5
austere | adj | 5
awkward | adj | 4
bland | adj | 5
bleak | adj | 4
blatant | adj | 5
brisk | adj | 4
brittle | adj | 4
chaotic | adj | 4
coarse | adj | 5
coherent | adj | 4
competent | adj | 4
complex | adj | 4
comprehensive | adj | 4
conspicuous | adj | 4
considerable | adj | 4
constant | adj | 4
contemporary | adj | 4
crisp | adj | 4
crude | adj | 4
damp | adj | 4
decrepit | adj | 5
derelict | adj | 5
dilapidated | adj | 5
dismal | adj | 5
drab | adj | 5
elastic | adj | 4
erratic | adj | 5
exquisite | adj | 5
extensive | adj | 4
extraordinary | adj | 4
flawless | adj | 4
gaudy | adj | 5
glaring | adj | 5
grim | adj | 4
gruesome | adj | 5
hollow | adj | 4
hostile | adj | 4
humid | adj | 4
immaculate | adj | 5
impeccable | adj | 5
inconspicuous | adj | 5
influential | adj | 4
intact | adj | 4
jagged | adj | 5
lucid | adj | 5
luminous | adj | 5
lush | adj | 5
majestic | adj | 4
massive | adj | 4
mellow | adj | 5
moist | adj | 4
murky | adj | 5
narrow | adj | 4
obsolete | adj | 4
opaque | adj | 5
ornate | adj | 5
outdated | adj | 4
pallid | adj | 5
pliable | adj | 5
pristine | adj | 5
prevalent | adj | 4
rapid | adj | 4
rigid | adj | 4
rugged | adj | 5
rustic | adj | 5
shabby | adj | 4
sleek | adj | 5
spotless | adj | 4
stale | adj | 4
stark | adj | 5
stout | adj | 5
strict | adj | 4
subtle | adj | 4
sumptuous | adj | 5
supple | adj | 5
tangible | adj | 4
tattered | adj | 5
tepid | adj | 5
translucent | adj | 5
transparent | adj | 4
unexpected | adj | 4
vacant | adj | 4
vibrant | adj | 4
vivid | adj | 4
widespread | adj | 4
wholesome | adj | 5
worn | adj | 4
```

## 23. Connectors, prepositions & adverbs

```text
accordingly | adv | 4
additionally | adv | 4
admittedly | adv | 5
albeit | conj | 5
alternatively | adv | 4
amid | prep | 5
amidst | prep | 5
apparently | adv | 4
beneath | prep | 4
beyond | prep | 4
concerning | prep | 4
consequently | adv | 4
deliberately | adv | 4
despite | prep | 4
dramatically | adv | 4
drastically | adv | 4
essentially | adv | 4
evidently | adv | 4
fiercely | adv | 4
frequently | adv | 4
fundamentally | adv | 4
furthermore | adv | 4
hence | adv | 4
however | adv | 4
inadvertently | adv | 5
inevitably | adv | 4
inherently | adv | 5
intrinsically | adv | 5
invariably | adv | 5
lest | conj | 5
markedly | adv | 5
mercilessly | adv | 5
moreover | adv | 4
namely | adv | 4
nevertheless | adv | 4
nonetheless | adv | 4
notably | adv | 4
notwithstanding | prep | 5
otherwise | adv | 4
overwhelmingly | adv | 4
per | prep | 4
primarily | adv | 4
profoundly | adv | 4
promptly | adv | 4
provided | conj | 4
regardless | adv | 4
regarding | prep | 4
reluctantly | adv | 4
remarkably | adv | 4
respectively | adv | 4
sharply | adv | 4
significantly | adv | 4
specifically | adv | 4
steadily | adv | 4
strikingly | adv | 5
substantially | adv | 4
thereby | adv | 5
therefore | adv | 4
thoroughly | adv | 4
throughout | prep | 4
thus | adv | 4
unanimously | adv | 5
undeniably | adv | 4
unless | conj | 4
versus | prep | 4
via | prep | 4
vigorously | adv | 5
virtually | adv | 4
whereas | conj | 4
whereby | adv | 5
widely | adv | 4
abruptly | adv | 4
eagerly | adv | 4
relentlessly | adv | 5
considerably | adv | 4
simultaneously | adv | 4
```

## 24. Phrasal verbs & fixed expressions

```text
account for | phr v | 4
adhere to | phr v | 4
allow for | phr v | 4
amount to | phr v | 4
back down | phr v | 4
back out | phr v | 4
bear in mind | phrase | 4
bring about | phr v | 4
bring up | phr v | 4
build up | phr v | 4
call for | phr v | 4
call off | phr v | 4
carry on | phr v | 4
carry out | phr v | 4
cast doubt on | phrase | 5
come across | phr v | 4
come about | phr v | 4
come up with | phr v | 4
come to terms with | phrase | 5
count on | phr v | 4
cut back on | phr v | 4
deal with | phr v | 4
do away with | phr v | 5
draw on | phr v | 5
draw up | phr v | 5
dwell on | phr v | 5
end up | phr v | 4
fall behind | phr v | 4
fall through | phr v | 5
fend off | phr v | 5
figure out | phr v | 4
get across | phr v | 4
get by | phr v | 4
get over | phr v | 4
give rise to | phrase | 5
give way to | phrase | 5
go through | phr v | 4
hand down | phr v | 5
hold back | phr v | 4
hold up | phr v | 4
keep pace with | phrase | 5
keep up with | phr v | 4
lay off | phr v | 5
lead to | phr v | 4
look into | phr v | 4
look up to | phr v | 4
make do with | phrase | 5
make up for | phr v | 4
narrow down | phr v | 5
opt for | phr v | 5
pass on | phr v | 4
phase out | phr v | 5
point out | phr v | 4
pull off | phr v | 5
put forward | phr v | 4
put off | phr v | 4
put up with | phr v | 4
rule out | phr v | 4
run out of | phr v | 4
set about | phr v | 5
set back | phr v | 4
set off | phr v | 4
settle for | phr v | 4
show up | phr v | 4
sort out | phr v | 4
stand for | phr v | 4
stand out | phr v | 4
stem from | phr v | 5
step down | phr v | 5
stick to | phr v | 4
take over | phr v | 4
take on | phr v | 4
take up | phr v | 4
take into account | phrase | 4
take advantage of | phrase | 4
take for granted | phrase | 5
tell apart | phr v | 5
track down | phr v | 5
turn out | phr v | 4
turn down | phr v | 4
wear out | phr v | 4
weigh up | phr v | 5
wipe out | phr v | 5
work out | phr v | 4
with regard to | phrase | 4
in terms of | phrase | 4
in accordance with | phrase | 4
at stake | phrase | 5
at odds with | phrase | 5
by virtue of | phrase | 5
in the face of | phrase | 5
to a large extent | phrase | 4
as opposed to | phrase | 4
on the grounds that | phrase | 5
for the sake of | phrase | 4
on the whole | phrase | 4
by and large | phrase | 5
all in all | phrase | 4
sooner or later | phrase | 4
once and for all | phrase | 5
for the time being | phrase | 4
in the meantime | phrase | 4
at the expense of | phrase | 5
in favor of | phrase | 4
in light of | phrase | 5
in response to | phrase | 4
in the long run | phrase | 4
in the wake of | phrase | 5
on the verge of | phrase | 5
on behalf of | phrase | 4
lose sight of | phrase | 5
turn a blind eye to | phrase | 5
a double-edged sword | phrase | 5
a blessing in disguise | phrase | 5
the tip of the iceberg | phrase | 5
from scratch | phrase | 4
on the brink of | phrase | 5
in a nutshell | phrase | 5
in retrospect | phrase | 5
as a matter of fact | phrase | 4
```

## 25. Common high-level traps (confusable pairs / second meanings)

Pairs only (no explanations). Compiled from Machon Noam's "confusing words" and "double meaning" categories, amirnetwords.com's vocabulary guide, and standard exam-prep knowledge; the pairs not taken from those sites are my own addition and unverified against Israeli prep sources.

Confusable pairs
- affect / effect
- imply / infer
- principle / principal
- adapt / adopt
- considerable / considerate
- economic / economical
- sensitive / sensible
- precede / proceed
- quiet / quit
- though / thought / through / thorough / throughout
- complement / compliment
- continual / continuous
- elicit / illicit
- eminent / imminent
- ensure / insure
- historic / historical
- disinterested / uninterested
- discrete / discreet
- stationary / stationery
- lose / loose
- allusion / illusion
- emigrate / immigrate
- farther / further
- credible / credulous
- decent / descent / dissent
- accept / except
- alternate / alternative
- eligible / illegible
- lay / lie
- raise / rise
- later / latter
- respectful / respective
- compose / comprise
- persecute / prosecute
- perspective / prospective
- sympathy / empathy
- apprehend / comprehend
- exalt / exult
- reluctant / reticent
- ingenious / ingenuous
- flaunt / flout
- averse / adverse
- assure / ensure
- moral / morale
- extant / extinct
- fortuitous / fortunate
- imply / impute
- tortuous / torturous
- cite / site / sight
- bear / bare
- principal / principle

Words with an academic second meaning (headword only)
- argue (claim, not quarrel)
- term / terms
- features
- contain (restrain)
- bear
- yield
- stem
- fine
- charge
- address
- issue
- subject
- conduct
- reflect
- account
- bank
- board
- critical
- figure
- fair
- grave
- novel
- objective
- plain
- principal
- spring
- tender
- trunk
- appreciate (rise in value)
- assume (take on)
- bound
- close
- content
- degree
- express
- file
- grant
- lead
- measure
- minute
- mean
- object
- patient
- pose
- present
- produce
- project
- rest
- second
- sentence
- supply
- tie
