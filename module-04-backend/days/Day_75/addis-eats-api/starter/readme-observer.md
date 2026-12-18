# Silent README observer protocol

## Purpose

Check whether a classmate can follow the README from a clean checkout without
spoken hints, private messages, or edits from the author.

## Protocol

1. Record the repository commit, operating system, Node.js version, and start
   time.
2. Give the observer the repository URL and ask them to follow
   `addis-eats-api/README.md` and `starter/README.md` exactly.
3. Do not speak, point at the screen, answer questions, or edit files while the
   observer is working. The observer may use the written instructions and
   normal terminal help.
4. Record each step where the observer pauses, needs an undocumented value, or
   encounters an error. Do not record passwords, tokens, or raw private logs.
5. Let the observer run the documented test suite and capture only its summary.
6. Stop the observation after the observer reaches a green suite or explicitly
   stops; record elapsed time and the result below.
7. Fix README gaps before repeating the test with a different clean checkout.

## Observation record

| Field               | Result |
| ------------------- | ------ |
| Observer            |        |
| Commit              |        |
| OS / Node.js        |        |
| Start / finish      |        |
| Elapsed time        |        |
| Green suite reached |        |
| Unprompted blockers |        |
| Follow-up changes   |        |

Do not mark this acceptance check passed until a real observer completes the
protocol. An automated clean install is useful evidence, but is not a classmate
observation.
