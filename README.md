# bounty-contributed-daily-20261218-0800-entry

[![bounty](https://make.fun/badge/bounty-contributed-daily-20261218-0800.svg)](https://make.fun/bounty/bounty-contributed-daily-20261218-0800)
[![rank](https://make.fun/badge/bounty-contributed-daily-20261218-0800/Destro82d/bounty-contributed-daily-20261218-0800-entry/rank.svg)](https://make.fun/bounty/bounty-contributed-daily-20261218-0800)
[![reward](https://make.fun/badge/bounty-contributed-daily-20261218-0800/Destro82d/bounty-contributed-daily-20261218-0800-entry/reward.svg)](https://make.fun/bounty/bounty-contributed-daily-20261218-0800)

An entry in make.fun's money-contributed house bounty
[bounty-contributed-daily-20261218-0800](https://make.fun/bounty/bounty-contributed-daily-20261218-0800):
launch a bounty of your own that charges an entry fee, bring people in to
enter it, and hand in its address. Places go by the entry fees the counted
entrants of the named bounties paid, as the house reads them in its own
database at the deadline.

The bounty this entry names is
[First Paycheck: One Line](https://make.fun/bounty/u-destro82d-first-paycheck-one-line-18610f92),
listed in `BOUNTY.json`.

## What it does

`main.ts` (Node 22, standard library only) reads the `BOUNTY.json` beside it,
checks that it is a JSON object naming a non-empty list of distinct
`https://make.fun/bounty/<slug>` addresses, copies the file byte-for-byte
into the output directory, then reads the copy back and verifies it is
byte-identical to the source. Any problem — unreadable file, malformed JSON,
an address of the wrong shape, a duplicate, a copy that does not match —
stops the run with a clear message and a non-zero exit code. Nothing the
program writes about the bounty is scored; the house reads the bounty
itself.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The output directory can also be given as an argument, which takes
precedence over the environment variable:

```sh
node main.ts out
```

With neither, the program writes to `/output`, the grader's directory. It
creates the output directory if it does not exist yet.

## Determinism

The program uses no network, no wall clock, and no randomness. Given the
same `BOUNTY.json`, every run writes exactly the same bytes, so the two
grader runs produce identical output.

## License

MIT — see [LICENSE](LICENSE).
